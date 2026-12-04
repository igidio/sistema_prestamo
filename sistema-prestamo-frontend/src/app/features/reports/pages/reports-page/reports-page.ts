import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { DestroyRef } from '@angular/core';
import { DateRange } from '../../../../shared/components/date-range/date-range';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import type { UiBreadcrumbsItem } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs-properties';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import {
  UiTableFilters,
  type FilterBy,
} from '../../../../shared/ui/ui-table/modules/ui-table-filters';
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
  { value: 'in_custody', label: 'En custodia' },
  { value: 'in_auction', label: 'En remate' },
];

@Component({
  selector: 'reports-page',
  imports: [DateRange, UiAlert, UiBreadcrumbs, UiButton, UiCard, UiTable, UiTableFilters],
  templateUrl: './reports-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ReportsPage {
  private service = inject(ReportsService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroy_ref = inject(DestroyRef);
  private date_pipe = new DateDdMmYyyyPipe();
  private currency_pipe = new CurrencyBsPipe();

  protected readonly crumbs: UiBreadcrumbsItem[] = [
    { label: 'Inicio', route: '/dashboard', icon: 'dashboard' },
    { label: 'Reportes', route: '' },
  ];
  protected readonly views = views;
  protected readonly view = signal<report_view>('overdue-portfolio');
  protected readonly rows = signal<report_row[]>([]);
  protected readonly is_loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly from = signal('');
  protected readonly to = signal('');

  protected readonly filters_model = signal<{
    status: report_status;
  }>({ status: '' });

  protected readonly filter_defs = computed<FilterBy[]>(() =>
    this.view() === 'collateral-custody'
      ? [{ name: 'status', label: 'Estado', show_value_on_badge: true, options: status_options }]
      : [],
  );

  protected readonly active_filters = computed<Record<string, unknown>>(() => {
    const value = this.filters_model();

    return value.status ? { status: value.status } : {};
  });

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

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroy_ref)).subscribe((params) => {
      const view = params.get('view') ?? 'overdue-portfolio';
      const status = params.get('status') ?? '';

      this.view.set(
        views.some((option) => option.value === view) ? (view as report_view) : 'overdue-portfolio',
      );
      this.from.set(params.get('from') ?? '');
      this.to.set(params.get('to') ?? '');
      this.filters_model.set({
        status: status === 'in_custody' || status === 'in_auction' ? status : '',
      });
      void this.load();
    });
  }

  protected select_view(view: report_view): void {
    void this.navigate({ view, status: null });
  }

  protected on_filter_change(active: Record<string, unknown>): void {
    void this.navigate({ status: (active['status'] as string) || null });
  }

  protected on_from(value: string | number | null): void {
    this.from.set(String(value ?? ''));
    void this.navigate({ from: value || null });
  }

  protected on_to(value: string | number | null): void {
    this.to.set(String(value ?? ''));
    void this.navigate({ to: value || null });
  }

  protected readonly reload = (): void => {
    void this.load();
  };

  protected readonly clear_filters = (): void => {
    void this.navigate({ from: null, to: null, status: null });
  };

  protected async download(): Promise<void> {
    const query = {
      from: this.from() || undefined,
      to: this.to() || undefined,
      status: this.filters_model().status || undefined,
    };
    const { blob, filename } = await this.service.download(this.view(), query);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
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
    const query = {
      from: this.from() || undefined,
      to: this.to() || undefined,
      status: this.filters_model().status || undefined,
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
}
