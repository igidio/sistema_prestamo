import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { DateRange } from '../../../../shared/components/date-range/date-range';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import type { UiBreadcrumbsItem } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs-properties';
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
import { PaymentRowActions } from '../../components/payment-row-actions';
import {
  PaymentsService,
  type payment_kind,
  type payment_method,
  type payment_row,
} from '../../services/payments.service';

const method_options = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'qr', label: 'QR' },
  { value: 'transfer', label: 'Transferencia' },
];

const kind_options = [
  { value: 'payment', label: 'Cobro' },
  { value: 'renewal', label: 'Renovación' },
  { value: 'full_settlement', label: 'Cancelación total' },
  { value: 'waiver', label: 'Condonación' },
];

const kind_labels: Record<payment_kind, string> = {
  payment: 'Cobro',
  renewal: 'Renovación',
  full_settlement: 'Cancelación total',
  waiver: 'Condonación',
};

const method_labels: Record<payment_method, string> = {
  cash: 'Efectivo',
  qr: 'QR',
  transfer: 'Transferencia',
};

@Component({
  selector: 'payments-page',
  imports: [
    DateRange,
    UiBreadcrumbs,
    UiCard,
    UiTable,
    UiTableFilters,
    UiTableLimits,
    UiTablePagination,
    UiTableSearch,
  ],
  templateUrl: './payments-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PaymentsPage {
  private service = inject(PaymentsService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroy_ref = inject(DestroyRef);
  private currency_pipe = new CurrencyBsPipe();
  private date_pipe = new DateDdMmYyyyPipe();
  private search_subject = new Subject<string>();

  protected readonly crumbs: UiBreadcrumbsItem[] = [
    { label: 'Inicio', route: '/dashboard', icon: 'dashboard' },
    { label: 'Pagos', route: '' },
  ];
  protected readonly limits = [10, 20, 50];
  protected readonly payments = signal<payment_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly limit = signal(10);
  protected readonly search = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly is_loading = signal(false);

  protected readonly filters_model = signal<{
    method: payment_method | '';
    kind: payment_kind | '';
  }>({ method: '', kind: '' });

  protected readonly filter_defs: FilterBy[] = [
    { name: 'method', label: 'Método', show_value_on_badge: true, options: method_options },
    { name: 'kind', label: 'Tipo', show_value_on_badge: true, options: kind_options },
  ];

  protected readonly active_filters = computed<Record<string, unknown>>(() => {
    const value = this.filters_model();

    return {
      ...(value.method ? { method: value.method } : {}),
      ...(value.kind ? { kind: value.kind } : {}),
    };
  });

  protected readonly fields: TableField<payment_row>[] = [
    create_text_field<payment_row>({
      label: 'Recibo',
      getValue: (row) => `REC-${String(row.id).padStart(6, '0')}`,
    }),
    create_text_field<payment_row>({
      label: 'Cliente',
      getValue: (row) => `${row.customer_name} · ${row.customer_ci}`,
    }),
    create_text_field<payment_row>({
      label: 'Préstamo',
      getValue: (row) => `#${String(row.loan_id).padStart(4, '0')}`,
    }),
    create_text_field<payment_row>({
      label: 'Monto',
      getValue: (row) => this.currency_pipe.transform(row.amount),
    }),
    create_text_field<payment_row>({
      label: 'Método',
      getValue: (row) => method_labels[row.method],
    }),
    create_text_field<payment_row>({
      label: 'Tipo',
      getValue: (row) => kind_labels[row.kind],
    }),
    create_text_field<payment_row>({
      label: 'Fecha',
      getValue: (row) => this.date_pipe.transform(row.paid_at),
    }),
    create_table_field<payment_row, PaymentRowActions>({
      label: 'Acciones',
      component: PaymentRowActions,
      getInputs: (row) => ({
        payment: row,
        on_view: (payment: payment_row) => this.view(payment),
      }),
    }),
  ];

  protected readonly table_content = computed<PaginationResponse<payment_row>>(() => {
    const data = this.payments();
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
      const method = params.get('method') ?? '';
      const kind = params.get('kind') ?? '';
      const limit = Number(params.get('limit') ?? 10);

      this.filters_model.set({
        method: method_options.some((option) => option.value === method)
          ? (method as payment_method)
          : '',
        kind: kind_options.some((option) => option.value === kind) ? (kind as payment_kind) : '',
      });
      this.search.set(params.get('q') ?? '');
      this.from.set(params.get('from') ?? '');
      this.to.set(params.get('to') ?? '');
      this.limit.set(this.limits.includes(limit) ? limit : 10);
      this.page.set(Math.max(1, Number(params.get('page') ?? 1)));
      void this.load();
    });
  }

  protected on_search(value: string): void {
    this.search.set(value);
    this.search_subject.next(value);
  }

  protected on_filter_change(active: Record<string, unknown>): void {
    void this.navigate({
      method: (active['method'] as string) || null,
      kind: (active['kind'] as string) || null,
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
      method: null,
      kind: null,
      from: null,
      to: null,
      page: null,
    });
  };

  protected view(payment: payment_row): void {
    void this.router.navigate(['/payments', payment.id]);
  }

  private async navigate(params: Record<string, unknown>): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private async load(): Promise<void> {
    this.is_loading.set(true);

    try {
      const value = this.filters_model();
      const response = await this.service.list({
        q: this.search(),
        method: value.method,
        kind: value.kind,
        from: this.from() || undefined,
        to: this.to() || undefined,
        page: this.page(),
        limit: this.limit(),
      });

      this.payments.set(response.data);
      this.count.set(response.count);
    } finally {
      this.is_loading.set(false);
    }
  }
}
