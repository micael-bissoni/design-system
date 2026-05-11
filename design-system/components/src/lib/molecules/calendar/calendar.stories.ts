import { ChangeDetectionStrategy, Component, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular';
import { CalendarComponent } from './calendar.component';

const meta: Meta<CalendarComponent> = {
  title: 'Molecules/Calendar',
  component: CalendarComponent,
  tags: ['autodocs'],
  argTypes: {
    value: { control: 'text' },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<CalendarComponent>;

export const Default: Story = {
  args: {
    placeholder: 'Select a date',
  },
};

export const Selected: Story = {
  args: {
    value: new Date().toISOString().split('T')[0],
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    value: new Date().toISOString().split('T')[0],
  },
};

export const Range: Story = {
  args: {
    selectionMode: 'range',
    rangeValue: {
      start: new Date().toISOString().split('T')[0],
      end: null,
    },
  },
};

export const ReactiveForm: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div [formGroup]="form">
        <ds-calendar formControlName="date"></ds-calendar>
        <div class="mt-4 p-4 bg-gray-50 rounded shadow-inner">
          <p><strong>Form Value:</strong> {{ form.value.date | json }}</p>
          <p><strong>Status:</strong> {{ form.status }}</p>
          <p *ngIf="form.get('date')?.errors" class="text-red-500">
            <strong>Errors:</strong> {{ form.get('date')?.errors | json }}
          </p>
        </div>
        <button 
          (click)="mode.set(mode() === 'single' ? 'range' : 'single')"
          class="mt-4 px-4 py-2 bg-primary text-white rounded"
        >
          Toggle Mode (Current: {{ mode() }})
        </button>
      </div>
    `,
    moduleMetadata: {
      imports: [CalendarComponent, ReactiveFormsModule, CommonModule],
    },
    styles: [`
      :host {
        display: block;
        max-width: 400px;
      }
    `],
  }),
  decorators: [
    (storyFunc) => {
      const mode = signal<'single' | 'range'>('single');
      const fb = new FormBuilder();
      const form = fb.group({
        date: [null]
      });

      effect(() => {
        const m = mode();
        // Reset form when mode changes to avoid type issues in demo
        form.get('date')?.setValue(null);
      });

      return storyFunc({
        form,
        mode,
      });
    },
  ],
};
