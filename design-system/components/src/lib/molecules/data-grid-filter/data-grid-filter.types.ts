import { Type } from '@angular/core';

export interface FilterOption {
  label: string;
  value: string | number;
}

export interface FilterConfig {
  id: string;
  label: string;
  component: Type<unknown>;
  options: FilterOption[];
  defaultValue: Set<string> | string | number | boolean | undefined;
}

export interface FilterState {
  [key: string]: Set<string> | string | number | boolean | undefined;
}

export interface FilterAppliedResult {
  state: FilterState;
  details: {
    id: string;
    label: string;
    selectedOptions: FilterOption[];
  }[];
}


