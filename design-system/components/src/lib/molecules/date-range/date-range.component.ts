import { ChangeDetectionStrategy, Component, effect, forwardRef, input, output, signal, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputComponent } from '../../atoms/input/input.component';
import { IconComponent } from '../../atoms/icon/icon.component';
import { DateRangeValue } from './date-range.types';

@Component({
  selector: 'ds-date-range',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, InputComponent, IconComponent],
  templateUrl: './date-range.component.html',
  styleUrl: './date-range.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateRangeComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateRangeComponent implements ControlValueAccessor {
  label = input<string>('');
  value = input<DateRangeValue>({ start: null, end: null });
  disabled = input<boolean>(false);

  valueChange = output<DateRangeValue>();

  internalValue = signal<DateRangeValue>({ start: null, end: null });
  internalDisabled = signal<boolean>(false);

  constructor() {
    effect(() => {
      const val = this.value();
      untracked(() => this.internalValue.set({ ...val }));
    });
    effect(() => {
      const d = this.disabled();
      untracked(() => this.internalDisabled.set(d));
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onChange: (value: DateRangeValue) => void = () => { };
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onTouched: () => void = () => { };

  onDateChange(field: 'start' | 'end', val: string) {
    if (this.internalDisabled()) return;

    const next = { ...this.internalValue(), [field]: val || null };
    this.internalValue.set(next);
    this.onChange(next);
    this.onTouched();
    this.valueChange.emit(next);
  }

  // ControlValueAccessor methods
  writeValue(value: DateRangeValue): void {
    this.internalValue.set(value || { start: null, end: null });
  }

  registerOnChange(fn: (value: DateRangeValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.internalDisabled.set(isDisabled);
  }
}
