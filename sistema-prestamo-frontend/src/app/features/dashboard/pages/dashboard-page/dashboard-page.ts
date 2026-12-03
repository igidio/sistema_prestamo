import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../../../core/services/session.service';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import { create_text_field, type TableField } from '../../../../shared/ui/ui-table/ui-table-helper';
import {
  DashboardService,
  type dashboard_recent_loan,
  type dashboard_response,
} from '../../services/dashboard.service';

@Component({
  selector: 'dashboard-page',
  imports: [CurrencyBsPipe, DateDdMmYyyyPipe, RouterLink, UiAlert, UiCard, UiIcon, UiTable],
  templateUrl: './dashboard-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DashboardPage implements OnInit {
  private service = inject(DashboardService);
  private session = inject(SessionService);
  private date_pipe = new DateDdMmYyyyPipe();
  private currency_pipe = new CurrencyBsPipe();

  protected readonly full_name = computed(() => {
    const user = this.session.user();

    return user ? `${user.profile.first_name} ${user.profile.last_name}` : '';
  });
  protected readonly dashboard = signal<dashboard_response | null>(null);
  protected readonly error = signal<string | null>(null);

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
    create_text_field<dashboard_recent_loan>({
      label: 'Días',
      getValue: (row) => row.days_overdue,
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
    const data = this.dashboard()?.prestamos_vencidos_recientes ?? [];

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });

  async ngOnInit(): Promise<void> {
    try {
      this.dashboard.set(await this.service.get());
    } catch {
      this.error.set('No se pudieron cargar los indicadores.');
    }
  }
}
