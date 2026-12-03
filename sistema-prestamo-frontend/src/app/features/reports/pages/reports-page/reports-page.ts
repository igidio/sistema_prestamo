import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiSelect } from '../../../../shared/ui/ui-select/ui-select';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import { create_text_field, type TableField } from '../../../../shared/ui/ui-table/ui-table-helper';
import {
  ReportsService,
  type collection_report_row,
  type custody_report_row,
  type overdue_report_row,
  type report_row,
  type report_status,
  type report_view,
} from '../../services/reports.service';

const views: { value: report_view; label: string }[] = [
  { value: 'overdue-portfolio', label: 'Cartera en mora' },
  { value: 'collections-by-range', label: 'Cobros por rango' },
  { value: 'collateral-custody', label: 'Garantías en custodia' },
];

const status_options = [
  { value: '', label: 'Custodia y remate' },
  { value: 'in_custody', label: 'En custodia' },
  { value: 'in_auction', label: 'En remate' },
];

@Component({
  selector: 'reports-page',
  imports: [
    CurrencyBsPipe,
    DateDdMmYyyyPipe,
    UiAlert,
    UiButton,
    UiCard,
    UiField,
    UiInput,
    UiSelect,
    UiTable,
  ],
  templateUrl: './reports-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ReportsPage implements OnInit {
  private service = inject(ReportsService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private date_pipe = new DateDdMmYyyyPipe();
  private currency_pipe = new CurrencyBsPipe();

  protected readonly views = views;
  protected readonly status_options = status_options;
  protected readonly view = signal<report_view>('overdue-portfolio');
  protected readonly rows = signal<report_row[]>([]);
  protected readonly is_loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly filters_model = signal<{
    from: string;
    to: string;
    status: report_status;
  }>({ from: '', to: '', status: '' });
  protected readonly filters_form = form(this.filters_model, () => undefined);

  protected readonly fields = computed<TableField<report_row>[]>(() => {
    if (this.view() === 'collections-by-range') {
      return [
        create_text_field<report_row>({
          label: 'Recibo',
          getValue: (row) => (row as collection_report_row).code,
        }),
        create_text_field<report_row>({
          label: 'Cliente',
          getValue: (row) =>
            `${(row as collection_report_row).customer_name} · ${(row as collection_report_row).customer_ci}`,
        }),
        create_text_field<report_row>({
          label: 'Monto',
          getValue: (row) => this.currency_pipe.transform((row as collection_report_row).amount),
        }),
        create_text_field<report_row>({
          label: 'Método',
          getValue: (row) => (row as collection_report_row).method,
        }),
        create_text_field<report_row>({
          label: 'Fecha',
          getValue: (row) => this.date_pipe.transform((row as collection_report_row).paid_at),
        }),
      ];
    }

    if (this.view() === 'collateral-custody') {
      return [
        create_text_field<report_row>({
          label: 'Bien',
          getValue: (row) => (row as custody_report_row).description,
        }),
        create_text_field<report_row>({
          label: 'Cliente',
          getValue: (row) =>
            `${(row as custody_report_row).customer_name} · ${(row as custody_report_row).customer_ci}`,
        }),
        create_text_field<report_row>({
          label: 'Tipo',
          getValue: (row) => (row as custody_report_row).guarantee_type_name,
        }),
        create_text_field<report_row>({
          label: 'Avalúo',
          getValue: (row) =>
            this.currency_pipe.transform((row as custody_report_row).appraised_value),
        }),
        create_text_field<report_row>({
          label: 'Ubicación',
          getValue: (row) => (row as custody_report_row).location,
        }),
        create_text_field<report_row>({
          label: 'Estado',
          getValue: (row) => (row as custody_report_row).custody_status,
        }),
      ];
    }

    return [
      create_text_field<report_row>({
        label: 'Cliente',
        getValue: (row) =>
          `${(row as overdue_report_row).customer_name} · ${(row as overdue_report_row).customer_ci}`,
      }),
      create_text_field<report_row>({
        label: 'Préstamo',
        getValue: (row) => `#${String((row as overdue_report_row).loan_id).padStart(4, '0')}`,
      }),
      create_text_field<report_row>({
        label: 'Vence',
        getValue: (row) => this.date_pipe.transform((row as overdue_report_row).due_date),
      }),
      create_text_field<report_row>({
        label: 'Días',
        getValue: (row) => (row as overdue_report_row).days_overdue,
      }),
      create_text_field<report_row>({
        label: 'Saldo',
        getValue: (row) => this.currency_pipe.transform((row as overdue_report_row).balance),
      }),
      create_text_field<report_row>({
        label: 'Mora',
        getValue: (row) => this.currency_pipe.transform((row as overdue_report_row).late_fee_due),
      }),
    ];
  });

  protected readonly content = computed<PaginationResponse<report_row>>(() => {
    const data = this.rows();

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });

  async ngOnInit(): Promise<void> {
    const params = this.route.snapshot.queryParamMap;
    const view = params.get('view') ?? 'overdue-portfolio';
    const status = params.get('status') ?? '';

    this.view.set(
      views.some((option) => option.value === view) ? (view as report_view) : 'overdue-portfolio',
    );
    this.filters_model.set({
      from: params.get('from') ?? '',
      to: params.get('to') ?? '',
      status: status === 'in_custody' || status === 'in_auction' ? status : '',
    });

    await this.load();
  }

  protected async select_view(view: report_view): Promise<void> {
    this.view.set(view);
    await this.load();
    await this.sync_url();
  }

  protected async apply_filters(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    await this.load();
    await this.sync_url();
  }

  protected async clear_filters(): Promise<void> {
    this.filters_model.set({ from: '', to: '', status: '' });
    await this.load();
    await this.sync_url();
  }

  protected async download(): Promise<void> {
    const value = this.filters_model();
    const { blob, filename } = await this.service.download(this.view(), {
      from: value.from || undefined,
      to: value.to || undefined,
      status: value.status || undefined,
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  private async load(): Promise<void> {
    const value = this.filters_model();
    const query = {
      from: value.from || undefined,
      to: value.to || undefined,
      status: value.status || undefined,
    };

    this.is_loading.set(true);
    this.error.set(null);

    try {
      if (this.view() === 'collections-by-range') {
        this.rows.set(await this.service.collections(query));
      } else if (this.view() === 'collateral-custody') {
        this.rows.set(await this.service.custody(query));
      } else {
        this.rows.set(await this.service.overdue(query));
      }
    } catch {
      this.rows.set([]);
      this.error.set('No se pudo cargar el reporte.');
    } finally {
      this.is_loading.set(false);
    }
  }

  private async sync_url(): Promise<void> {
    const value = this.filters_model();

    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        view: this.view(),
        from: value.from || null,
        to: value.to || null,
        status: value.status || null,
      },
      replaceUrl: true,
    });
  }
}
