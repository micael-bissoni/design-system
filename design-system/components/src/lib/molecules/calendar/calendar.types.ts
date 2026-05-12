export interface CalendarDate {
  day: number;
  month: number;
  year: number;
  isCurrentMonth: boolean;
  isSelected?: boolean;
  isToday?: boolean;
  isInRange?: boolean;
  isRangeStart?: boolean;
  isRangeEnd?: boolean;
  isHoverRange?: boolean;
  isVisualStart?: boolean;
  isVisualEnd?: boolean;
}

export interface DateRange {
  start: string | null;
  end: string | null;
}
