import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UiAlert } from '../../../shared/ui/ui-alert/ui-alert';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiTable, type PaginationResponse } from '../../../shared/ui/ui-table/ui-table';
import {
  create_table_field,
  create_text_field,
  type TableField,
} from '../../../shared/ui/ui-table/ui-table-helper';
import type { guarantee_type, guarantee_type_rate } from '../services/guarantee-types.service';
import { CatalogStatusBadge } from './catalog-status-badge';
import { RateActions } from './rate-actions';

@Component({
  selector: 'rate-table',
  imports: [UiAlert, UiButton, UiTable],
  template: `
    <div class="flex flex-col gap-3">
      @if (can_write()) {
        <div class="flex justify-end">
          <ui-button
            size="sm"
            variant="primary"
            icon="plus"
            label="Agregar tramo"
            (click)="add_rate()"
          />
        </div>
      }

      @if (type().rates.length === 0) {
        <ui-alert variant="info" label="Sin tramos configurados." />
      } @else {
        <ui-table [fields]="fields" [content]="content()" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RateTable {
  type = input.required<guarantee_type>();
  can_write = input<boolean>(false);
  on_add = input.required<(type: guarantee_type) => void>();
  on_edit = input.required<(type: guarantee_type, rate: guarantee_type_rate) => void>();
  on_remove = input.required<(type: guarantee_type, rate: guarantee_type_rate) => void>();

  protected readonly fields: TableField<guarantee_type_rate>[] = [
    create_text_field<guarantee_type_rate>({
      label: 'Plazo',
      getValue: (rate) => `${rate.min_months} - ${rate.max_months} meses`,
    }),
    create_text_field<guarantee_type_rate>({
      label: 'Tasa mensual',
      getValue: (rate) => `${rate.monthly_rate} %`,
    }),
    create_table_field<guarantee_type_rate, CatalogStatusBadge>({
      label: 'Estado',
      component: CatalogStatusBadge,
      getInputs: (rate) => ({ active: rate.status === 'active' }),
    }),
    create_table_field<guarantee_type_rate, RateActions>({
      label: 'Acciones',
      component: RateActions,
      getInputs: (rate) => ({
        rate,
        can_write: this.can_write(),
        on_edit: (value: guarantee_type_rate) => this.on_edit()(this.type(), value),
        on_remove: (value: guarantee_type_rate) => this.on_remove()(this.type(), value),
      }),
    }),
  ];

  protected readonly content = computed<PaginationResponse<guarantee_type_rate>>(() => {
    const data = this.type().rates;

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });

  protected add_rate(): void {
    this.on_add()(this.type());
  }
}
