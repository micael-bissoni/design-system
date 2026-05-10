import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { cn } from '../../utils/cn';

@Component({
  selector: 'ds-data-grid-column',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div 
      [class]="calculatedClass" 
      data-testid="data-grid-column-header"
      (click)="onSort()"
      (keyup.enter)="onSort()"
      [attr.role]="sortable() ? 'button' : null"
      [attr.tabindex]="sortable() ? 0 : null"
    >
      <ng-content />
      @if (sortable()) {
        <span class="ml-2 inline-flex items-center text-xs opacity-50" [class.opacity-100]="sortDirection() !== null">
          @if (sortDirection() === 'asc') {
            ↑
          } @else if (sortDirection() === 'desc') {
            ↓
          } @else {
            ↕
          }
        </span>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridColumnComponent {
  label = input<string>('');
  align = input<'left' | 'center' | 'right'>('left');
  width = input<string>('');
  class = input<string>('');
  sortable = input<boolean>(false);
  sortDirection = input<'asc' | 'desc' | null>(null);

  sort = output<void>();

  get calculatedClass(): string {
    return cn(
      'p-4 text-[10px] font-black text-gray-medium uppercase tracking-widest flex items-center',
      {
        'justify-start text-left': this.align() === 'left',
        'justify-center text-center': this.align() === 'center',
        'justify-end text-right': this.align() === 'right',
        'cursor-pointer hover:bg-gray-200 transition-colors': this.sortable(),
      },
      this.class()
    );
  }

  onSort(): void {
    if (this.sortable()) {
      this.sort.emit();
    }
  }
}
