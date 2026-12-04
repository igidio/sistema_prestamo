import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DrawerService } from '../../../../shared/services/drawer.service';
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
import {
  GuaranteeTypesService,
  type guarantee_type,
} from '../../../guarantee-types/services/guarantee-types.service';
import { CollateralDetail } from '../../components/collateral-detail/collateral-detail';
import { CollateralRowActions } from '../../components/collateral-row-actions';
import { CollateralStatusBadge } from '../../components/collateral-status-badge';
import {
  CollateralsService,
  type collateral_row,
  type collateral_list_response,
  type custody_status,
} from '../../services/collaterals.service';

const status_options = [
  { value: 'in_custody', label: 'En custodia' },
  { value: 'returned', label: 'Devueltas' },
  { value: 'in_auction', label: 'En remate' },
  { value: 'auctioned', label: 'Rematadas' },
];

@Component({
  selector: 'collaterals-page',
  imports: [
    UiBreadcrumbs,
    UiCard,
    UiTable,
    UiTableFilters,
    UiTableLimits,
    UiTablePagination,
    UiTableSearch,
    CollateralDetail,
  ],
  templateUrl: './collaterals-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CollateralsPage {
  private service = inject(CollateralsService);
  private types_service = inject(GuaranteeTypesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private drawer = inject(DrawerService);
  private destroy_ref = inject(DestroyRef);
  private search_subject = new Subject<string>();

  protected readonly crumbs: UiBreadcrumbsItem[] = [
    { label: 'Inicio', route: '/dashboard', icon: 'dashboard' },
    { label: 'Garantías', route: '' },
  ];
  protected readonly limits = [10, 20, 50];
  protected readonly rows = signal<collateral_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly limit = signal(10);
  protected readonly search = signal('');
  protected readonly is_loading = signal(false);
  protected readonly selected_id = signal(0);
  protected readonly types = signal<guarantee_type[]>([]);
  protected readonly type_options = computed(() =>
    this.types().map((type) => ({ value: String(type.id), label: type.name })),
  );

  protected readonly filters_model = signal<{
    custody_status: custody_status | '';
    guarantee_type_id: string;
  }>({ custody_status: '', guarantee_type_id: '' });

  protected readonly filter_defs = computed<FilterBy[]>(() => [
    { name: 'custody_status', label: 'Estado', show_value_on_badge: true, options: status_options },
    {
      name: 'guarantee_type_id',
      label: 'Tipo',
      show_value_on_badge: true,
      options: this.type_options(),
    },
  ]);

  protected readonly active_filters = computed<Record<string, unknown>>(() => {
    const value = this.filters_model();

    return {
      ...(value.custody_status ? { custody_status: value.custody_status } : {}),
      ...(value.guarantee_type_id ? { guarantee_type_id: value.guarantee_type_id } : {}),
    };
  });

  protected readonly fields: TableField<collateral_row>[] = [
    create_text_field<collateral_row>({
      label: 'Bien',
      getValue: (row) => row.description,
    }),
    create_text_field<collateral_row>({
      label: 'Cliente',
      getValue: (row) => `${row.customer_name} · ${row.customer_ci}`,
    }),
    create_text_field<collateral_row>({
      label: 'Préstamo',
      getValue: (row) => `#${String(row.loan_id).padStart(4, '0')}`,
    }),
    create_text_field<collateral_row>({
      label: 'Tipo',
      getValue: (row) => row.guarantee_type_name,
    }),
    create_text_field<collateral_row>({
      label: 'Avalúo',
      getValue: (row) => new CurrencyBsPipe().transform(row.appraised_value),
    }),
    create_table_field<collateral_row, CollateralStatusBadge>({
      label: 'Estado',
      component: CollateralStatusBadge,
      getInputs: (row) => ({ status: row.custody_status }),
    }),
    create_text_field<collateral_row>({
      label: 'Ubicación',
      getValue: (row) => row.location,
    }),
    create_text_field<collateral_row>({
      label: 'Atraso',
      getValue: (row) => (row.days_overdue > 0 ? `${row.days_overdue} días` : '—'),
    }),
    create_table_field<collateral_row, CollateralRowActions>({
      label: 'Acciones',
      component: CollateralRowActions,
      getInputs: (row) => ({
        collateral: row,
        on_view: (item: collateral_row) => this.open_detail(item),
      }),
    }),
  ];

  protected readonly content = computed<PaginationResponse<collateral_row>>(() => ({
    data: this.rows(),
    count: this.count(),
    limit: this.limit(),
    offset: (this.page() - 1) * this.limit(),
    is_last_page: this.page() * this.limit() >= this.count(),
  }));

  protected readonly detail_drawer = viewChild.required('detail_drawer', {
    read: TemplateRef,
  });

  constructor() {
    this.search_subject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroy_ref))
      .subscribe((q) => void this.navigate({ q: q || null, page: null }));

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroy_ref)).subscribe((params) => {
      const status = params.get('custody_status') ?? '';
      const type = params.get('guarantee_type_id') ?? '';
      const limit = Number(params.get('limit') ?? 10);

      this.filters_model.set({
        custody_status: status_options.some((option) => option.value === status)
          ? (status as custody_status)
          : '',
        guarantee_type_id: type,
      });
      this.search.set(params.get('q') ?? '');
      this.limit.set(this.limits.includes(limit) ? limit : 10);
      this.page.set(Math.max(1, Number(params.get('page') ?? 1)));
      void this.load();
    });

    void this.load_types();
  }

  protected on_search(value: string): void {
    this.search.set(value);
    this.search_subject.next(value);
  }

  protected on_filter_change(active: Record<string, unknown>): void {
    void this.navigate({
      custody_status: (active['custody_status'] as string) || null,
      guarantee_type_id: (active['guarantee_type_id'] as string) || null,
      page: null,
    });
  }

  protected on_limit(limit: number): void {
    void this.navigate({ limit: limit === 10 ? null : limit, page: null });
  }

  protected on_page(page: number): void {
    void this.navigate({ page: page > 1 ? page : null });
  }

  protected open_detail(row: collateral_row): void {
    this.selected_id.set(row.id);
    this.drawer.open_with_content({
      template: this.detail_drawer(),
      side: 'end',
    });
  }

  protected readonly reload = (): void => {
    void this.load();
  };

  protected readonly clear_filters = (): void => {
    void this.navigate({ q: null, custody_status: null, guarantee_type_id: null, page: null });
  };

  private async load_types(): Promise<void> {
    try {
      this.types.set(await this.types_service.list('true'));
    } catch {
      this.types.set([]);
    }
  }

  private async load(): Promise<void> {
    const value = this.filters_model();

    this.is_loading.set(true);

    try {
      const response: collateral_list_response = await this.service.list({
        q: this.search() || undefined,
        custody_status: value.custody_status || undefined,
        guarantee_type_id: value.guarantee_type_id ? Number(value.guarantee_type_id) : undefined,
        page: this.page(),
        limit: this.limit(),
      });

      this.rows.set(response.data);
      this.count.set(response.count);
    } finally {
      this.is_loading.set(false);
    }
  }

  private async navigate(params: Record<string, unknown>): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
