import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { form, required, submit } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import type { Subscription } from 'rxjs';
import type { ApiError } from '../../../../core/interfaces/session.interface';
import { SessionService } from '../../../../core/services/session.service';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { DrawerService } from '../../../../shared/services/drawer.service';
import { ModalService } from '../../../../shared/services/modal.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiSelect } from '../../../../shared/ui/ui-select/ui-select';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import { create_text_field, type TableField } from '../../../../shared/ui/ui-table/ui-table-helper';
import { LoanStatusBadge } from '../../components/loan-status-badge';
import { PaymentsService, type payment_method } from '../../../payments/services/payments.service';
import {
  GuaranteeTypesService,
  type guarantee_type,
} from '../../../guarantee-types/services/guarantee-types.service';
import {
  LoansService,
  type loan_collateral,
  type loan_contract,
  type loan_detail,
  type loan_history,
  type loan_installment,
  type loan_payment,
  type payment_modality,
} from '../../services/loans.service';

const tabs = [
  { label: 'Resumen', value: 'summary' },
  { label: 'Plan', value: 'plan' },
  { label: 'Pagos', value: 'payments' },
  { label: 'Garantías', value: 'collateral' },
  { label: 'Historial', value: 'history' },
];

const method_options = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'qr', label: 'QR' },
  { value: 'transfer', label: 'Transferencia' },
];

const kind_options = [
  { value: 'payment', label: 'Cobro' },
  { value: 'full_settlement', label: 'Cancelación total' },
];

const modality_options = [
  { value: 'installments', label: 'Cuotas mensuales' },
  { value: 'single_payment', label: 'Pago único al vencimiento' },
];

const api_message = (error: unknown, fallback: string) => {
  const api_error = (error as { error?: ApiError }).error;

  return api_error?.message ?? fallback;
};

@Component({
  selector: 'loan-detail-page',
  imports: [
    CurrencyBsPipe,
    DateDdMmYyyyPipe,
    UiAlert,
    UiBreadcrumbs,
    UiButton,
    UiCard,
    UiField,
    UiIcon,
    UiInput,
    UiSelect,
    UiTable,
    LoanStatusBadge,
  ],
  templateUrl: './loan-detail-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class LoanDetailPage implements OnInit, OnDestroy {
  private service = inject(LoansService);
  private payments_service = inject(PaymentsService);
  private guarantee_types = inject(GuaranteeTypesService);
  private session = inject(SessionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private modal = inject(ModalService);
  private drawer = inject(DrawerService);
  private toast = inject(ToastService);
  private date_pipe = new DateDdMmYyyyPipe();
  private currency_pipe = new CurrencyBsPipe();
  private route_sub?: Subscription;

  protected readonly tabs = tabs;
  protected readonly active_tab = signal('summary');
  protected readonly loan = signal<loan_detail | null>(null);
  protected readonly contract = signal<loan_contract | null>(null);
  protected readonly types = signal<guarantee_type[]>([]);
  protected readonly is_loading = signal(false);
  protected readonly form_error = signal<string | null>(null);

  protected readonly can_edit = computed(() => this.session.has_role(['admin', 'advisor']));
  protected readonly can_admin = computed(() => this.session.has_role(['admin']));
  protected readonly can_collect = computed(
    () =>
      this.session.has_role(['admin', 'cashier']) &&
      this.loan()?.status === 'active' &&
      (this.loan()?.balance ?? 0) > 0,
  );
  protected readonly can_waive = computed(
    () => this.session.has_role(['admin']) && (this.loan()?.late_fee_due ?? 0) > 0,
  );
  protected readonly can_renew = computed(
    () => this.can_edit() && this.loan()?.status === 'active',
  );
  protected readonly type_options = computed(() =>
    this.types().map((type) => ({ value: String(type.id), label: type.name })),
  );

  protected readonly edit_model = signal({
    notes: '',
    due_date: '',
  });
  protected readonly edit_form = form(this.edit_model, () => undefined);

  protected readonly deactivate_model = signal({ reason: '' });
  protected readonly deactivate_form = form(this.deactivate_model, (path) => {
    required(path.reason, { message: 'Ingresa el motivo.' });
  });

  protected readonly delete_model = signal({ reason: '' });
  protected readonly delete_form = form(this.delete_model, (path) => {
    required(path.reason, { message: 'Ingresa el motivo.' });
  });

  protected readonly collect_model = signal({
    amount: '',
    method: 'cash' as payment_method,
    kind: 'payment' as 'payment' | 'full_settlement',
    paid_at: new Date().toISOString().slice(0, 10),
    notes: '',
  });
  protected readonly collect_form = form(this.collect_model, (path) => {
    required(path.amount, { message: 'Ingresa el monto.' });
    required(path.paid_at, { message: 'Elige la fecha.' });
  });

  protected readonly waiver_model = signal({ amount: '', notes: '' });
  protected readonly waiver_form = form(this.waiver_model, (path) => {
    required(path.amount, { message: 'Ingresa la mora a condonar.' });
    required(path.notes, { message: 'Ingresa el motivo.' });
  });

  protected readonly renew_model = signal({
    guarantee_type_id: '',
    amount: '',
    term_months: '',
    payment_modality: 'installments' as payment_modality,
    start_date: new Date().toISOString().slice(0, 10),
    notes: '',
  });
  protected readonly renew_form = form(this.renew_model, (path) => {
    required(path.guarantee_type_id, { message: 'Elige el tipo de garantía.' });
    required(path.amount, { message: 'Ingresa el monto.' });
    required(path.term_months, { message: 'Ingresa el plazo.' });
    required(path.start_date, { message: 'Elige la fecha.' });
  });

  protected readonly edit_modal = viewChild.required('edit_modal', {
    read: TemplateRef,
  });
  protected readonly deactivate_modal = viewChild.required('deactivate_modal', {
    read: TemplateRef,
  });
  protected readonly delete_modal = viewChild.required('delete_modal', {
    read: TemplateRef,
  });
  protected readonly collect_modal = viewChild.required('collect_modal', {
    read: TemplateRef,
  });
  protected readonly waiver_modal = viewChild.required('waiver_modal', {
    read: TemplateRef,
  });
  protected readonly renew_modal = viewChild.required('renew_modal', {
    read: TemplateRef,
  });
  protected readonly contract_drawer = viewChild.required('contract_drawer', {
    read: TemplateRef,
  });

  protected readonly plan_fields: TableField<loan_installment>[] = [
    create_text_field<loan_installment>({
      label: '#',
      getValue: (row) => String(row.number),
    }),
    create_text_field<loan_installment>({
      label: 'Vence',
      getValue: (row) => this.date_pipe.transform(row.due_date),
    }),
    create_text_field<loan_installment>({
      label: 'Capital',
      getValue: (row) => this.currency_pipe.transform(row.capital_due),
    }),
    create_text_field<loan_installment>({
      label: 'Interés',
      getValue: (row) => this.currency_pipe.transform(row.interest_due),
    }),
    create_text_field<loan_installment>({
      label: 'Pagado',
      getValue: (row) => this.currency_pipe.transform(row.capital_paid + row.interest_paid),
    }),
    create_text_field<loan_installment>({
      label: 'Saldo',
      getValue: (row) =>
        this.currency_pipe.transform(row.capital_outstanding + row.interest_outstanding),
    }),
    create_text_field<loan_installment>({
      label: 'Estado',
      getValue: (row) => row.status,
    }),
    create_text_field<loan_installment>({
      label: 'Atraso',
      getValue: (row) => `${row.days_overdue} días`,
    }),
  ];

  protected readonly payment_fields: TableField<loan_payment>[] = [
    create_text_field<loan_payment>({
      label: 'Recibo',
      getValue: (row) => `REC-${String(row.id).padStart(4, '0')}`,
    }),
    create_text_field<loan_payment>({
      label: 'Fecha',
      getValue: (row) => this.date_pipe.transform(row.paid_at),
    }),
    create_text_field<loan_payment>({
      label: 'Monto',
      getValue: (row) => this.currency_pipe.transform(row.amount),
    }),
    create_text_field<loan_payment>({
      label: 'Método',
      getValue: (row) => row.method,
    }),
    create_text_field<loan_payment>({
      label: 'Tipo',
      getValue: (row) => row.kind,
    }),
  ];

  protected readonly collateral_fields: TableField<loan_collateral>[] = [
    create_text_field<loan_collateral>({
      label: 'Bien',
      getValue: (row) => row.description,
    }),
    create_text_field<loan_collateral>({
      label: 'Avalúo',
      getValue: (row) => this.currency_pipe.transform(row.appraised_value),
    }),
    create_text_field<loan_collateral>({
      label: 'Custodia',
      getValue: (row) => row.custody_status,
    }),
    create_text_field<loan_collateral>({
      label: 'Serie',
      getValue: (row) => row.serial_value ?? '—',
    }),
    create_text_field<loan_collateral>({
      label: 'Recibido',
      getValue: (row) => this.date_pipe.transform(row.received_at),
    }),
  ];

  protected readonly history_fields: TableField<loan_history>[] = [
    create_text_field<loan_history>({
      label: 'Fecha',
      getValue: (row) => this.date_pipe.transform(row.created_at),
    }),
    create_text_field<loan_history>({
      label: 'Desde',
      getValue: (row) => row.from_status ?? '—',
    }),
    create_text_field<loan_history>({
      label: 'Hasta',
      getValue: (row) => row.to_status,
    }),
    create_text_field<loan_history>({
      label: 'Motivo',
      getValue: (row) => row.reason ?? '—',
    }),
    create_text_field<loan_history>({
      label: 'Usuario',
      getValue: (row) => row.changed_by ?? 'Sistema',
    }),
  ];

  protected readonly plan_content = computed<PaginationResponse<loan_installment>>(() =>
    this.table(this.loan()?.installments ?? []),
  );
  protected readonly payment_content = computed<PaginationResponse<loan_payment>>(() =>
    this.table(this.loan()?.payments ?? []),
  );
  protected readonly collateral_content = computed<PaginationResponse<loan_collateral>>(() =>
    this.table(this.loan()?.collaterals ?? []),
  );
  protected readonly history_content = computed<PaginationResponse<loan_history>>(() =>
    this.table(this.loan()?.history ?? []),
  );

  async ngOnInit(): Promise<void> {
    const tab = this.route.snapshot.queryParamMap.get('tab');
    this.active_tab.set(tabs.some((item) => item.value === tab) ? tab! : 'summary');

    this.route_sub = this.route.paramMap.subscribe(async () => {
      await this.load();
    });

    try {
      this.types.set(await this.guarantee_types.list('true'));
    } catch {
      this.types.set([]);
    }
  }

  ngOnDestroy(): void {
    this.route_sub?.unsubscribe();
  }

  private async load(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      await this.router.navigate(['/404']);
      return;
    }

    this.is_loading.set(true);

    try {
      const [loan, contract] = await Promise.all([this.service.get(id), this.service.contract(id)]);

      this.loan.set(loan);
      this.contract.set(contract);
    } catch {
      await this.router.navigate(['/404']);
    } finally {
      this.is_loading.set(false);
    }
  }

  private table<T>(data: T[]): PaginationResponse<T> {
    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  }

  protected readonly method_options = method_options;
  protected readonly kind_options = kind_options;
  protected readonly modality_options = modality_options;

  protected open_collect = async (): Promise<void> => {
    const loan = this.loan();

    if (!loan) return;

    this.collect_model.set({
      amount: String(loan.balance),
      method: 'cash',
      kind: 'payment',
      paid_at: new Date().toISOString().slice(0, 10),
      notes: '',
    });
    this.form_error.set(null);

    await this.modal.open_with_content({
      template: this.collect_modal(),
      size: 'md',
      closable: true,
    });
  };

  protected submit_collect = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const loan = this.loan();

    if (!loan || this.is_loading()) return;

    this.form_error.set(null);

    await submit(this.collect_form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.collect_model();

        await this.payments_service.create({
          loan_id: loan.id,
          amount: Number(value.amount),
          method: value.method,
          kind: value.kind,
          paid_at: `${value.paid_at}T12:00:00`,
          notes: value.notes || undefined,
        });

        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Cobro registrado.', type: 'success' });
      } catch (error) {
        this.form_error.set(api_message(error, 'No se pudo registrar el cobro.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected open_renew = async (): Promise<void> => {
    const loan = this.loan();

    if (!loan) return;

    this.renew_model.set({
      guarantee_type_id: String(loan.guarantee_type_id),
      amount: String(loan.amount),
      term_months: String(loan.term_months),
      payment_modality: loan.payment_modality,
      start_date: new Date().toISOString().slice(0, 10),
      notes: '',
    });
    this.form_error.set(null);

    await this.modal.open_with_content({
      template: this.renew_modal(),
      size: 'md',
      closable: true,
    });
  };

  protected submit_renew = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const loan = this.loan();

    if (!loan || this.is_loading()) return;

    this.form_error.set(null);

    await submit(this.renew_form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.renew_model();
        const created = await this.service.renew(loan.id, {
          guarantee_type_id: Number(value.guarantee_type_id),
          amount: Number(value.amount),
          term_months: Number(value.term_months),
          payment_modality: value.payment_modality,
          start_date: value.start_date,
          notes: value.notes || undefined,
        });

        this.modal.close();
        this.toast.show({ message: 'Préstamo renovado.', type: 'success' });
        await this.router.navigate(['/loans', created.id]);
      } catch (error) {
        this.form_error.set(api_message(error, 'No se pudo renovar el préstamo.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected open_waiver = async (): Promise<void> => {
    const loan = this.loan();

    if (!loan) return;

    this.waiver_model.set({
      amount: String(loan.late_fee_due),
      notes: '',
    });
    this.form_error.set(null);

    await this.modal.open_with_content({
      template: this.waiver_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected submit_waiver = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const loan = this.loan();

    if (!loan || this.is_loading()) return;

    this.form_error.set(null);

    await submit(this.waiver_form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.waiver_model();

        await this.payments_service.waiver({
          loan_id: loan.id,
          amount: Number(value.amount),
          notes: value.notes,
        });

        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Mora condonada.', type: 'success' });
      } catch (error) {
        this.form_error.set(api_message(error, 'No se pudo condonar la mora.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected code(id: number): string {
    return String(id).padStart(4, '0');
  }

  protected select_tab(value: string): void {
    this.active_tab.set(value);

    void this.router.navigate([], {
      queryParams: { tab: value },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected open_contract(): void {
    this.drawer.open_with_content({
      template: this.contract_drawer(),
      side: 'end',
    });
  }

  protected close_drawer(): void {
    this.drawer.close();
  }

  protected print(): void {
    window.print();
  }

  protected open_edit = async (): Promise<void> => {
    const loan = this.loan();

    if (!loan) return;

    this.edit_model.set({
      notes: loan.notes ?? '',
      due_date: loan.due_date,
    });
    this.form_error.set(null);

    await this.modal.open_with_content({
      template: this.edit_modal(),
      size: 'md',
      closable: true,
    });
  };

  protected submit_edit = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const loan = this.loan();

    if (!loan || this.is_loading()) return;

    this.form_error.set(null);

    await submit(this.edit_form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.edit_model();

        await this.service.update(loan.id, {
          notes: value.notes,
          due_date: value.due_date,
        });

        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Préstamo actualizado.', type: 'success' });
      } catch (error) {
        this.form_error.set(api_message(error, 'No se pudo actualizar el préstamo.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected open_deactivate = async (): Promise<void> => {
    this.deactivate_model.set({ reason: '' });
    this.form_error.set(null);

    await this.modal.open_with_content({
      template: this.deactivate_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected submit_deactivate = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const loan = this.loan();

    if (!loan) return;

    this.form_error.set(null);

    await submit(this.deactivate_form, async () => {
      this.is_loading.set(true);

      try {
        await this.service.deactivate(loan.id, this.deactivate_model().reason);
        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Estado actualizado.', type: 'success' });
      } catch (error) {
        this.form_error.set(api_message(error, 'No se pudo cambiar el estado.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected open_delete = async (): Promise<void> => {
    this.delete_model.set({ reason: '' });
    this.form_error.set(null);

    await this.modal.open_with_content({
      template: this.delete_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected submit_delete = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const loan = this.loan();

    if (!loan) return;

    this.form_error.set(null);

    await submit(this.delete_form, async () => {
      this.is_loading.set(true);

      try {
        await this.service.remove(loan.id, this.delete_model().reason);
        this.modal.close();
        await this.router.navigate(['/loans']);
        this.toast.show({ message: 'Préstamo anulado.', type: 'success' });
      } catch (error) {
        this.form_error.set(api_message(error, 'No se pudo anular el préstamo.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected close_modal(): void {
    this.modal.close();
  }
}
