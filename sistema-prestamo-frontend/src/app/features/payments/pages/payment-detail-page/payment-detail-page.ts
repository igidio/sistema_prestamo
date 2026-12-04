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
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import { create_text_field, type TableField } from '../../../../shared/ui/ui-table/ui-table-helper';
import {
  PaymentsService,
  type payment_allocation,
  type payment_detail,
} from '../../services/payments.service';

const api_message = (error: unknown, fallback: string) => {
  const api_error = (error as { error?: ApiError }).error;

  return api_error?.message ?? fallback;
};

@Component({
  selector: 'payment-detail-page',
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
    UiTable,
  ],
  templateUrl: './payment-detail-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PaymentDetailPage implements OnInit {
  private service = inject(PaymentsService);
  private session = inject(SessionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private modal = inject(ModalService);
  private toast = inject(ToastService);
  private currency_pipe = new CurrencyBsPipe();

  protected readonly payment = signal<payment_detail | null>(null);
  protected readonly is_loading = signal(false);
  protected readonly error_message = signal<string | null>(null);
  protected readonly removing = signal(false);

  protected readonly can_cancel = computed(() => this.session.has_role(['admin']));

  protected readonly cancel_model = signal({ reason: '' });
  protected readonly cancel_form = form(this.cancel_model, (path) => {
    required(path.reason, { message: 'Ingresa el motivo.' });
  });
  protected readonly cancel_modal = viewChild.required('cancel_modal', {
    read: TemplateRef,
  });

  protected readonly allocation_fields: TableField<payment_allocation>[] = [
    create_text_field<payment_allocation>({
      label: 'Cuota',
      getValue: (row) => (row.installment_number ? `#${row.installment_number}` : 'Mora general'),
    }),
    create_text_field<payment_allocation>({
      label: 'Mora',
      getValue: (row) => this.currency_pipe.transform(row.late_fee),
    }),
    create_text_field<payment_allocation>({
      label: 'Interés',
      getValue: (row) => this.currency_pipe.transform(row.interest),
    }),
    create_text_field<payment_allocation>({
      label: 'Capital',
      getValue: (row) => this.currency_pipe.transform(row.capital),
    }),
  ];

  protected readonly allocation_content = computed<PaginationResponse<payment_allocation>>(() => {
    const data = this.payment()?.allocations ?? [];

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });

  protected readonly total = computed(() =>
    (this.payment()?.allocations ?? []).reduce(
      (sum, row) => sum + row.capital + row.interest + row.late_fee,
      0,
    ),
  );

  async ngOnInit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      await this.router.navigate(['/404']);
      return;
    }

    this.is_loading.set(true);

    try {
      this.payment.set(await this.service.get(id));
    } catch {
      await this.router.navigate(['/404']);
    } finally {
      this.is_loading.set(false);
    }
  }

  protected print(): void {
    window.print();
  }

  protected loan_code(id: number): string {
    return String(id).padStart(4, '0');
  }

  protected open_cancel = async (): Promise<void> => {
    this.cancel_model.set({ reason: '' });
    this.error_message.set(null);

    await this.modal.open_with_content({
      template: this.cancel_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected submit_cancel = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const payment = this.payment();

    if (!payment || this.removing()) return;

    this.error_message.set(null);

    await submit(this.cancel_form, async () => {
      this.removing.set(true);

      try {
        await this.service.cancel(payment.id, this.cancel_model().reason);
        this.modal.close();
        await this.router.navigate(['/payments']);
        this.toast.show({ message: 'Cobro anulado.', type: 'success' });
      } catch (error) {
        this.error_message.set(api_message(error, 'No se pudo anular el cobro.'));
      } finally {
        this.removing.set(false);
      }
    });
  };

  protected close_modal(): void {
    this.modal.close();
  }
}
