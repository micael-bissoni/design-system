import { ChangeDetectionStrategy, Component, forwardRef, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { InputComponent } from '../../atoms/input/input.component';
import { IconComponent } from '../../atoms/icon/icon.component';

@Component({
  selector: 'ds-search-bar',
  standalone: true,
  imports: [CommonModule, InputComponent, IconComponent, ReactiveFormsModule],
  template: `
    <div data-testid="ds-search-bar">
      <ds-input
        [placeholder]="placeholder()"
        [value]="internalValue()"
        [disabled]="disabled()"
        (valueChange)="onValueChange($event)"
        (onBlurEvent)="onBlur()"
        class="flex-1"
      >
        <ds-icon prefix name="filter" class="text-gray-medium" size="small"></ds-icon>
        <span suffix class="text-gray-medium text-sm">kg</span>
      </ds-input>
    </div>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchBarComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchBarComponent implements ControlValueAccessor {
  placeholder = input<string>('');
  value = input<string>('');

  valueChange = output<string>();

  internalValue = signal<string>('');
  disabled = signal<boolean>(false);

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onChange: (value: string) => void = () => { };
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onTouched: () => void = () => { };

  onValueChange(val: string) {
    this.internalValue.set(val);
    this.onChange(val);
    this.valueChange.emit(val);
  }

  onBlur() {
    this.onTouched();
  }

  // ControlValueAccessor methods
  writeValue(value: string): void {
    this.internalValue.set(value || '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
