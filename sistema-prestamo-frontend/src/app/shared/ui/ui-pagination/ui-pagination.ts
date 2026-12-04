import { Component, input, model, booleanAttribute } from '@angular/core';
import { UiIcon } from '../ui-icon/ui-icon';
import type { UiPaginationSize, UiPaginationPageItem } from './ui-pagination-properties';

@Component({
  selector: 'ui-pagination',
  imports: [UiIcon],
  templateUrl: './ui-pagination.html',
})
export class UiPagination {
  total_items = input.required<number>();
  items_per_page = input.required<number>();
  max_pages_to_show = input<number>(5);
  size = input<UiPaginationSize>('md');
  small_buttons = input(false, { transform: booleanAttribute });
  nav_buttons = input(true, { transform: booleanAttribute });
  page = model(1);

  protected get total_pages(): number {
    return Math.max(1, Math.ceil(this.total_items() / this.items_per_page()));
  }

  protected get size_class(): string {
    const size = this.size();
    return size !== 'md' ? `btn-${size}` : '';
  }

  protected get button_classes(): string {
    return ['join-item btn', this.size_class, this.small_buttons() ? 'btn-square' : '']
      .filter(Boolean)
      .join(' ');
  }

  protected get pages(): UiPaginationPageItem[] {
    const total = this.total_pages;
    const max = this.max_pages_to_show();
    const current = this.page();

    if (total <= max) {
      return Array.from({ length: total }, (_, i) => ({
        type: 'page' as const,
        page: i + 1,
        active: i + 1 === current,
      }));
    }

    const half = Math.floor(max / 2);
    let start = current - half;
    let end = current + half;

    if (start < 1) {
      start = 1;
      end = max;
    }

    if (end > total) {
      end = total;
      start = total - max + 1;
    }

    const items: UiPaginationPageItem[] = [];

    if (start > 1) {
      items.push({ type: 'page', page: 1, active: false });
      if (start > 2) {
        items.push({ type: 'ellipsis' });
      }
    }

    for (let i = start; i <= end; i++) {
      items.push({ type: 'page', page: i, active: i === current });
    }

    if (end < total) {
      if (end < total - 1) {
        items.push({ type: 'ellipsis' });
      }
      items.push({ type: 'page', page: total, active: false });
    }

    return items;
  }

  protected go_to(page: number): void {
    if (page >= 1 && page <= this.total_pages) {
      this.page.set(page);
    }
  }

  protected prev(): void {
    this.go_to(this.page() - 1);
  }

  protected next(): void {
    this.go_to(this.page() + 1);
  }
}
