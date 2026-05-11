import { ChangeDetectionStrategy, Component, computed, effect, forwardRef, input, output, signal, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, NG_VALIDATORS, Validator, AbstractControl, ValidationErrors } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { IconComponent } from '../../atoms/icon/icon.component';
import { CalendarDate, DateRange } from './calendar.types';
import {
  calendarVariants,
  calendarHeaderLabelVariants,
  calendarWeekdayLabelVariants,
  calendarDayVariants
} from './calendar.variant';

@Component({
  selector: 'ds-calendar',
  standalone: true,
  imports: [CommonModule, TranslateModule, IconComponent],
  templateUrl: './calendar.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CalendarComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => CalendarComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarComponent implements ControlValueAccessor, Validator {
  protected readonly variants = calendarVariants;
  protected readonly headerLabelVariants = calendarHeaderLabelVariants;
  protected readonly weekdayLabelVariants = calendarWeekdayLabelVariants;
  protected readonly dayVariants = calendarDayVariants;

  value = input<string | null>(null);
  rangeValue = input<DateRange | null>(null);
  selectionMode = input<'single' | 'range'>('single');
  disabled = input<boolean>(false);
  placeholder = input<string>('Select date');

  valueChange = output<string>();
  rangeValueChange = output<DateRange>();

  // Internal state
  internalValue = signal<string | DateRange | null>(null);
  isDisabled = signal<boolean>(false);

  // Calendar logic
  currentDate = signal(new Date());

  constructor() {
    effect(() => {
      const mode = this.selectionMode();
      const val = this.value();
      const range = this.rangeValue();

      untracked(() => {
        if (mode === 'single' && val) {
          this.internalValue.set(val);
        } else if (mode === 'range' && range) {
          this.internalValue.set(range);
        }
      });
    });

    effect(() => {
      const d = this.disabled();
      untracked(() => this.isDisabled.set(d));
    });
  }

  viewDate = computed(() => {
    const date = this.currentDate();
    return {
      month: date.getMonth(),
      year: date.getFullYear(),
    };
  });

  days = computed(() => {
    const { month, year } = this.viewDate();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const daysInMonth = lastDayOfMonth.getDate();
    const startDay = firstDayOfMonth.getDay();

    const days: CalendarDate[] = [];

    // Prev month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      days.push({
        day: prevMonthLastDay - i,
        month: month - 1,
        year,
        isCurrentMonth: false
      });
    }

    // Current month days
    const today = new Date();
    const val = this.internalValue();
    const isRangeMode = this.selectionMode() === 'range';
    
    const selected = !isRangeMode && typeof val === 'string' ? new Date(val) : null;
    const range = isRangeMode && typeof val === 'object' ? (val as DateRange) : null;
    
    const rangeStart = range?.start ? new Date(range.start) : null;
    const rangeEnd = range?.end ? new Date(range.end) : null;

    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateString = date.toDateString();

      let isSelected = false;
      let isRangeStart = false;
      let isRangeEnd = false;
      let isInRange = false;

      if (isRangeMode) {
        isRangeStart = rangeStart ? dateString === rangeStart.toDateString() : false;
        isRangeEnd = rangeEnd ? dateString === rangeEnd.toDateString() : false;
        if (rangeStart && rangeEnd) {
          isInRange = date >= rangeStart && date <= rangeEnd;
        }
      } else {
        isSelected = selected ? dateString === selected.toDateString() : false;
      }

      days.push({
        day: i,
        month,
        year,
        isCurrentMonth: true,
        isToday: dateString === today.toDateString(),
        isSelected,
        isRangeStart,
        isRangeEnd,
        isInRange
      });
    }

    // Next month days
    const remainingSlots = 42 - days.length;
    for (let i = 1; i <= remainingSlots; i++) {
      days.push({
        day: i,
        month: month + 1,
        year,
        isCurrentMonth: false
      });
    }

    return days;
  });

  months = [
    'molecules.calendar.months.january',
    'molecules.calendar.months.february',
    'molecules.calendar.months.march',
    'molecules.calendar.months.april',
    'molecules.calendar.months.may',
    'molecules.calendar.months.june',
    'molecules.calendar.months.july',
    'molecules.calendar.months.august',
    'molecules.calendar.months.september',
    'molecules.calendar.months.october',
    'molecules.calendar.months.november',
    'molecules.calendar.months.december'
  ];

  weekDays = [
    'molecules.calendar.weekdays.sun',
    'molecules.calendar.weekdays.mon',
    'molecules.calendar.weekdays.tue',
    'molecules.calendar.weekdays.wed',
    'molecules.calendar.weekdays.thu',
    'molecules.calendar.weekdays.fri',
    'molecules.calendar.weekdays.sat'
  ];

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onChange: (value: string | DateRange | null) => void = () => { };
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onTouched: () => void = () => { };

  prevMonth() {
    const d = this.currentDate();
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  nextMonth() {
    const d = this.currentDate();
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  selectDate(d: CalendarDate) {
    if (this.isDisabled()) return;
    const date = new Date(d.year, d.month, d.day);
    // Format to YYYY-MM-DD
    const iso = date.toISOString().split('T')[0];

    if (this.selectionMode() === 'range') {
      const val = this.internalValue();
      const current = (typeof val === 'object' ? val : null) || { start: null, end: null };
      
      let newValue: DateRange;
      if (!current.start || (current.start && current.end)) {
        newValue = { start: iso, end: null };
      } else {
        // We have a start, now we set end
        const start = new Date(current.start);
        if (date < start) {
          newValue = { start: iso, end: current.start };
        } else {
          newValue = { start: current.start, end: iso };
        }
      }
      this.internalValue.set(newValue);
      this.onChange(newValue);
      this.rangeValueChange.emit(newValue);
    } else {
      this.internalValue.set(iso);
      this.onChange(iso);
      this.valueChange.emit(iso);
    }
    this.onTouched();
  }

  // ControlValueAccessor
  writeValue(value: string | DateRange | null): void {
    this.internalValue.set(value);
    if (value) {
      let date: Date | null = null;
      if (this.selectionMode() === 'range' && typeof value === 'object') {
        const range = value as DateRange;
        date = range.start ? new Date(range.start) : new Date();
      } else if (typeof value === 'string') {
        date = new Date(value);
      }

      if (date && !isNaN(date.getTime())) {
        this.currentDate.set(date);
      }
    }
  }

  registerOnChange(fn: (value: string | DateRange | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  // Validator
  validate(control: AbstractControl): ValidationErrors | null {
    if (this.selectionMode() === 'range') {
      const val = this.internalValue();
      if (val && typeof val === 'object' && val.start && !val.end) {
        return { incompleteRange: true };
      }
    }
    return null;
  }
}
