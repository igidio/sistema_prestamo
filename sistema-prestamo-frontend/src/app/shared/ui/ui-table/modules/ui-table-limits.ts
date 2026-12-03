import { Component, inject, input, model, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UiButton } from '../../ui-button/ui-button';
import { TableSlotDirective } from './table-slot.directive';

@Component({
  selector: 'ui-table-limits',
  imports: [UiButton],
  template: `
    <div class="flex flex-row gap-2 items-center">
      <span class="text-base-content/70 text-sm">{{ label() }}</span>
      @for (limit of limits(); track limit) {
        <ui-button
          [variant]="current() === limit ? 'primary' : 'ghost'"
          [label]="'' + limit"
          [size]="'sm'"
          (click)="on_limit_changed(limit)"
        />
      }
    </div>
  `,
})
export class UiTableLimits implements AfterViewInit {
  private route = inject(ActivatedRoute);
  table_slot = inject(TableSlotDirective, { optional: true });

  limits = input.required<number[]>();
  current = model<number>(10);
  label = input<string>('Show:');

  ngAfterViewInit(): void {
    if (this.table_slot?.use_params()) {
      const limit = this.route.snapshot.queryParams['limit'];
      if (limit) {
        this.current.set(Number(limit));
      }
    }
  }

  on_limit_changed(limit: number): void {
    this.table_slot?.set_param('limit', limit);
    this.current.set(limit);
  }
}
