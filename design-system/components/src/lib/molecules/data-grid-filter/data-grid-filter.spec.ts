import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataGridFilterComponent } from './data-grid-filter.component';
import { describe, beforeEach, it, expect, vi, afterEach } from 'vitest';
import { TranslateModule } from '@ngx-translate/core';
import { ReactiveFormsModule } from '@angular/forms';
import { OverlayModule } from '@angular/cdk/overlay';
import { type FilterAppliedResult } from './data-grid-filter.types';

describe('DataGridFilterComponent', () => {
  let component: DataGridFilterComponent;
  let fixture: ComponentFixture<DataGridFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DataGridFilterComponent,
        TranslateModule.forRoot(),
        ReactiveFormsModule,
        OverlayModule
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DataGridFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit details array on applyFilters', () => {
    const onChangeSpy = vi.fn();
    component.registerOnChange(onChangeSpy);
    
    // Mock configs
    fixture.componentRef.setInput('configs', [
      {
        id: 'status',
        label: 'Status',
        component: class MockComponent {}, 
        options: [{ label: 'Active', value: 'active' }],
        defaultValue: 'all'
      }
    ]);

    // Manually trigger sync because effect might not run immediately in test
    // Actually, syncFormWithState is private, but it's called in constructor effect.
    // For test simplicity, we can trigger applyFilters which builds details from appliedState
    
    // We need to set the state first
    component.appliedState.set({ status: 'active' });

    component.applyFilters();
    
    expect(onChangeSpy).toHaveBeenCalledWith(expect.arrayContaining([
      expect.objectContaining({
        id: 'status',
        label: 'Status',
        selectedOptions: expect.arrayContaining([
          expect.objectContaining({ value: 'active' })
        ])
      })
    ]));
  });

  it('should reconstruct state from details in writeValue', () => {
    fixture.componentRef.setInput('configs', [
      {
        id: 'regions',
        label: 'Regions',
        component: class MockComponent {},
        options: [{ label: 'Lisbon', value: 'lisbon' }],
        defaultValue: new Set()
      }
    ]);

    const details: FilterAppliedResult['details'] = [
      {
        id: 'regions',
        label: 'Regions',
        selectedOptions: [{ label: 'Lisbon', value: 'lisbon' }]
      }
    ];

    component.writeValue(details);
    
    const state = component.appliedState();
    expect(state['regions']).toBeInstanceOf(Set);
    expect((state['regions'] as Set<string>).has('lisbon')).toBe(true);
  });

  it('should handle reset by emitting empty details', () => {
    const onChangeSpy = vi.fn();
    component.registerOnChange(onChangeSpy);
    
    fixture.componentRef.setInput('configs', [
      {
        id: 'status',
        label: 'Status',
        component: class MockComponent {},
        options: [{ label: 'Active', value: 'active' }],
        defaultValue: 'all'
      }
    ]);

    component.resetFilters();
    
    expect(onChangeSpy).toHaveBeenCalledWith([]);
  });
});
