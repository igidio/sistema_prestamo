import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { SessionService } from '../../../../core/services/session.service';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiPagination } from '../../../../shared/ui/ui-pagination/ui-pagination';
import { UiSelect } from '../../../../shared/ui/ui-select/ui-select';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import {
  create_table_field,
  create_text_field,
  type TableField,
} from '../../../../shared/ui/ui-table/ui-table-helper';
import { CustomersService } from '../../../customers/services/customers.service';
import { LoanRowActions } from '../../components/loan-row-actions';
import { LoanStatusBadge } from '../../components/loan-status-badge';
import { LoansService, type loan_row, type loan_status } from '../../services/loans.service';

const status_options = [
  { value: '', label: 'Todos' },
  { value: 'active', label: 'Vigentes' },
  { value: 'paid', label: 'Pagados' },
  { value: 'overdue', label: 'Vencidos' },
  { value: 'guarantee_executed', label: 'Garantía ejecutada' },
];

@Component({
  selector: 'loans-page',
  imports: [
    CurrencyBsPipe,
    DateDdMmYyyyPipe,
    UiButton,
    UiCard,
    UiField,
    UiInput,
    UiPagination,
    UiSelect,
    UiTable,
    LoanStatusBadge,
    LoanRowActions,
  ],
  templateUrl: './loans-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class LoansPage implements OnInit {
  private service = inject(LoansService);
  private customers_service = inject(CustomersService);
  private session = inject(SessionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroy_ref = inject(DestroyRef);
  private date_pipe = new DateDdMmYyyyPipe();
  private currency_pipe = new CurrencyBsPipe();

  protected readonly limit = 10;
  protected readonly status_options = status_options;
  protected readonly customer_options = signal<{ value: string; label: string }[]>([]);
  protected readonly loans = signal<loan_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly is_loading = signal(false);

  protected readonly can_create = computed(() => this.session.has_role(['admin', 'advisor']));

  protected readonly filters_model = signal<{
    q: string;
    status: loan_status | 'overdue' | '';
    customer_id: string;
    from: string;
    to: string;
  }>({ q: '', status: '', customer_id: '', from: '', to: '' });
  protected readonly filters_form = form(this.filters_model, () => undefined);

  protected readonly fields: TableField<loan_row>[] = [
    create_text_field<loan_row>({
      label: 'Préstamo',
      getValue: (row) => `#${String(row.id).padStart(4, '0')}`,
    }),
    create_text_field<loan_row>({
      label: 'Cliente',
      getValue: (row) => `${row.customer_name} · ${row.customer_ci}`,
    }),
    create_text_field<loan_row>({
      label: 'Capital',
      getValue: (row) => this.currency_pipe.transform(row.amount),
    }),
    create_text_field<loan_row>({
      label: 'Saldo',
      getValue: (row) => this.currency_pipe.transform(row.balance),
    }),
    create_table_field<loan_row, LoanStatusBadge>({
      label: 'Estado',
      component: LoanStatusBadge,
      getInputs: (row) => ({
        status: row.status,
        overdue: row.is_overdue,
      }),
    }),
    create_text_field<loan_row>({
      label: 'Inicio',
      getValue: (row) => this.date_pipe.transform(row.start_date),
    }),
    create_text_field<loan_row>({
      label: 'Vence',
      getValue: (row) => this.date_pipe.transform(row.due_date),
    }),
    create_text_field<loan_row>({
      label: 'Atraso',
      getValue: (row) => `${row.days_overdue} días`,
    }),
    create_table_field<loan_row, LoanRowActions>({
      label: 'Acciones',
      component: LoanRowActions,
      getInputs: (row) => ({
        loan: row,
        on_view: (loan: loan_row) => this.view(loan),
      }),
    }),
  ];

  protected readonly table_content = computed<PaginationResponse<loan_row>>(() => {
    const data = this.loans();
    const offset = (this.page() - 1) * this.limit;

    return {
      data,
      count: this.count(),
      limit: this.limit,
      offset,
      is_last_page: offset + data.length >= this.count(),
    };
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroy_ref)).subscribe((params) => {
      const status = params.get('status') ?? '';

      this.filters_model.set({
        q: params.get('q') ?? '',
        status: status_options.some((option) => option.value === status)
          ? (status as loan_status | 'overdue' | '')
          : '',
        customer_id: params.get('customer_id') ?? '',
        from: params.get('from') ?? '',
        to: params.get('to') ?? '',
      });
      this.page.set(Math.max(1, Number(params.get('page') ?? 1)));
      void this.load();
    });

    void this.load_customers();
  }

  async ngOnInit(): Promise<void> {
    if (this.loans().length === 0) await this.load();
  }

  private async load_customers(): Promise<void> {
    const response = await this.customers_service.list({ limit: 50 });
    this.customer_options.set(
      response.data.map((customer) => ({
        value: String(customer.id),
        label: `${customer.first_name} ${customer.last_name} · ${customer.ci}`,
      })),
    );
  }

  private async load(): Promise<void> {
    this.is_loading.set(true);

    try {
      const value = this.filters_model();
      const response = await this.service.list({
        q: value.q,
        status: value.status,
        customer_id: value.customer_id ? Number(value.customer_id) : undefined,
        from: value.from || undefined,
        to: value.to || undefined,
        page: this.page(),
        limit: this.limit,
      });

      this.loans.set(response.data);
      this.count.set(response.count);
    } finally {
      this.is_loading.set(false);
    }
  }

  protected async submit_filters(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    await submit(this.filters_form, async () => {
      const value = this.filters_model();

      await this.router.navigate([], {
        queryParams: {
          q: value.q || null,
          status: value.status || null,
          customer_id: value.customer_id || null,
          from: value.from || null,
          to: value.to || null,
          page: 1,
        },
        queryParamsHandling: 'merge',
      });
    });
  }

  protected async clear_filters(): Promise<void> {
    this.filters_model.set({
      q: '',
      status: '',
      customer_id: '',
      from: '',
      to: '',
    });

    await this.router.navigate([], {
      queryParams: {
        q: null,
        status: null,
        customer_id: null,
        from: null,
        to: null,
        page: 1,
      },
      queryParamsHandling: 'merge',
    });
  }

  protected async on_page(page: number): Promise<void> {
    await this.router.navigate([], {
      queryParams: { page },
      queryParamsHandling: 'merge',
    });
  }

  protected view(loan: loan_row): void {
    void this.router.navigate(['/loans', loan.id]);
  }

  protected go_new(): void {
    void this.router.navigate(['/loans/new']);
  }
}
