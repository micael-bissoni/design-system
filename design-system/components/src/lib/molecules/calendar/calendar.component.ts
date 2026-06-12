import { ChangeDetectionStrategy, Component, computed, effect, forwardRef, input, output, signal, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, NG_VALIDATORS, Validator, AbstractControl, ValidationErrors, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { IconComponent } from '../../atoms/icon/icon.component';
import { ButtonComponent } from '../../atoms/button/button.component';
import { SelectComponent, SelectOption } from '../../atoms/select/select.component';
import { InputComponent } from '../../atoms/input/input.component';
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
  imports: [CommonModule, TranslateModule, IconComponent, ButtonComponent, SelectComponent, InputComponent, ReactiveFormsModule],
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
  hoveredDate = signal<string | null>(null);

  constructor() {
    effect(() => {
      const mode = this.selectionMode();
      const val = this.value();
      const range = this.rangeValue();

      untracked(() => {
        if (mode === 'single') {
          this.internalValue.set(val);
        } else if (mode === 'range') {
          this.internalValue.set(range);
        }
      });
    });

    effect(() => {
      const d = this.disabled();
      untracked(() => this.isDisabled.set(d));
    });

    effect(() => {
      this.selectionMode();
      untracked(() => this.onValidatorChange());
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
    const today = this.formatDate(new Date());
    const val = this.internalValue();
    const isRangeMode = this.selectionMode() === 'range';
    const hover = this.hoveredDate();

    const selected = !isRangeMode && typeof val === 'string' ? val : null;
    const range = isRangeMode && val && typeof val === 'object' ? (val as DateRange) : null;

    const rangeStart = range?.start || null;
    const rangeEnd = range?.end || null;

    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateString = this.formatDate(date);

      let isSelected = false;
      let isRangeStart = false;
      let isRangeEnd = false;
      let isInRange = false;
      let isHoverRange = false;
      let isVisualStart = false;
      let isVisualEnd = false;

      if (isRangeMode) {
        const s = rangeStart;
        const e = rangeEnd;
        
        if (s && e) {
          const min = s < e ? s : e;
          const max = s < e ? e : s;
          isRangeStart = dateString === s;
          isRangeEnd = dateString === e;
          isInRange = dateString >= min && dateString <= max;
          isVisualStart = dateString === min;
          isVisualEnd = dateString === max;
        } else if (s) {
          isRangeStart = dateString === s;
          if (hover) {
            const min = s < hover ? s : hover;
            const max = s < hover ? hover : s;
            isHoverRange = dateString >= min && dateString <= max;
            isVisualStart = dateString === min;
            isVisualEnd = dateString === max;
          } else {
            isVisualStart = dateString === s;
            isVisualEnd = dateString === s;
          }
        }
      } else {
        isSelected = selected === dateString;
      }

      days.push({
        day: i,
        month,
        year,
        isCurrentMonth: true,
        isToday: dateString === today,
        isSelected,
        isRangeStart,
        isRangeEnd,
        isInRange,
        isHoverRange,
        isVisualStart,
        isVisualEnd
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

  monthOptions = computed<SelectOption[]>(() => 
    this.months.map((label, index) => ({
      label,
      value: index
    }))
  );

  yearOptions = computed<SelectOption[]>(() => {
    const currentYear = new Date().getFullYear();
    const years: SelectOption[] = [];
    for (let i = currentYear - 50; i <= currentYear + 50; i++) {
      years.push({ label: String(i), value: i });
    }
    return years;
  });

  dateInputPlaceholder = computed(() => {
    return this.selectionMode() === 'range' ? 'YYYY-MM-DD - YYYY-MM-DD' : 'YYYY-MM-DD';
  });

  currentDateString = computed(() => {
    const val = this.internalValue();
    if (this.selectionMode() === 'range') {
      const range = val as DateRange;
      if (range?.start && range?.end) {
        return `${range.start} - ${range.end}`;
      } else if (range?.start) {
        return range.start;
      }
      return '';
    }
    return (val as string) || '';
  });

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onChange: (value: string | DateRange | null) => void = () => { };
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onTouched: () => void = () => { };
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onValidatorChange: () => void = () => { };

  prevMonth() {
    const d = this.currentDate();
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  nextMonth() {
    const d = this.currentDate();
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  onMonthChange(month: string | number) {
    const d = this.currentDate();
    this.currentDate.set(new Date(d.getFullYear(), Number(month), 1));
  }

  onYearChange(year: string | number) {
    const d = this.currentDate();
    this.currentDate.set(new Date(Number(year), d.getMonth(), 1));
  }

  onDateInputChange(value: string) {
    if (this.selectionMode() === 'range') {
      const parts = value.split(' - ');
      if (parts.length === 2) {
        const start = parts[0];
        const end = parts[1];
        if (this.isValidDate(start) && this.isValidDate(end)) {
          const newValue = { start, end };
          this.internalValue.set(newValue);
          this.onChange(newValue);
          this.rangeValueChange.emit(newValue);
          this.currentDate.set(this.parseDate(start));
        }
      } else if (parts.length === 1 && this.isValidDate(parts[0])) {
        const newValue = { start: parts[0], end: null };
        this.internalValue.set(newValue);
        this.onChange(newValue);
        this.rangeValueChange.emit(newValue);
        this.currentDate.set(this.parseDate(parts[0]));
      }
    } else {
      if (this.isValidDate(value)) {
        this.internalValue.set(value);
        this.onChange(value);
        this.valueChange.emit(value);
        this.currentDate.set(this.parseDate(value));
      }
    }
  }

  private isValidDate(dateStr: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr)) return false;
    const date = this.parseDate(dateStr);
    return !isNaN(date.getTime());
  }

  onMouseEnter(d: CalendarDate) {
    if (this.isDisabled() || this.selectionMode() !== 'range') return;
    const date = new Date(d.year, d.month, d.day);
    this.hoveredDate.set(this.formatDate(date));
  }

  onMouseLeave() {
    this.hoveredDate.set(null);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private parseDate(dateStr: string): Date {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  selectDate(d: CalendarDate) {
    if (this.isDisabled()) return;
    const date = new Date(d.year, d.month, d.day);
    const iso = this.formatDate(date);

    if (this.selectionMode() === 'range') {
      const val = this.internalValue();
      const current = (val && typeof val === 'object' ? val : null) as DateRange || { start: null, end: null };
      
      let newValue: DateRange;
      if (!current.start || (current.start && current.end)) {
        newValue = { start: iso, end: null };
      } else {
        // We have a start, now we set end
        if (iso < current.start) {
          newValue = { start: iso, end: current.start };
        } else {
          newValue = { start: current.start, end: iso };
        }
      }
      this.internalValue.set(newValue);
      this.onChange(newValue);
      this.rangeValueChange.emit(newValue);
      this.hoveredDate.set(null);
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
        date = range.start ? this.parseDate(range.start) : new Date();
      } else if (typeof value === 'string') {
        date = this.parseDate(value);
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
      const isRange = val && typeof val === 'object' && ('start' in val || 'end' in val);
      const current = isRange ? (val as DateRange) : { start: null, end: null };
      
      if (current.start && !current.end) {
        return { incompleteRange: true };
      }
    }
    return null;
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
}
