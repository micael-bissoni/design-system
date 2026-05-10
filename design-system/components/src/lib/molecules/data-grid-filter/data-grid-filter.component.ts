import { ChangeDetectionStrategy, Component, computed, input, output, signal, ViewChild, ViewContainerRef, Type, inject, DestroyRef, effect, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OverlayModule } from '@angular/cdk/overlay';
import { A11yModule } from '@angular/cdk/a11y';
import { cn } from '../../utils/cn';
import { IconComponent } from '../../atoms/icon/icon.component';
import { type FilterConfig, type FilterState, type FilterAppliedResult } from './data-grid-filter.types';
import { TranslatePipe } from '@ngx-translate/core';
import { timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'ds-data-grid-filter',
  standalone: true,
  imports: [CommonModule, OverlayModule, A11yModule, TranslatePipe, IconComponent],
  template: `
    <button 
      cdkOverlayOrigin 
      #filterOrigin="cdkOverlayOrigin" 
      (click)="!isDisabled() && isFilterMenuOpen.set(!isFilterMenuOpen())" 
      [class]="triggerClass()"
      [disabled]="isDisabled()"
      data-testid="ds-data-grid-filter-trigger"
    >
      <ds-icon 
        name="filter" 
        size="small" 
        class="transition-transform" 
        [class.rotate-180]="isFilterMenuOpen()"
      ></ds-icon>
    </button>

    <ng-template 
      cdkConnectedOverlay 
      [cdkConnectedOverlayOrigin]="filterOrigin" 
      [cdkConnectedOverlayOpen]="isFilterMenuOpen()" 
      (overlayOutsideClick)="isFilterMenuOpen.set(false)"
      (attach)="onOverlayOpen()"
    >
      <div 
        class="bg-white border border-slate-200 rounded-[32px] shadow-2xl w-[320px] md:w-[380px] mt-2 overflow-hidden animate-in flex flex-col max-h-[500px]" 
        cdkTrapFocus
        data-testid="ds-data-grid-filter-menu"
      >
        <div class="flex-1 overflow-auto p-8 custom-scrollbar">
          <h3 class="text-lg font-black text-slate-800 mb-6 tracking-tight">{{ 'molecules.dataGridFilter.title' | translate }}</h3>
          
          <div #filterContainer class="grid grid-cols-2 gap-1"></div>
        </div>

        <!-- ACTIONS -->
        <div class="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button 
            (click)="resetFilters()" 
            class="flex-1 py-3 text-[10px] font-black uppercase text-slate-400 hover:text-red-500 tracking-widest transition-colors"
          >
            {{ 'molecules.dataGridFilter.clear' | translate }}
          </button>
          <button 
            (click)="applyFilters()" 
            class="flex-[2] py-3 bg-[#008a7c] text-white text-[10px] font-black uppercase rounded-2xl shadow-lg active:scale-95 tracking-widest transition-all hover:bg-[#007065]"
          >
            {{ 'molecules.dataGridFilter.confirm' | translate }}
          </button>
        </div>
      </div>
    </ng-template>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
    
    @keyframes in {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-in {
      animation: in 0.2s ease-out;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DataGridFilterComponent),
      multi: true,
    },
  ],
})
export class DataGridFilterComponent implements ControlValueAccessor {
  private readonly destroyRef = inject(DestroyRef);
  cn = cn;

  onChange: (value: FilterState) => void = () => { };
  onTouched: () => void = () => { };
  isDisabled = signal(false);

  configs = input<FilterConfig[]>([]);

  filtersApplied = output<FilterAppliedResult>();
  filtersReset = output<void>();

  isFilterMenuOpen = signal(false);

  @ViewChild('filterOrigin', { static: true }) filterOrigin!: HTMLElement;
  @ViewChild('filterContainer', { read: ViewContainerRef }) filterContainer?: ViewContainerRef;

  // Persisted state
  appliedState = signal<FilterState>({});

  // Temporary state for the interactive menu
  tempState = signal<FilterState>({});

  hasActiveFilters = computed(() => {
    const s = this.appliedState();
    return this.configs().some((config) => {
      const currentValue = s[config.id];
      const defaultValue = config.defaultValue;

      if (currentValue instanceof Set && defaultValue instanceof Set) {
        if (currentValue.size !== defaultValue.size) return true;
        return [...currentValue].some((v) => !defaultValue.has(v));
      }

      return currentValue !== defaultValue;
    });
  });

  constructor() {
    effect(() => {
      const currentConfigs = this.configs();
      if (currentConfigs.length > 0) {
        const initialState = currentConfigs.reduce((acc, config) => {
          acc[config.id] = config.defaultValue;
          return acc;
        }, {} as FilterState);

        // Only initialize if state is currently empty to avoid overwriting user changes
        if (Object.keys(this.appliedState()).length === 0) {
          this.appliedState.set({ ...initialState });
          this.tempState.set({ ...initialState });
        }
      }
    }, { allowSignalWrites: true });
  }

  triggerClass = computed(() => cn(
    'flex items-center justify-center w-12 h-12 rounded-xl transition-all border outline-none focus:ring-4 focus:ring-primary/20',
    this.isDisabled()
      ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
      : this.hasActiveFilters()
        ? 'border-[#008a7c] bg-[#008a7c]/5 text-[#008a7c]'
        : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-[#008a7c]/10'
  ));

  onOverlayOpen() {
    this.isFilterMenuOpen.set(true);
    // Use RxJS timer to ensure ViewContainerRef is available after overlay renders
    timer(0)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.renderFilters());
  }

  renderFilters() {
    if (!this.filterContainer) return;
    this.filterContainer.clear();

    const currentTemp = this.tempState();

    this.configs().forEach(config => {
      const controlRef = this.filterContainer!.createComponent(config.component as Type<unknown>);

      const val = currentTemp[config.id] ?? config.defaultValue;

      // Passing inputs to dynamically rendered component
      controlRef.setInput('label', config.label);
      controlRef.setInput('options', config.options);
      controlRef.setInput('value', val);

      // Handle value changes
      const instance = controlRef.instance as { valueChange?: { subscribe: (fn: (v: unknown) => void) => void } };
      if (instance.valueChange) {
        instance.valueChange.subscribe((newValue: unknown) => {
          this.tempState.update(s => ({
            ...s,
            [config.id]: newValue as string | Set<string>
          }));
        });
      }
    });
  }


  applyFilters() {
    const state = { ...this.tempState() };
    this.appliedState.set(state);

    const details = this.configs().map(config => {
      const val = state[config.id];
      const selectedOptions = config.options.filter(opt => {
        if (val instanceof Set) {
          return val.has(opt.value.toString());
        }
        return opt.value?.toString() === val?.toString();
      });

      return {
        id: config.id,
        label: config.label,
        selectedOptions
      };
    });

    this.filtersApplied.emit({ details });
    this.onChange(state);
    this.isFilterMenuOpen.set(false);
  }

  writeValue(value: FilterState): void {
    if (value) {
      this.appliedState.set({ ...value });
      this.tempState.set({ ...value });
    }
  }

  registerOnChange(fn: (value: FilterState) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  resetFilters() {
    const reset = this.configs().reduce((acc, config) => {
      acc[config.id] = config.defaultValue;
      return acc;
    }, {} as FilterState);
    this.tempState.set(reset);
    this.appliedState.set(reset);
    this.onChange(reset);
    this.filtersReset.emit();
    this.isFilterMenuOpen.set(false);
  }
}
