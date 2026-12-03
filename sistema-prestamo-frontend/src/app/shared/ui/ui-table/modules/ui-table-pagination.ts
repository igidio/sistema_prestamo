import { Component, inject, input, model, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UiPagination } from '../../ui-pagination/ui-pagination';
import { TableSlotDirective } from './table-slot.directive';

@Component({
    selector: 'ui-table-pagination',
    imports: [UiPagination],
    template: `
    <ui-pagination
      [max_pages_to_show]="max_pages_to_show()"
      [total_items]="total_items()"
      [items_per_page]="items_per_page()"
      [(page)]="current_page"
      (pageChange)="on_page_changed($event)"
    />
  `,
})
export class UiTablePagination implements AfterViewInit {
    private route = inject(ActivatedRoute);
    table_slot = inject(TableSlotDirective, { optional: true });

    total_items = input.required<number>();
    items_per_page = input<number>(10);
    current_page = model<number>(1);
    max_pages_to_show = input<number>(5);

    ngAfterViewInit(): void {
        if (this.table_slot?.use_params()) {
            const page = this.route.snapshot.queryParams['page'];
            if (page) {
                this.current_page.set(Number(page));
            }
        }
    }

    on_page_changed(page: number): void {
        this.table_slot?.set_param('page', page > 1 ? page : null);
        this.current_page.set(page);
    }
}
