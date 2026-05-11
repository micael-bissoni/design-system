import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata, applicationConfig } from '@storybook/angular';
import { DateRangeComponent } from './date-range.component';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

const meta: Meta<DateRangeComponent> = {
  title: 'Molecules/DateRange',
  component: DateRangeComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, TranslateModule.forRoot()],
    }),
  ],
  argTypes: {
    label: { control: 'text' },
    disabled: { control: 'boolean' },
    valueChange: { action: 'valueChange' },
  },
};

export default meta;
type Story = StoryObj<DateRangeComponent>;

export const Default: Story = {
  args: {
    label: 'molecules.dateRange.label',
    disabled: false,
    value: { start: null, end: null },
  },
};

export const WithValue: Story = {
  args: {
    label: 'molecules.dateRange.label',
    disabled: false,
    value: { start: '2024-01-01', end: '2024-12-31' },
  },
};

export const Disabled: Story = {
  args: {
    label: 'molecules.dateRange.label',
    disabled: true,
    value: { start: '2024-01-01', end: '2024-12-31' },
  },
};
