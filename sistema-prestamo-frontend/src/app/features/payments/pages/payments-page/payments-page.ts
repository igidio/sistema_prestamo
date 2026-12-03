import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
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
import { PaymentRowActions } from '../../components/payment-row-actions';
import {
  PaymentsService,
  type payment_kind,
  type payment_method,
  type payment_row,
} from '../../services/payments.service';

const method_options = [
  { value: '', label: 'Todos' },
  { value: 'cash', label: 'Efectivo' },
  { value: 'qr', label: 'QR' },
  { value: 'transfer', label: 'Transferencia' },
];

const kind_options = [
  { value: '', label: 'Todos' },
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
    CurrencyBsPipe,
    DateDdMmYyyyPipe,
    UiButton,
    UiCard,
    UiField,
    UiInput,
    UiPagination,
    UiSelect,
    UiTable,
    PaymentRowActions,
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

  protected readonly limit = 10;
  protected readonly method_options = method_options;
  protected readonly kind_options = kind_options;
  protected readonly payments = signal<payment_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly is_loading = signal(false);

  protected readonly filters_model = signal<{
    q: string;
    method: payment_method | '';
    kind: payment_kind | '';
    from: string;
    to: string;
  }>({ q: '', method: '', kind: '', from: '', to: '' });
  protected readonly filters_form = form(this.filters_model, () => undefined);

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
      const method = params.get('method') ?? '';
      const kind = params.get('kind') ?? '';

      this.filters_model.set({
        q: params.get('q') ?? '',
        method: method_options.some((option) => option.value === method)
          ? (method as payment_method | '')
          : '',
        kind: kind_options.some((option) => option.value === kind)
          ? (kind as payment_kind | '')
          : '',
        from: params.get('from') ?? '',
        to: params.get('to') ?? '',
      });
      this.page.set(Math.max(1, Number(params.get('page') ?? 1)));
      void this.load();
    });
  }

  private async load(): Promise<void> {
    this.is_loading.set(true);

    try {
      const value = this.filters_model();
      const response = await this.service.list({
        q: value.q,
        method: value.method,
        kind: value.kind,
        from: value.from || undefined,
        to: value.to || undefined,
        page: this.page(),
        limit: this.limit,
      });

      this.payments.set(response.data);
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
          method: value.method || null,
          kind: value.kind || null,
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
      method: '',
      kind: '',
      from: '',
      to: '',
    });

    await this.router.navigate([], {
      queryParams: {
        q: null,
        method: null,
        kind: null,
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

  protected view(payment: payment_row): void {
    void this.router.navigate(['/payments', payment.id]);
  }
}
