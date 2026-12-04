import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { UiBadge } from '../../../../shared/ui/ui-badge/ui-badge';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import {
  create_html_field,
  create_text_field,
  type TableField,
} from '../../../../shared/ui/ui-table/ui-table-helper';
import type { dashboard_recent_loan } from '../../services/dashboard.service';

@Component({
  selector: 'dashboard-overdue-card',
  imports: [RouterLink, UiBadge, UiButton, UiCard, UiIcon, UiTable],
  templateUrl: './dashboard-overdue-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardOverdueCard {
  loans = input.required<dashboard_recent_loan[]>();

  private date_pipe = new DateDdMmYyyyPipe();
  private currency_pipe = new CurrencyBsPipe();

  protected readonly count = computed(() => this.loans().length);

  protected readonly fields: TableField<dashboard_recent_loan>[] = [
    create_text_field<dashboard_recent_loan>({
      label: 'Cliente',
      getValue: (row) => `${row.customer_name} · ${row.customer_ci}`,
    }),
    create_text_field<dashboard_recent_loan>({
      label: 'Préstamo',
      getValue: (row) => `#${String(row.loan_id).padStart(4, '0')}`,
    }),
    create_text_field<dashboard_recent_loan>({
      label: 'Vence',
      getValue: (row) => this.date_pipe.transform(row.due_date),
    }),
    create_html_field<dashboard_recent_loan>({
      label: 'Días',
      getValue: (row) =>
        `<span class="badge badge-warning badge-sm font-semibold">${row.days_overdue} días</span>`,
    }),
    create_text_field<dashboard_recent_loan>({
      label: 'Saldo',
      getValue: (row) => this.currency_pipe.transform(row.balance),
    }),
    create_text_field<dashboard_recent_loan>({
      label: 'Mora',
      getValue: (row) => this.currency_pipe.transform(row.late_fee_due),
    }),
  ];

  protected readonly content = computed<PaginationResponse<dashboard_recent_loan>>(() => {
    const data = this.loans();

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });
}
