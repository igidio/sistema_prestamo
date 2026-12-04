import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { SessionService } from '../../../../core/services/session.service';
import { DateRange } from '../../../../shared/components/date-range/date-range';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import type { UiBreadcrumbsItem } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs-properties';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import {
  UiTableFilters,
  type FilterBy,
} from '../../../../shared/ui/ui-table/modules/ui-table-filters';
import { UiTableLimits } from '../../../../shared/ui/ui-table/modules/ui-table-limits';
import { UiTablePagination } from '../../../../shared/ui/ui-table/modules/ui-table-pagination';
import { UiTableSearch } from '../../../../shared/ui/ui-table/modules/ui-table-search';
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
  { value: 'active', label: 'Vigentes' },
  { value: 'paid', label: 'Pagados' },
  { value: 'overdue', label: 'Vencidos' },
  { value: 'guarantee_executed', label: 'Garantía ejecutada' },
];

@Component({
  selector: 'loans-page',
  imports: [
    DateRange,
    UiBreadcrumbs,
    UiButton,
    UiCard,
    UiTable,
    UiTableFilters,
    UiTableLimits,
    UiTablePagination,
    UiTableSearch,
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
  private search_subject = new Subject<string>();

  protected readonly crumbs: UiBreadcrumbsItem[] = [
    { label: 'Inicio', route: '/dashboard', icon: 'dashboard' },
    { label: 'Préstamos', route: '' },
  ];
  protected readonly limits = [10, 20, 50];
  protected readonly customer_options = signal<{ value: string; label: string }[]>([]);
  protected readonly loans = signal<loan_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly limit = signal(10);
  protected readonly search = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly is_loading = signal(false);

  protected readonly can_create = computed(() => this.session.has_role(['admin', 'advisor']));

  protected readonly filters_model = signal<{
    status: loan_status | '';
    customer_id: string;
  }>({ status: '', customer_id: '' });

  protected readonly filter_defs = computed<FilterBy[]>(() => [
    { name: 'status', label: 'Estado', show_value_on_badge: true, options: status_options },
    {
      name: 'customer_id',
      label: 'Cliente',
      show_value_on_badge: true,
      options: this.customer_options(),
    },
  ]);

  protected readonly active_filters = computed<Record<string, unknown>>(() => {
    const value = this.filters_model();

    return {
      ...(value.status ? { status: value.status } : {}),
      ...(value.customer_id ? { customer_id: value.customer_id } : {}),
    };
  });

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
    const offset = (this.page() - 1) * this.limit();

    return {
      data,
      count: this.count(),
      limit: this.limit(),
      offset,
      is_last_page: offset + data.length >= this.count(),
    };
  });

  constructor() {
    this.search_subject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroy_ref))
      .subscribe((q) => void this.navigate({ q: q || null, page: null }));

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroy_ref)).subscribe((params) => {
      const status = params.get('status') ?? '';
      const limit = Number(params.get('limit') ?? 10);

      this.filters_model.set({
        status: status_options.some((option) => option.value === status)
          ? (status as loan_status)
          : '',
        customer_id: params.get('customer_id') ?? '',
      });
      this.search.set(params.get('q') ?? '');
      this.from.set(params.get('from') ?? '');
      this.to.set(params.get('to') ?? '');
      this.limit.set(this.limits.includes(limit) ? limit : 10);
      this.page.set(Math.max(1, Number(params.get('page') ?? 1)));
      void this.load();
    });

    void this.load_customers();
  }

  async ngOnInit(): Promise<void> {
    if (this.loans().length === 0) await this.load();
  }

  protected on_search(value: string): void {
    this.search.set(value);
    this.search_subject.next(value);
  }

  protected on_filter_change(active: Record<string, unknown>): void {
    void this.navigate({
      status: (active['status'] as string) || null,
      customer_id: (active['customer_id'] as string) || null,
      page: null,
    });
  }

  protected on_limit(limit: number): void {
    void this.navigate({ limit: limit === 10 ? null : limit, page: null });
  }

  protected on_from(value: string | number | null): void {
    this.from.set(String(value ?? ''));
    void this.navigate({ from: value || null, page: null });
  }

  protected on_to(value: string | number | null): void {
    this.to.set(String(value ?? ''));
    void this.navigate({ to: value || null, page: null });
  }

  protected on_page(page: number): void {
    void this.navigate({ page: page > 1 ? page : null });
  }

  protected readonly reload = (): void => {
    void this.load();
  };

  protected readonly clear_filters = (): void => {
    void this.navigate({
      q: null,
      status: null,
      customer_id: null,
      from: null,
      to: null,
      page: null,
    });
  };

  protected view(loan: loan_row): void {
    void this.router.navigate(['/loans', loan.id]);
  }

  protected go_new(): void {
    void this.router.navigate(['/loans/new']);
  }

  private async navigate(params: Record<string, unknown>): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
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
        q: this.search(),
        status: value.status,
        customer_id: value.customer_id ? Number(value.customer_id) : undefined,
        from: this.from() || undefined,
        to: this.to() || undefined,
        page: this.page(),
        limit: this.limit(),
      });

      this.loans.set(response.data);
      this.count.set(response.count);
    } finally {
      this.is_loading.set(false);
    }
  }
}
