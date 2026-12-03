import { Component, inject, input, model, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UiIcon } from '../../ui-icon/ui-icon';
import { TableSlotDirective } from './table-slot.directive';

@Component({
  selector: 'ui-table-search',
  imports: [UiIcon],
  template: `
    <div class="relative w-full">
      <div class="absolute inset-y-0 inset-s-0 flex items-center ps-3 pointer-events-none">
        <ui-icon icon="search" class="text-base-content/60 z-1" />
      </div>
      <input
        type="text"
        class="input input-bordered w-full ps-9 pe-3 py-2 text-base-content text-sm"
        [placeholder]="placeholder()"
        [value]="value()"
        (input)="on_input($any($event.target).value)"
      />
    </div>
  `,
})
export class UiTableSearch implements AfterViewInit {
  private route = inject(ActivatedRoute);
  table_slot = inject(TableSlotDirective, { optional: true });

  value = model<string>('');
  placeholder = input<string>('Search');

  private search_timer: ReturnType<typeof setTimeout> | null = null;

  ngAfterViewInit(): void {
    if (this.table_slot?.use_params()) {
      const search = this.route.snapshot.queryParams['search'];
      if (search) {
        this.value.set(search);
      }
    }
  }

  on_input(val: string): void {
    if (this.search_timer) clearTimeout(this.search_timer);

    this.value.set(val);

    if (val === '') {
      this.table_slot?.remove_param('search');
      return;
    }

    this.search_timer = setTimeout(() => {
      this.table_slot?.set_param('search', val);
    }, 300);
  }
}
