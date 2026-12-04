import { Component, inject, input, model, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UiBadge } from '../../ui-badge/ui-badge';
import { TableSlotDirective } from './table-slot.directive';

export interface FilterBy {
  name: string;
  label: string;
  options: { label: string; value: unknown }[];
  only_cancellable?: boolean;
  show_value_on_badge?: boolean;
}

@Component({
  selector: 'ui-table-filters',
  imports: [UiBadge],
  template: `
    <div class="flex flex-wrap gap-2 items-center w-full">
      <span class="text-base-content/70 text-sm">{{ label() }}</span>
      @for (filter of filters(); track filter.name) {
        @if (is_active(filter.name)) {
          <div class="flex items-center gap-0">
            <ui-badge
              [label]="get_badge_label(filter)"
              [variant]="'primary'"
              size="sm"
              [on_dismiss]="!filter.only_cancellable ? clear_filter.bind(this, filter.name) : null"
            />
          </div>
        } @else {
          <details class="dropdown">
            <summary class="btn btn-ghost btn-sm">
              {{ filter.label }}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4 ml-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>
            <ul class="menu dropdown-content bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
              @for (option of filter.options; track option.label) {
                <li>
                  <a (click)="select_filter(filter.name, option.value)">
                    {{ option.label }}
                  </a>
                </li>
              }
            </ul>
          </details>
        }
      }
    </div>
  `,
})
export class UiTableFilters implements AfterViewInit {
  private route = inject(ActivatedRoute);
  table_slot = inject(TableSlotDirective, { optional: true });

  filters = input.required<FilterBy[]>();
  active = model<Record<string, unknown>>({});
  label = input<string>('Filter by:');

  ngAfterViewInit(): void {
    if (this.table_slot?.use_params()) {
      const params = this.route.snapshot.queryParams;
      const active_filters: Record<string, unknown> = {};
      for (const filter of this.filters()) {
        if (params[filter.name] !== undefined) {
          active_filters[filter.name] = params[filter.name];
        }
      }
      if (Object.keys(active_filters).length > 0) {
        this.active.set(active_filters);
      }
    }
  }

  is_active(filter_name: string): boolean {
    return filter_name in this.active();
  }

  get_badge_label(filter: FilterBy): string {
    const val = this.active()[filter.name];
    if (filter.show_value_on_badge && val !== undefined) {
      const option = filter.options.find((o) => o.value === val);
      return `${filter.label}: ${option?.label ?? val}`;
    }
    return filter.label;
  }

  select_filter(filter_name: string, value: unknown): void {
    this.table_slot?.set_param(filter_name, value);
    this.active.update((prev) => ({ ...prev, [filter_name]: value }));
  }

  clear_filter(filter_name: string): void {
    this.table_slot?.reset_page();
    this.table_slot?.remove_param(filter_name);
    this.active.update((prev) => {
      const next = { ...prev };
      delete next[filter_name];
      return next;
    });
  }
}
