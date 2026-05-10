import { ChangeDetectionStrategy, Component, computed, input, output, signal, effect, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { DataGridHeaderComponent } from '../../molecules/data-grid-header/data-grid-header.component';
import { PaginationComponent } from '../../molecules/pagination/pagination.component';
import { SearchBarComponent } from '../../molecules/search-bar/search-bar.component';
import { DataGridRowComponent } from '../../molecules/data-grid-row/data-grid-row.component';
import { DataGridColumnComponent } from '../../molecules/data-grid-column/data-grid-column.component';
import { DataGridFilterComponent } from '../../molecules/data-grid-filter/data-grid-filter.component';
import { type DataGridRecord, type DataGridColumn, type DataGridNestedConfig } from './data-grid.types';
import { FilterConfig, type FilterState, type FilterAppliedResult } from '../../molecules/data-grid-filter/data-grid-filter.types';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { NestedDatagridComponent } from '../../molecules/nested-datagrid/nested-datagrid.component';
import { ButtonComponent } from '../../atoms/button/button.component';
import { IconComponent } from '../../atoms/icon/icon.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'ds-data-grid',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ScrollingModule,
    DataGridHeaderComponent,
    ButtonComponent,
    IconComponent,
    SearchBarComponent,
    PaginationComponent,
    DataGridRowComponent,
    DataGridColumnComponent,
    DataGridFilterComponent,
    ReactiveFormsModule,
    NestedDatagridComponent
  ],
  template: `
    <section class="flex-1 grid grid-rows-[auto_1fr] overflow-hidden w-full h-full">
    <!-- HEADER & SEARCH -->
      <form [formGroup]="dataGridForm">
        <header class="px-0 md:px-6 lg:px-10 pb-4">
          <ds-data-grid-header 
            [title]="title()" 
            [subtitle]="subtitle()" 
            [actionLabel]="actionLabel()"
            (actionClicked)="actionClicked.emit()"
          />

          <div class="flex flex-col md:flex-row gap-4 items-center">
            <ds-search-bar 
              [placeholder]="searchPlaceholder()"
              formControlName="search"
              class="flex-1"
            />
            <ds-data-grid-filter 
              [configs]="filters()"
              formControlName="filters"
              (filtersApplied)="onFiltersApplied($event)"
              (filtersReset)="onFiltersReset()"
            />
          </div>
        </header>
        <footer>
          <!-- PAGINATION -->
          <ds-pagination 
            [rangeLabel]="pageRangeProps().key | translate:pageRangeProps().params"
            [prevDisabled]="page() === 0"
            [nextDisabled]="isLastPage()"
            (prev)="prevPage()"
            (next)="nextPage()"
          />
        </footer>
      </form>

      <main>
      <!-- TABLE / LIST -->
        <div class="px-0 md:px-6 lg:px-10 pb-8 overflow-hidden h-full">
          <div class="h-full flex flex-col bg-white lg:rounded-[32px] border border-gray-light shadow-sm overflow-hidden relative">
          
          <!-- DESKTOP HEADER -->
          <header 
            class="hidden lg:grid border-b border-gray-light bg-gray-light/50"
            [style.grid-template-columns]="gridTemplateColumns()"
          >
            @if (nestedConfig()) {
              <div class="w-full"></div>
            }
            @for (col of columns(); track col.id) {
              <ds-data-grid-column 
                [align]="col.align || 'left'"
                [sortable]="col.sortable || false"
                [sortDirection]="(dataGridForm.value.sortBy === col.key || dataGridForm.value.sortBy === col.id) ? dataGridForm.value.sortByDirection || null : null"
                (sort)="onSort(col.key || col.id)"
              >
                @if (col.headerComponent) {
                  <ng-container *ngComponentOutlet="col.headerComponent; inputs: { label: col.label }" />
                } @else {
                  {{ col.label | translate }}
                }
              </ds-data-grid-column>
            }
            @if (nestedConfig()) {
              <div class="w-full"></div>
            }
          </header>

          <!-- SCROLLABLE AREA -->
          <div class="flex-1 custom-scrollbar w-full overflow-y-auto">
            @for (row of filteredData(); track trackById($index, row)) {
            <ds-data-grid-row 
                [record]="row"
                [columns]="columns()"
                [gridTemplateColumns]="gridTemplateColumns()"
                [expandable]="!!nestedConfig()"
                [expanded]="expandedRows().has(row.id)"
                (toggleExpand)="onToggleExpand(row.id)"
                (nestedAddRow)="nestedAddRow.emit($event)"
              >
                <!-- NESTED CONTENT -->
                @if (nestedConfig()) {
                  <div class="space-y-4">
                    <div class="flex items-center justify-between">
                      <h4 class="text-xs font-black uppercase tracking-widest text-gray-medium">
                        {{ 'organisms.dataGrid.nesting.title' | translate }}
                      </h4>
                    </div>
                    <ds-nested-datagrid 
                      [columns]="nestedConfig()!.columns"
                      [data]="getNestedData(row)"
                      [nestedConfig]="nestedConfig()!.nestedConfig"
                      (nestedAddRow)="nestedAddRow.emit($event ? $event : { parentRow: row })"
                      (nestedRemoveRow)="nestedRemoveRow.emit({ row: $event, parentRow: row })"
                    />
                  </div>
                }
              </ds-data-grid-row>
            }

            @if (filteredData().length === 0) {
              <div class="flex items-center justify-center h-full min-h-[300px]">
                <p class="text-gray-medium italic">{{ 'common.empty' | translate }}</p>
              </div>
            }
          </div>
        </div>
      </div>
    </main>
  </section>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--color-gray-light); border-radius: 10px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--color-gray-medium); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridComponent {
  title = input.required<string>();
  subtitle = input<string>('');
  actionLabel = input<string>('');
  searchPlaceholder = input<string>('');
  data = input<DataGridRecord[]>([]);
  columns = input<DataGridColumn[]>([]);
  pageSize = input<number>(10);
  nestedConfig = input<DataGridNestedConfig | null>(null);
  filters = input<FilterConfig[]>([]);
  isMobile = signal<boolean>(false);

  actionClicked = output<void>();
  searchChange = output<string>();
  filtersChange = output<FilterAppliedResult>();
  sortChange = output<{ sortBy: string; sortDirection: 'asc' | 'desc' } | null>();

  removeRow = output<DataGridRecord>();
  nestedAddRow = output<{ parentRow: DataGridRecord }>();
  nestedRemoveRow = output<{ row: Record<string, unknown>; parentRow: DataGridRecord }>();

  page = signal(0);
  expandedRows = signal<Set<string>>(new Set());

  getNestedData(row: DataGridRecord): DataGridRecord[] {
    const config = this.nestedConfig();
    if (!config) return [];
    const val = row[config.dataKey];
    return Array.isArray(val) ? (val as DataGridRecord[]) : [];
  }

  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  dataGridForm = this.fb.group({
    search: this.fb.control(''),
    filters: this.fb.control<FilterAppliedResult['details']>([]),
    sortBy: this.fb.control<string | null>(null),
    sortByDirection: this.fb.control<'asc' | 'desc' | null>(null),
    pagination: this.fb.control(1),
  });

  gridRowsForm = this.fb.group({
    rows: this.fb.array<FormGroup>([])
  });

  gridTemplateColumns = computed(() => {
    const cols = this.columns().map(col => col.width || '1fr').join(' ');
    return this.nestedConfig() ? `64px ${cols} 80px` : cols;
  });

  filteredData = computed(() => {
    const list = this.data();
    const start = this.page() * this.pageSize();
    return list.slice(start, start + this.pageSize());
  });

  pageRangeProps = computed(() => {
    const total = this.data().length;
    if (total === 0) return { key: 'organisms.dataGrid.pagination.empty', params: {} };
    const start = this.page() * this.pageSize() + 1;
    let end = (this.page() + 1) * this.pageSize();
    if (end > total) end = total;
    return {
      key: 'organisms.dataGrid.pagination.range',
      params: { start, end, total }
    };
  });

  isLastPage = computed(() => {
    return (this.page() + 1) * this.pageSize() >= this.data().length;
  });

  trackById(_: number, item: DataGridRecord): string {
    return item.id;
  }

  onToggleExpand(id: string): void {
    const current = this.expandedRows();
    const next = new Set(current);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.expandedRows.set(next);
  }

  nextPage(): void {
    if (!this.isLastPage()) this.page.update(p => p + 1);
  }

  prevPage(): void {
    if (this.page() > 0) this.page.update(p => p - 1);
  }

  onSearch(term: string) {
    this.page.set(0);
    this.searchChange.emit(term);
  }

  onFiltersApplied(result: FilterAppliedResult) {
    this.page.set(0);
    this.filtersChange.emit(result);
  }

  onFiltersReset() {
    this.page.set(0);
    this.filtersChange.emit({ details: [] });
  }

  onSort(columnId: string): void {
    const currentSortBy = this.dataGridForm.value.sortBy;
    const currentDirection = this.dataGridForm.value.sortByDirection;

    if (currentSortBy === columnId) {
      if (currentDirection === 'asc') {
        this.dataGridForm.patchValue({ sortByDirection: 'desc' });
      } else if (currentDirection === 'desc') {
        this.dataGridForm.patchValue({ sortBy: null, sortByDirection: null });
      }
    } else {
      this.dataGridForm.patchValue({ sortBy: columnId, sortByDirection: 'asc' });
    }
    
    this.page.set(0);
    const newSortBy = this.dataGridForm.value.sortBy;
    const newDirection = this.dataGridForm.value.sortByDirection;
    
    if (newSortBy && newDirection) {
      this.sortChange.emit({ sortBy: newSortBy, sortDirection: newDirection as 'asc' | 'desc' });
    } else {
      this.sortChange.emit(null);
    }
  }

  constructor() {
    this.dataGridForm.controls.search.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(term => {
      this.onSearch(term || '');
    });

    effect(() => {
      const records = this.data();
      const rowsArray = this.gridRowsForm.controls.rows;
      rowsArray.clear();
      records.forEach(record => {
        const group: Record<string, unknown> = {
          id: record.id,
        };

        this.columns().forEach((col) => {
          const key = col.key || col.id;
          if (key && key !== 'id') {
            group[key] = record[key] ?? '';
          }
        });

        rowsArray.push(this.fb.group(group));
      });
    });

    if (typeof window !== 'undefined') {
      const checkMobile = () => this.isMobile.set(window.innerWidth < 1024);
      checkMobile();
      window.addEventListener('resize', checkMobile);
    }
  }
}
