import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataGridComponent } from './data-grid.component';
import { type DataGridRecord } from './data-grid.types';
import { describe, beforeEach, it, expect, vi, afterEach } from 'vitest';
import { TranslateModule } from '@ngx-translate/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { type FilterAppliedResult } from '../../molecules/data-grid-filter/data-grid-filter.types';
import { FormGroup } from '@angular/forms';


describe('DataGridComponent', () => {
  let component: DataGridComponent;
  let fixture: ComponentFixture<DataGridComponent>;

  const mockData: DataGridRecord[] = [
    { id: '1', nome: 'Item 1', pais: 'PT', dataInicio: '2021-01-01', dataFim: '2021-12-31', estado: 'Ativo' },
    { id: '2', nome: 'Item 2', pais: 'ES', dataInicio: '2021-01-01', dataFim: '2021-12-31', estado: 'Pendente' },
    { id: '3', nome: 'Item 3', pais: 'FR', dataInicio: '2021-01-01', dataFim: '2021-12-31', estado: 'Cancelado' },
  ];

  const mockColumns = [
    { id: 'id', label: 'ID', key: 'id', width: '100px' },
    { id: 'nome', label: 'Nome', key: 'nome', width: '1fr' }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataGridComponent, TranslateModule.forRoot(), NoopAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Test Data Grid');
    fixture.componentRef.setInput('data', mockData);
    fixture.componentRef.setInput('columns', mockColumns);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the title', () => {
    const title = fixture.nativeElement.querySelector('h1');
    expect(title.textContent).toBe('Test Data Grid');
  });

  it('should emit the search term when onSearch is called', () => {
    const searchSpy = vi.spyOn(component.searchChange, 'emit');
    component.onSearch('Item 2');
    expect(searchSpy).toHaveBeenCalledWith('Item 2');
    expect(component.page()).toBe(0);
  });

  it('should calculate page range parameters correctly', () => {
    const range = component.pageRangeProps();
    expect(range.params.start).toBe(1);
    expect(range.params.end).toBe(3);
    expect(range.params.total).toBe(3);
  });

  it('should navigate pages and update parameters correctly when clicking next/prev', () => {
    fixture.componentRef.setInput('pageSize', 1);
    fixture.detectChanges();

    let range = component.pageRangeProps();
    expect(range.params.start).toBe(1);
    expect(range.params.end).toBe(1);
    expect(range.params.total).toBe(3);

    component.dataGridForm.controls.page.setValue(2);
    fixture.detectChanges();

    range = component.pageRangeProps();
    expect(range.params.start).toBe(2);
    expect(range.params.end).toBe(2);
    expect(range.params.total).toBe(3);
  });

  it('should emit filtersChange when onFiltersApplied is called', () => {
    const filtersSpy = vi.spyOn(component.filtersChange, 'emit');
    const mockResult: FilterAppliedResult = {
      details: [{ id: 'regions', label: 'Regions', selectedOptions: [{ label: 'Lisboa', value: 'lisboa' }] }]
    };
    component.onFiltersApplied(mockResult);
    expect(filtersSpy).toHaveBeenCalledWith(mockResult);
    expect(component.page()).toBe(0);
  });

  it('should emit filtersChange with reset state when onFiltersReset is called', () => {
    fixture.componentRef.setInput('filters', [
      { id: 'status', label: 'Status', component: class MockComponent { }, options: [], defaultValue: 'all' }
    ]);
    const filtersSpy = vi.spyOn(component.filtersChange, 'emit');
    component.onFiltersReset();
    expect(filtersSpy).toHaveBeenCalledWith({ details: [] });
    expect(component.page()).toBe(0);
  });

  it('should populate gridRowsForm based on columns dynamically', () => {
    const customColumns = [
      { id: 'id', label: 'ID' },
      { id: 'customField', label: 'Custom' }
    ];
    const customData: DataGridRecord[] = [
      { id: '1', customField: 'Value 1' }
    ];

    fixture.componentRef.setInput('columns', customColumns);
    fixture.componentRef.setInput('data', customData);
    fixture.detectChanges();

    const rows = component.gridRowsForm.controls.rows;
    expect(rows.length).toBe(1);
    const firstRow = rows.at(0) as FormGroup;
    expect(firstRow.contains('id')).toBe(true);
    expect(firstRow.contains('customField')).toBe(true);
    expect(firstRow.get('customField')?.value).toBe('Value 1');

    // It should NOT contain hardcoded fields from the old implementation
    expect(firstRow.contains('nome')).toBe(false);
  });

  it('should emit sortChange and update form when onSort is called', () => {
    const sortSpy = vi.spyOn(component.sortChange, 'emit');
    
    // First click: asc
    component.onSort('nome');
    expect(component.dataGridForm.value.sortBy).toBe('nome');
    expect(component.dataGridForm.value.sortByDirection).toBe('asc');
    expect(sortSpy).toHaveBeenCalledWith({ sortBy: 'nome', sortDirection: 'asc' });
    expect(component.page()).toBe(0);

    // Second click: desc
    component.onSort('nome');
    expect(component.dataGridForm.value.sortBy).toBe('nome');
    expect(component.dataGridForm.value.sortByDirection).toBe('desc');
    expect(sortSpy).toHaveBeenCalledWith({ sortBy: 'nome', sortDirection: 'desc' });

    // Third click: null
    component.onSort('nome');
    expect(component.dataGridForm.value.sortBy).toBe(null);
    expect(component.dataGridForm.value.sortByDirection).toBe(null);
    expect(sortSpy).toHaveBeenCalledWith(null);

    // Fourth click: different column
    component.onSort('id');
    expect(component.dataGridForm.value.sortBy).toBe('id');
    expect(component.dataGridForm.value.sortByDirection).toBe('asc');
    expect(sortSpy).toHaveBeenCalledWith({ sortBy: 'id', sortDirection: 'asc' });
  });
});
