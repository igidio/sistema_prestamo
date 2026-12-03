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
import { form, required, submit } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import type { ApiError } from '../../../../core/interfaces/session.interface';
import { SessionService } from '../../../../core/services/session.service';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { ModalService } from '../../../../shared/services/modal.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiSelect } from '../../../../shared/ui/ui-select/ui-select';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import {
  create_table_field,
  create_text_field,
  type TableField,
} from '../../../../shared/ui/ui-table/ui-table-helper';
import { CustomerRatingBadge } from '../../components/customer-rating-badge';
import { ReferenceActions } from '../../components/reference-actions';
import { ci_ext_options } from '../../customers.constants';
import {
  CustomersService,
  type customer_collateral,
  type customer_history,
  type customer_loan,
  type customer_payment,
  type customer_reference,
  type customer_row,
} from '../../services/customers.service';

const tabs = [
  { label: 'Resumen', value: 'summary' },
  { label: 'Préstamos', value: 'loans' },
  { label: 'Pagos', value: 'payments' },
  { label: 'Garantías', value: 'collateral' },
];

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

const empty_reference = {
  ci: '',
  ci_ext: 'LP',
  first_name: '',
  last_name: '',
  phone: '',
  relationship: '',
  notes: '',
};

const api_message = (error: unknown, fallback: string) => {
  const api_error = (error as { error?: ApiError }).error;

  return api_error?.message ?? fallback;
};

@Component({
  selector: 'customer-detail-page',
  imports: [
    CurrencyBsPipe,
    DateDdMmYyyyPipe,
    UiAlert,
    UiButton,
    UiCard,
    UiField,
    UiIcon,
    UiInput,
    UiSelect,
    UiTable,
    CustomerRatingBadge,
    ReferenceActions,
  ],
  templateUrl: './customer-detail-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CustomerDetailPage implements OnInit {
  private service = inject(CustomersService);
  private session = inject(SessionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private modal = inject(ModalService);
  private toast = inject(ToastService);
  private date_pipe = new DateDdMmYyyyPipe();
  private currency_pipe = new CurrencyBsPipe();

  protected readonly tabs = tabs;
  protected readonly active_tab = signal('summary');

  protected readonly ci_ext_options = ci_ext_options;
  protected readonly customer = signal<customer_row | null>(null);
  protected readonly history = signal<customer_history | null>(null);
  protected readonly is_loading = signal(false);
  protected readonly customer_error = signal<string | null>(null);
  protected readonly reference_error = signal<string | null>(null);
  protected readonly editing_reference = signal<customer_reference | null>(null);
  protected readonly removing_customer = signal<customer_row | null>(null);

  protected readonly can_edit = computed(() => this.session.has_role(['admin', 'advisor']));
  protected readonly can_admin = computed(() => this.session.has_role(['admin']));

  protected readonly customer_model = signal({ ...empty_customer });
  protected readonly customer_form = form(this.customer_model, (path) => {
    required(path.ci, { message: 'Ingresa el carnet.' });
    required(path.first_name, { message: 'Ingresa los nombres.' });
    required(path.last_name, { message: 'Ingresa los apellidos.' });
    required(path.phone, { message: 'Ingresa el teléfono.' });
  });

  protected readonly reference_model = signal({ ...empty_reference });
  protected readonly reference_form = form(this.reference_model, (path) => {
    required(path.ci, { message: 'Ingresa el carnet.' });
    required(path.first_name, { message: 'Ingresa los nombres.' });
    required(path.last_name, { message: 'Ingresa los apellidos.' });
    required(path.phone, { message: 'Ingresa el teléfono.' });
  });

  protected readonly customer_modal = viewChild.required('customer_modal', {
    read: TemplateRef,
  });
  protected readonly reference_modal = viewChild.required('reference_modal', {
    read: TemplateRef,
  });
  protected readonly confirm_modal = viewChild.required('confirm_modal', {
    read: TemplateRef,
  });

  protected readonly reference_fields: TableField<customer_reference>[] = [
    create_text_field<customer_reference>({
      label: 'Referencia',
      getValue: (row) => `${row.first_name} ${row.last_name}`,
    }),
    create_text_field<customer_reference>({
      label: 'CI',
      getValue: (row) => `${row.ci}-${row.ci_ext}`,
    }),
    create_text_field<customer_reference>({
      label: 'Teléfono',
      getValue: (row) => row.phone,
    }),
    create_text_field<customer_reference>({
      label: 'Vínculo',
      getValue: (row) => row.relationship ?? '—',
    }),
    create_text_field<customer_reference>({
      label: 'Estado',
      getValue: (row) => (row.deactivated_at ? 'Inactiva' : 'Activa'),
    }),
    create_table_field<customer_reference, ReferenceActions>({
      label: 'Acciones',
      component: ReferenceActions,
      getInputs: (row) => ({
        reference: row,
        can_edit: this.can_edit(),
        on_edit: (reference: customer_reference) => this.open_edit_reference(reference),
        on_toggle: (reference: customer_reference) => this.toggle_reference(reference),
      }),
    }),
  ];

  protected readonly loan_fields: TableField<customer_loan>[] = [
    create_text_field<customer_loan>({
      label: 'Préstamo',
      getValue: (row) => `#${String(row.id).padStart(4, '0')}`,
    }),
    create_text_field<customer_loan>({
      label: 'Inicio',
      getValue: (row) => this.date_pipe.transform(row.start_date),
    }),
    create_text_field<customer_loan>({
      label: 'Vence',
      getValue: (row) => this.date_pipe.transform(row.due_date),
    }),
    create_text_field<customer_loan>({
      label: 'Estado',
      getValue: (row) => row.status,
    }),
    create_text_field<customer_loan>({
      label: 'Saldo',
      getValue: (row) => this.currency_pipe.transform(row.balance),
    }),
    create_text_field<customer_loan>({
      label: 'Atraso',
      getValue: (row) => `${row.days_overdue} días`,
    }),
  ];

  protected readonly payment_fields: TableField<customer_payment>[] = [
    create_text_field<customer_payment>({
      label: 'Recibo',
      getValue: (row) => `REC-${String(row.id).padStart(4, '0')}`,
    }),
    create_text_field<customer_payment>({
      label: 'Préstamo',
      getValue: (row) => `#${String(row.loan_id).padStart(4, '0')}`,
    }),
    create_text_field<customer_payment>({
      label: 'Fecha',
      getValue: (row) => this.date_pipe.transform(row.paid_at),
    }),
    create_text_field<customer_payment>({
      label: 'Monto',
      getValue: (row) => this.currency_pipe.transform(row.amount),
    }),
    create_text_field<customer_payment>({
      label: 'Método',
      getValue: (row) => row.method,
    }),
  ];

  protected readonly collateral_fields: TableField<customer_collateral>[] = [
    create_text_field<customer_collateral>({
      label: 'Bien',
      getValue: (row) => row.description,
    }),
    create_text_field<customer_collateral>({
      label: 'Estado',
      getValue: (row) => row.custody_status,
    }),
    create_text_field<customer_collateral>({
      label: 'Avalúo',
      getValue: (row) => this.currency_pipe.transform(row.appraised_value),
    }),
    create_text_field<customer_collateral>({
      label: 'Recibido',
      getValue: (row) => this.date_pipe.transform(row.received_at),
    }),
    create_text_field<customer_collateral>({
      label: 'Devuelto',
      getValue: (row) => (row.returned_at ? this.date_pipe.transform(row.returned_at) : '—'),
    }),
  ];

  protected readonly reference_content = computed<PaginationResponse<customer_reference>>(() => {
    const data = this.customer()?.references ?? [];

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });

  protected readonly loan_content = computed<PaginationResponse<customer_loan>>(() => {
    const data = this.history()?.loans ?? [];

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });

  protected readonly payment_content = computed<PaginationResponse<customer_payment>>(() => {
    const data = this.history()?.payments ?? [];

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });

  protected readonly collateral_content = computed<PaginationResponse<customer_collateral>>(() => {
    const data = this.history()?.collaterals ?? [];

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });

  async ngOnInit(): Promise<void> {
    const tab = this.route.snapshot.queryParamMap.get('tab');

    this.active_tab.set(tabs.some((item) => item.value === tab) ? tab! : 'summary');
    await this.load();
  }

  protected select_tab(value: string): void {
    this.active_tab.set(value);

    void this.router.navigate([], {
      queryParams: { tab: value },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private async load(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      await this.router.navigate(['/404']);
      return;
    }

    this.is_loading.set(true);

    try {
      const [customer, history] = await Promise.all([
        this.service.get(id),
        this.service.history(id),
      ]);

      this.customer.set(customer);
      this.history.set(history);
    } catch {
      await this.router.navigate(['/404']);
    } finally {
      this.is_loading.set(false);
    }
  }

  protected open_edit_customer = async (): Promise<void> => {
    const customer = this.customer();

    if (!customer) return;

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
    this.customer_error.set(null);

    await this.modal.open_with_content({
      template: this.customer_modal(),
      size: 'lg',
      closable: true,
    });
  };

  protected submit_customer = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const customer = this.customer();

    if (!customer || this.is_loading()) return;

    this.customer_error.set(null);

    await submit(this.customer_form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.customer_model();

        await this.service.update(customer.id, {
          ci: value.ci,
          ci_ext: value.ci_ext,
          first_name: value.first_name,
          last_name: value.last_name,
          phone: value.phone,
          email: value.email || undefined,
          address: value.address || undefined,
          notes: value.notes || undefined,
        });

        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Cliente actualizado.', type: 'success' });
      } catch (error) {
        this.customer_error.set(api_message(error, 'No se pudo actualizar el cliente.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected toggle_customer = async (): Promise<void> => {
    const customer = this.customer();

    if (!customer) return;

    try {
      await this.service.toggle(customer.id);
      await this.load();
      this.toast.show({ message: 'Estado actualizado.', type: 'success' });
    } catch {
      return;
    }
  };

  protected ask_remove_customer = async (): Promise<void> => {
    const customer = this.customer();

    if (!customer) return;

    this.removing_customer.set(customer);

    await this.modal.open_with_content({
      template: this.confirm_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected confirm_remove_customer = async (): Promise<void> => {
    const customer = this.removing_customer();

    if (!customer) return;

    try {
      await this.service.remove(customer.id);
      this.modal.close();
      await this.router.navigate(['/customers']);
      this.toast.show({ message: 'Cliente dado de baja.', type: 'success' });
    } catch {
      return;
    }
  };

  protected open_create_reference = async (): Promise<void> => {
    this.editing_reference.set(null);
    this.reference_model.set({ ...empty_reference });
    this.reference_error.set(null);

    await this.modal.open_with_content({
      template: this.reference_modal(),
      size: 'md',
      closable: true,
    });
  };

  protected open_edit_reference = async (reference: customer_reference): Promise<void> => {
    this.editing_reference.set(reference);
    this.reference_model.set({
      ci: reference.ci,
      ci_ext: reference.ci_ext,
      first_name: reference.first_name,
      last_name: reference.last_name,
      phone: reference.phone,
      relationship: reference.relationship ?? '',
      notes: reference.notes ?? '',
    });
    this.reference_error.set(null);

    await this.modal.open_with_content({
      template: this.reference_modal(),
      size: 'md',
      closable: true,
    });
  };

  protected submit_reference = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const customer = this.customer();

    if (!customer || this.is_loading()) return;

    this.reference_error.set(null);

    await submit(this.reference_form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.reference_model();
        const editing = this.editing_reference();

        if (editing) {
          await this.service.update_reference(customer.id, editing.id, {
            relationship: value.relationship || undefined,
            notes: value.notes || undefined,
          });
        } else {
          await this.service.add_reference(customer.id, {
            ci: value.ci,
            ci_ext: value.ci_ext,
            first_name: value.first_name,
            last_name: value.last_name,
            phone: value.phone,
            relationship: value.relationship || undefined,
            notes: value.notes || undefined,
          });
        }

        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Referencia guardada.', type: 'success' });
      } catch (error) {
        this.reference_error.set(api_message(error, 'No se pudo guardar la referencia.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected toggle_reference = async (reference: customer_reference): Promise<void> => {
    const customer = this.customer();

    if (!customer) return;

    try {
      await this.service.update_reference(customer.id, reference.id, {
        active: !reference.deactivated_at,
      });
      await this.load();
      this.toast.show({ message: 'Referencia actualizada.', type: 'success' });
    } catch {
      return;
    }
  };

  protected close_modal(): void {
    this.modal.close();
  }
}
