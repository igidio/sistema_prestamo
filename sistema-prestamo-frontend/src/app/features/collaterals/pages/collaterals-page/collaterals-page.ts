import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DrawerService } from '../../../../shared/services/drawer.service';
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
  { value: '', label: 'Todos' },
  { value: 'in_custody', label: 'En custodia' },
  { value: 'returned', label: 'Devueltas' },
  { value: 'in_auction', label: 'En remate' },
  { value: 'auctioned', label: 'Rematadas' },
];

@Component({
  selector: 'collaterals-page',
  imports: [
    CurrencyBsPipe,
    UiButton,
    UiCard,
    UiField,
    UiInput,
    UiPagination,
    UiSelect,
    UiTable,
    CollateralDetail,
    CollateralRowActions,
    CollateralStatusBadge,
  ],
  templateUrl: './collaterals-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CollateralsPage implements OnInit {
  private service = inject(CollateralsService);
  private types_service = inject(GuaranteeTypesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private drawer = inject(DrawerService);

  protected readonly limit = 10;
  protected readonly status_options = status_options;
  protected readonly rows = signal<collateral_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly is_loading = signal(false);
  protected readonly selected_id = signal(0);
  protected readonly types = signal<guarantee_type[]>([]);
  protected readonly type_options = computed(() => [
    { value: '', label: 'Todos' },
    ...this.types().map((type) => ({ value: String(type.id), label: type.name })),
  ]);

  protected readonly filters_model = signal<{
    q: string;
    custody_status: custody_status | '';
    guarantee_type_id: string;
  }>({ q: '', custody_status: '', guarantee_type_id: '' });
  protected readonly filters_form = form(this.filters_model, () => undefined);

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
    limit: this.limit,
    offset: (this.page() - 1) * this.limit,
    is_last_page: this.page() * this.limit >= this.count(),
  }));

  protected readonly detail_drawer = viewChild.required('detail_drawer', {
    read: TemplateRef,
  });

  async ngOnInit(): Promise<void> {
    const params = this.route.snapshot.queryParamMap;
    const status = params.get('custody_status') ?? '';
    const type = params.get('guarantee_type_id') ?? '';
    const page = Number(params.get('page') ?? 1);

    this.filters_model.set({
      q: params.get('q') ?? '',
      custody_status: status_options.some((option) => option.value === status)
        ? (status as custody_status | '')
        : '',
      guarantee_type_id: type,
    });
    this.page.set(page > 0 ? page : 1);

    try {
      this.types.set(await this.types_service.list('true'));
    } catch {
      this.types.set([]);
    }

    await this.load();
  }

  protected apply_filters = async (event?: SubmitEvent): Promise<void> => {
    event?.preventDefault();
    this.page.set(1);
    await this.load();
    await this.sync_url();
  };

  protected async select_page(page: number): Promise<void> {
    this.page.set(page);
    await this.load();
    await this.sync_url();
  }

  protected open_detail(row: collateral_row): void {
    this.selected_id.set(row.id);
    this.drawer.open_with_content({
      template: this.detail_drawer(),
      side: 'end',
    });
  }

  protected async reload(): Promise<void> {
    await this.load();
  }

  protected async clear_filters(): Promise<void> {
    this.filters_model.set({ q: '', custody_status: '', guarantee_type_id: '' });
    this.page.set(1);
    await this.load();
    await this.sync_url();
  }

  private async load(): Promise<void> {
    const value = this.filters_model();

    this.is_loading.set(true);

    try {
      const response: collateral_list_response = await this.service.list({
        q: value.q || undefined,
        custody_status: value.custody_status || undefined,
        guarantee_type_id: value.guarantee_type_id ? Number(value.guarantee_type_id) : undefined,
        page: this.page(),
        limit: this.limit,
      });

      this.rows.set(response.data);
      this.count.set(response.count);
    } finally {
      this.is_loading.set(false);
    }
  }

  private async sync_url(): Promise<void> {
    const value = this.filters_model();

    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: value.q || null,
        custody_status: value.custody_status || null,
        guarantee_type_id: value.guarantee_type_id || null,
        page: this.page() > 1 ? this.page() : null,
      },
      replaceUrl: true,
    });
  }
}
