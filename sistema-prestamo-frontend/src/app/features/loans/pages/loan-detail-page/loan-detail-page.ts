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
import { DrawerService } from '../../../../shared/services/drawer.service';
import { ModalService } from '../../../../shared/services/modal.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import { create_text_field, type TableField } from '../../../../shared/ui/ui-table/ui-table-helper';
import { LoanStatusBadge } from '../../components/loan-status-badge';
import {
  LoansService,
  type loan_collateral,
  type loan_contract,
  type loan_detail,
  type loan_history,
  type loan_installment,
  type loan_payment,
} from '../../services/loans.service';

const tabs = [
  { label: 'Resumen', value: 'summary' },
  { label: 'Plan', value: 'plan' },
  { label: 'Pagos', value: 'payments' },
  { label: 'Garantías', value: 'collateral' },
  { label: 'Historial', value: 'history' },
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
    UiButton,
    UiCard,
    UiField,
    UiIcon,
    UiInput,
    UiTable,
    LoanStatusBadge,
  ],
  templateUrl: './loan-detail-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class LoanDetailPage implements OnInit {
  private service = inject(LoansService);
  private session = inject(SessionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private modal = inject(ModalService);
  private drawer = inject(DrawerService);
  private toast = inject(ToastService);
  private date_pipe = new DateDdMmYyyyPipe();
  private currency_pipe = new CurrencyBsPipe();

  protected readonly tabs = tabs;
  protected readonly active_tab = signal('summary');
  protected readonly loan = signal<loan_detail | null>(null);
  protected readonly contract = signal<loan_contract | null>(null);
  protected readonly is_loading = signal(false);
  protected readonly form_error = signal<string | null>(null);

  protected readonly can_edit = computed(() => this.session.has_role(['admin', 'advisor']));
  protected readonly can_admin = computed(() => this.session.has_role(['admin']));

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

  protected readonly edit_modal = viewChild.required('edit_modal', {
    read: TemplateRef,
  });
  protected readonly deactivate_modal = viewChild.required('deactivate_modal', {
    read: TemplateRef,
  });
  protected readonly delete_modal = viewChild.required('delete_modal', {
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
    await this.load();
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
