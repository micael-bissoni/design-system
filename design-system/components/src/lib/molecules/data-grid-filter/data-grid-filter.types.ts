import { Type } from '@angular/core';

export interface FilterOption {
  label: string;
  value: string | number;
}

export interface DateRange {
  start: string | null;
  end: string | null;
}

export interface FilterConfig {
  id: string;
  label: string;
  component: Type<unknown>;
  options: FilterOption[];
  defaultValue: Set<string> | string | number | boolean | DateRange | undefined;
}

export interface FilterState {
  [key: string]: Set<string> | string | number | boolean | DateRange | undefined;
}

export interface FilterAppliedResult {
  details: {
    id: string;
    label: string;
    selectedOptions: FilterOption[];
  }[];
}


