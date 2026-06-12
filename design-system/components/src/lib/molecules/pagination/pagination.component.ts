import { ChangeDetectionStrategy, Component, input, output, forwardRef, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputComponent } from '../../atoms';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'ds-pagination',
  standalone: true,
  imports: [CommonModule, InputComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PaginationComponent),
      multi: true,
    },
  ],
  template: `
    <div class="h-12 bg-white/95 backdrop-blur border-t border-gray-light flex items-center justify-start gap-4 px-6 z-20">
      <span class="text-[10px] font-mono font-black text-gray-medium uppercase tracking-tighter">
        {{ rangeLabel() }}
      </span>
      <div class="h-4 w-px bg-gray-light"></div>
      <div class="flex items-center gap-2">
        <ds-input 
          type="number"
          variant="default"
          class="!w-12 !h-7 !p-0 !text-center !text-[10px] !bg-transparent !border-gray-light font-mono font-bold"
          [value]="(pageValue() || 1).toString()"
          (valueChange)="onPageChange($event)"
          data-testid="pagination-input"
          [disabled]="disabled()"
        />
        <div class="h-4 w-px bg-gray-light"></div>
        <div class="flex items-center gap-1">
          <button 
            (click)="onPrev()" 
            [disabled]="prevDisabled() || disabled()" 
            class="p-0 md:p-1.5 text-gray-medium hover:text-primary disabled:opacity-10 transition-all"
            data-testid="pagination-prev"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-width="3" d="M15 19l-7-7 7-7"></path>
            </svg>
          </button>
          <button 
            (click)="onNext()" 
            [disabled]="nextDisabled() || disabled()" 
            class="p-0 md:p-1.5 text-gray-medium hover:text-primary disabled:opacity-10 transition-all"
            data-testid="pagination-next"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-width="3" d="M9 5l7 7-7 7"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent implements ControlValueAccessor {
  rangeLabel = input.required<string>();
  currentPage = input<number>(1);
  totalPages = input<number>(1);
  prevDisabled = input<boolean>(false);
  nextDisabled = input<boolean>(false);

  prev = output<void>();
  next = output<void>();
  goToPage = output<number>();

  pageValue = signal<number>(1);
  disabled = signal<boolean>(false);

  @ViewChild(InputComponent) inputComponent!: InputComponent;

  onChange = (value: number) => {};
  onTouched = () => {};

  writeValue(value: number): void {
    if (value !== undefined && value !== null) {
      this.pageValue.set(value);
    }
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  onPageChange(value: string) {
    let page = parseInt(value, 10);
    if (isNaN(page)) return;

    if (page < 1) {
      page = 1;
    } else if (page > this.totalPages()) {
      page = this.totalPages();
    }

    if (this.inputComponent) {
      this.inputComponent.writeValue(page.toString());
    }

    this.pageValue.set(page);
    this.onChange(page);
    this.onTouched();
    this.goToPage.emit(page);
  }

  onPrev() {
    if (this.prevDisabled() || this.disabled()) return;
    const current = this.pageValue();
    if (current > 1) {
      const newPage = current - 1;
      this.pageValue.set(newPage);
      this.onChange(newPage);
      this.onTouched();
      this.goToPage.emit(newPage);
    }
    this.prev.emit();
  }

  onNext() {
    if (this.nextDisabled() || this.disabled()) return;
    const current = this.pageValue();
    if (current < this.totalPages()) {
      const newPage = current + 1;
      this.pageValue.set(newPage);
      this.onChange(newPage);
      this.onTouched();
      this.goToPage.emit(newPage);
    }
    this.next.emit();
  }
}
