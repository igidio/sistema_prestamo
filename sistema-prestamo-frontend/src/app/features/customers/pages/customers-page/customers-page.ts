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
import { form, required, submit } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import type { ApiError } from '../../../../core/interfaces/session.interface';
import { SessionService } from '../../../../core/services/session.service';
import { ModalService } from '../../../../shared/services/modal.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import type { UiBreadcrumbsItem } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs-properties';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiSelect } from '../../../../shared/ui/ui-select/ui-select';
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
import { CustomerRatingBadge } from '../../components/customer-rating-badge';
import { CustomerRowActions } from '../../components/customer-row-actions';
import { active_options, ci_ext_options, rating_options } from '../../customers.constants';
import {
  CustomersService,
  type credit_rating,
  type customer_row,
} from '../../services/customers.service';

const empty_customer = {
  ci: '',
  ci_ext: 'LP',
  first_name: '',
  last_name: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
};

const api_message = (error: unknown, fallback: string) => {
  const api_error = (error as { error?: ApiError }).error;

  return api_error?.message ?? fallback;
};

@Component({
  selector: 'customers-page',
  imports: [
    UiAlert,
    UiBreadcrumbs,
    UiButton,
    UiCard,
    UiField,
    UiInput,
    UiSelect,
    UiTable,
    UiTableFilters,
    UiTableLimits,
    UiTablePagination,
    UiTableSearch,
  ],
  templateUrl: './customers-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CustomersPage {
  private service = inject(CustomersService);
  private session = inject(SessionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private modal = inject(ModalService);
  private toast = inject(ToastService);
  private destroy_ref = inject(DestroyRef);

  protected readonly crumbs: UiBreadcrumbsItem[] = [
    { label: 'Inicio', route: '/dashboard', icon: 'dashboard' },
    { label: 'Clientes', route: '' },
  ];
  protected readonly limits = [10, 20, 50];
  protected readonly rating_options = rating_options;
  protected readonly active_options = active_options;
  protected readonly ci_ext_options = ci_ext_options;

  protected readonly customers = signal<customer_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly limit = signal(10);
  protected readonly search = signal('');
  private search_subject = new Subject<string>();
  protected readonly is_loading = signal(false);
  protected readonly form_error = signal<string | null>(null);
  protected readonly editing = signal<customer_row | null>(null);
  protected readonly removing = signal<customer_row | null>(null);

  protected readonly can_edit = computed(() => this.session.has_role(['admin', 'advisor']));
  protected readonly can_admin = computed(() => this.session.has_role(['admin']));

  protected readonly filters_model = signal<{
    rating: credit_rating | '';
    active: 'true' | 'false' | '';
  }>({ rating: '', active: '' });

  protected readonly filter_defs: FilterBy[] = [
    {
      name: 'rating',
      label: 'Calificación',
      show_value_on_badge: true,
      options: rating_options.filter((option) => option.value !== ''),
    },
    {
      name: 'active',
      label: 'Estado',
      show_value_on_badge: true,
      options: active_options.filter((option) => option.value !== ''),
    },
  ];

  protected readonly active_filters = computed<Record<string, unknown>>(() => {
    const value = this.filters_model();

    return {
      ...(value.rating ? { rating: value.rating } : {}),
      ...(value.active ? { active: value.active } : {}),
    };
  });

  protected readonly customer_model = signal({ ...empty_customer });
  protected readonly customer_form = form(this.customer_model, (path) => {
    required(path.ci, { message: 'Ingresa el carnet.' });
    required(path.first_name, { message: 'Ingresa los nombres.' });
    required(path.last_name, { message: 'Ingresa los apellidos.' });
    required(path.phone, { message: 'Ingresa el teléfono.' });
  });

  protected readonly customer_modal = viewChild.required('customer_modal', {
    read: TemplateRef,
  });
  protected readonly confirm_modal = viewChild.required('confirm_modal', {
    read: TemplateRef,
  });

  protected readonly fields: TableField<customer_row>[] = [
    create_text_field<customer_row>({
      label: 'Cliente',
      getValue: (row) => `${row.first_name} ${row.last_name}`,
    }),
    create_text_field<customer_row>({
      label: 'CI',
      getValue: (row) => `${row.ci}-${row.ci_ext}`,
    }),
    create_text_field<customer_row>({
      label: 'Teléfono',
      getValue: (row) => row.phone,
    }),
    create_table_field<customer_row, CustomerRatingBadge>({
      label: 'Calificación',
      component: CustomerRatingBadge,
      getInputs: (row) => ({ rating: row.credit_rating }),
    }),
    create_text_field<customer_row>({
      label: 'Préstamos',
      getValue: (row) => `${row.loan_count} · ${row.has_overdue_loan ? 'vencido' : 'al día'}`,
    }),
    create_table_field<customer_row, CustomerRowActions>({
      label: 'Acciones',
      component: CustomerRowActions,
      getInputs: (row) => ({
        customer: row,
        can_edit: this.can_edit(),
        can_admin: this.can_admin(),
        on_view: (customer: customer_row) => this.view(customer),
        on_edit: (customer: customer_row) => this.open_edit(customer),
        on_toggle: (customer: customer_row) => this.toggle(customer),
        on_remove: (customer: customer_row) => this.ask_remove(customer),
      }),
    }),
  ];

  protected readonly table_content = computed<PaginationResponse<customer_row>>(() => {
    const data = this.customers();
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
      const rating = params.get('rating') ?? '';
      const active = params.get('active') ?? '';
      const limit = Number(params.get('limit') ?? 10);

      this.filters_model.set({
        rating: rating_options.some((option) => option.value === rating)
          ? (rating as credit_rating | '')
          : '',
        active: active === 'true' || active === 'false' ? (active as 'true' | 'false') : '',
      });
      this.search.set(params.get('q') ?? '');
      this.limit.set(this.limits.includes(limit) ? limit : 10);
      this.page.set(Math.max(1, Number(params.get('page') ?? 1)));
      void this.load();
    });
  }

  private async load(): Promise<void> {
    this.is_loading.set(true);

    try {
      const response = await this.service.list({
        q: this.search(),
        rating: this.filters_model().rating,
        active: this.filters_model().active,
        page: this.page(),
        limit: this.limit(),
      });

      this.customers.set(response.data);
      this.count.set(response.count);
    } finally {
      this.is_loading.set(false);
    }
  }

  protected on_search(value: string): void {
    this.search.set(value);
    this.search_subject.next(value);
  }

  protected on_filter_change(active: Record<string, unknown>): void {
    void this.navigate({
      rating: (active['rating'] as string) || null,
      active: (active['active'] as string) || null,
      page: null,
    });
  }

  protected on_limit(limit: number): void {
    void this.navigate({ limit: limit === 10 ? null : limit, page: null });
  }

  protected on_page(page: number): void {
    void this.navigate({ page: page > 1 ? page : null });
  }

  protected readonly reload = (): void => {
    void this.load();
  };

  protected readonly clear_filters = (): void => {
    void this.navigate({ q: null, rating: null, active: null, page: null });
  };

  private async navigate(params: Record<string, unknown>): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected view(customer: customer_row): void {
    void this.router.navigate(['/customers', customer.id]);
  }

  protected open_create = async (): Promise<void> => {
    this.editing.set(null);
    this.customer_model.set({ ...empty_customer });
    this.form_error.set(null);

    await this.modal.open_with_content({
      template: this.customer_modal(),
      size: 'lg',
      closable: true,
    });
  };

  protected open_edit = async (customer: customer_row): Promise<void> => {
    this.editing.set(customer);
    this.customer_model.set({
      ci: customer.ci,
      ci_ext: customer.ci_ext,
      first_name: customer.first_name,
      last_name: customer.last_name,
      phone: customer.phone,
      email: customer.email ?? '',
      address: customer.address ?? '',
      notes: customer.notes ?? '',
    });
    this.form_error.set(null);

    await this.modal.open_with_content({
      template: this.customer_modal(),
      size: 'lg',
      closable: true,
    });
  };

  protected submit_customer = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    if (this.is_loading()) return;

    this.form_error.set(null);

    await submit(this.customer_form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.customer_model();
        const payload = {
          ci: value.ci,
          ci_ext: value.ci_ext,
          first_name: value.first_name,
          last_name: value.last_name,
          phone: value.phone,
          email: value.email || undefined,
          address: value.address || undefined,
          notes: value.notes || undefined,
        };
        const editing = this.editing();

        if (editing) {
          await this.service.update(editing.id, payload);
        } else {
          await this.service.create(payload);
        }

        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Cliente guardado.', type: 'success' });
      } catch (error) {
        this.form_error.set(api_message(error, 'No se pudo guardar el cliente.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected toggle = async (customer: customer_row): Promise<void> => {
    try {
      await this.service.toggle(customer.id);
      await this.load();
      this.toast.show({ message: 'Estado actualizado.', type: 'success' });
    } catch {
      return;
    }
  };

  protected ask_remove = async (customer: customer_row): Promise<void> => {
    this.removing.set(customer);

    await this.modal.open_with_content({
      template: this.confirm_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected confirm_remove = async (): Promise<void> => {
    const customer = this.removing();

    if (!customer) return;

    try {
      await this.service.remove(customer.id);
      this.modal.close();
      await this.load();
      this.toast.show({ message: 'Cliente dado de baja.', type: 'success' });
    } catch {
      return;
    }
  };

  protected close_modal(): void {
    this.modal.close();
  }
}
