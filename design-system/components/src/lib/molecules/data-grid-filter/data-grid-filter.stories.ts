import type { Meta, StoryObj } from '@storybook/angular';
import { DataGridFilterComponent } from './data-grid-filter.component';
import { moduleMetadata } from '@storybook/angular';
import { OverlayModule } from '@angular/cdk/overlay';
import { A11yModule } from '@angular/cdk/a11y';
import { CheckboxGroupComponent, FilterConfig, RadioGroupComponent } from '../index';
import { type FilterAppliedResult } from './data-grid-filter.types';
import { Component, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

const meta: Meta<DataGridFilterComponent> = {
  title: 'Organisms/DataGrid/Molecules/DataGridFilter',
  component: DataGridFilterComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [OverlayModule, A11yModule],
    }),
  ],
  argTypes: {
    configs: { control: 'object' },
    filtersApplied: { action: 'filtersApplied' },
    filtersReset: { action: 'filtersReset' },
  },
};

@Component({
  selector: 'ds-data-grid-filter-wrapper',
  standalone: true,
  imports: [DataGridFilterComponent, ReactiveFormsModule, CommonModule],
  template: `
    <div class="flex flex-col gap-8 p-10 bg-slate-50 min-h-[400px]" [formGroup]="testForm">
      <div class="flex items-center gap-4">
        <ds-data-grid-filter 
          [configs]="configs()"
          formControlName="filters"
          (filtersApplied)="onApplied($event)"
        ></ds-data-grid-filter>
        
        <div class="text-xs font-black uppercase tracking-widest text-slate-400">
          Interaja com o filtro para ver o estado reagir
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="p-6 bg-white rounded-[32px] border border-slate-200 shadow-sm">
          <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-[#008a7c] mb-4">Estado do Formulário (JSON)</h4>
          <pre class="text-xs font-mono text-slate-600 bg-slate-50 p-4 rounded-2xl overflow-auto max-h-[200px]">{{ testForm.value | json }}</pre>
        </div>

        <div class="p-6 bg-white rounded-[32px] border border-slate-200 shadow-sm">
          <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-[#008a7c] mb-4">Último Evento Emitido</h4>
          <pre class="text-xs font-mono text-slate-600 bg-slate-50 p-4 rounded-2xl overflow-auto max-h-[200px]">{{ lastEvent | json }}</pre>
        </div>
      </div>
    </div>
  `
})
class DataGridFilterWrapperComponent {
  configs = input<FilterConfig[]>([]);
  testForm = new FormGroup({
    filters: new FormControl({}),
    details: new FormControl<FilterAppliedResult['details']>([])
  });
  lastEvent: unknown = null;

  onApplied(event: unknown) {
    const result = event as FilterAppliedResult;
    this.lastEvent = result;
    this.testForm.patchValue({ details: result.details });
  }
}

export default meta;
type Story = StoryObj<DataGridFilterComponent>;

export const Default: Story = {
  args: {
    configs: [
      {
        id: 'regions',
        label: 'Regiões Ativas',
        component: CheckboxGroupComponent,
        options: [
          { label: 'Lisboa', value: 'lisboa' },
          { label: 'Porto', value: 'porto' },
          { label: 'Madrid', value: 'madrid' }
        ],
        defaultValue: new Set()
      },
      {
        id: 'status',
        label: 'Estado',
        component: RadioGroupComponent,
        options: [
          { label: 'Todos', value: 'all' },
          { label: 'Ativa', value: 'active' },
          { label: 'Pendente', value: 'pending' }
        ],
        defaultValue: 'all'
      }
    ],
  },
};

export const CustomSections: Story = {
  args: {
    configs: [
      {
        id: 'priority',
        label: 'Prioridade',
        component: RadioGroupComponent,
        options: [
          { label: 'Alta', value: 'high' },
          { label: 'Média', value: 'medium' },
          { label: 'Baixa', value: 'low' }
        ],
        defaultValue: 'high'
      },
      {
        id: 'categories',
        label: 'Categorias',
        component: CheckboxGroupComponent,
        options: [
          { label: 'UX', value: 'ux' },
          { label: 'Dev', value: 'dev' },
          { label: 'Product', value: 'product' }
        ],
        defaultValue: new Set()
      }
    ],
  },
};
export const WithReactiveForm: Story = {
  decorators: [
    moduleMetadata({
      imports: [DataGridFilterWrapperComponent],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `<ds-data-grid-filter-wrapper [configs]="configs"></ds-data-grid-filter-wrapper>`,
  }),
  args: {
    ...Default.args,
  }
};
