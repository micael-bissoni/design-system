import type { Meta, StoryObj } from '@storybook/angular';
import { DataGridFilterComponent } from './data-grid-filter.component';
import { moduleMetadata } from '@storybook/angular';
import { OverlayModule } from '@angular/cdk/overlay';
import { A11yModule } from '@angular/cdk/a11y';
import { CheckboxGroupComponent, RadioGroupComponent } from '../index';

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

