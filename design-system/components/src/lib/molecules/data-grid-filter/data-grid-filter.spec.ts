import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataGridFilterComponent } from './data-grid-filter.component';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { TranslateModule } from '@ngx-translate/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Component, input, output } from '@angular/core';
import { type FilterOption } from './data-grid-filter.types';

@Component({
  selector: 'ds-mock-filter',
  standalone: true,
  template: `<div>Mock Filter</div>`,
})
class MockFilterComponent {
  label = input<string>('');
  options = input<FilterOption[] | string[]>([]);
  value = input<any>();
  valueChange = output<any>();
}

describe('DataGridFilterComponent', () => {
  let component: DataGridFilterComponent;
  let fixture: ComponentFixture<DataGridFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DataGridFilterComponent, 
        TranslateModule.forRoot(),
        NoopAnimationsModule
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DataGridFilterComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize state from configs defaultValue', () => {
    const configs = [
      {
        id: 'category',
        label: 'Category',
        component: MockFilterComponent,
        options: [{ label: 'A', value: 'A' }],
        defaultValue: 'all'
      }
    ];
    fixture.componentRef.setInput('configs', configs);
    fixture.detectChanges();

    // Trigger initialization logic
    component.resetFilters(); 

    expect(component.appliedState()['category']).toBe('all');
  });

  it('should detect active filters when value differs from defaultValue', () => {
    const configs = [
      {
        id: 'category',
        label: 'Category',
        component: MockFilterComponent,
        options: [{ label: 'A', value: 'a' }],
        defaultValue: 'all'
      }
    ];
    fixture.componentRef.setInput('configs', configs);
    fixture.detectChanges();

    component.appliedState.set({ category: 'a' });
    expect(component.hasActiveFilters()).toBe(true);

    component.appliedState.set({ category: 'all' });
    expect(component.hasActiveFilters()).toBe(false);
  });

  it('should handle Set types in defaultValue correctly', () => {
    const configs = [
      {
        id: 'tags',
        label: 'Tags',
        component: MockFilterComponent,
        options: [{ label: 'T1', value: 't1' }, { label: 'T2', value: 't2' }],
        defaultValue: new Set(['t1'])
      }
    ];
    fixture.componentRef.setInput('configs', configs);
    fixture.detectChanges();

    component.appliedState.set({ tags: new Set(['t1']) });
    expect(component.hasActiveFilters()).toBe(false);

    component.appliedState.set({ tags: new Set(['t1', 't2']) });
    expect(component.hasActiveFilters()).toBe(true);
  });

  it('should emit filtersApplied with labels and values when filters are applied', () => {
    const configs = [
      {
        id: 'category',
        label: 'Category',
        component: MockFilterComponent,
        options: [
          { label: 'Option A', value: 'A' }, 
          { label: 'Option B', value: 'B' }
        ],
        defaultValue: 'all'
      }
    ];
    fixture.componentRef.setInput('configs', configs);
    fixture.detectChanges();

    const spy = vi.spyOn(component.filtersApplied, 'emit');
    
    // Open overlay to initialize form
    component.onOverlayOpen();
    
    // Simulate selection in temp form
    const filtersArray = component.tempForm.controls.filters;
    filtersArray.at(0).get('value')?.setValue('A');
    
    // Apply filters
    component.applyFilters();

    expect(spy).toHaveBeenCalledWith({
      details: [
        {
          id: 'category',
          label: 'Category',
          selectedOptions: [{ label: 'Option A', value: 'A' }]
        }
      ]
    });
  });

  it('should call onChange when filters are applied via CVA', () => {
    const configs = [{ id: 'category', label: 'C', component: MockFilterComponent, options: [], defaultValue: '' }];
    fixture.componentRef.setInput('configs', configs);
    fixture.detectChanges();
    
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    
    component.onOverlayOpen();
    component.tempForm.controls.filters.at(0).get('value')?.setValue('B');
    component.applyFilters();
    
    expect(onChange).toHaveBeenCalledWith({ category: 'B' });
  });

  it('should update state when writeValue is called', () => {
    const configs = [{ id: 'category', label: 'C', component: MockFilterComponent, options: [], defaultValue: '' }];
    fixture.componentRef.setInput('configs', configs);
    fixture.detectChanges();

    const newState = { category: 'C' };
    component.writeValue(newState);
    
    expect(component.appliedState()).toEqual(newState);
    
    const filtersValue = component.tempForm.getRawValue().filters as Array<{ id: string, value: any }>;
    expect(filtersValue[0].value).toBe('C');
  });
});

