import { cva, type VariantProps } from 'class-variance-authority';

export const calendarVariants = cva(
  'ds-calendar-container border border-tertiary rounded-lg shadow-md p-md w-full max-w-[300px] select-none'
);

export const calendarHeaderLabelVariants = cva(
  'font-bold text-primary uppercase tracking-widest text-xs'
);

export const calendarWeekdayLabelVariants = cva(
  'text-center text-[10px] font-bold text-tertiary uppercase py-1'
);

export const calendarDayVariants = cva(
  'aspect-square flex items-center justify-center rounded-md text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      active: {
        true: 'bg-primary text-on-primary',
        false: '',
      },
      range: {
        true: 'bg-secondary rounded-none',
        false: '',
      },
      hoverRange: {
        true: 'bg-secondary/50 rounded-none',
        false: '',
      },
      start: {
        true: 'rounded-l-md',
        false: '',
      },
      end: {
        true: 'rounded-r-md',
        false: '',
      },
      today: {
        true: 'border border-primary',
        false: '',
      },
      inactive: {
        true: 'text-tertiary/50',
        false: '',
      },
      disabled: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        active: false,
        range: false,
        hoverRange: false,
        disabled: false,
        className: 'hover:bg-secondary hover:text-on-secondary',
      },
    ],
  }
);

export type CalendarVariants = VariantProps<typeof calendarVariants>;
export type CalendarDayVariants = VariantProps<typeof calendarDayVariants>;
