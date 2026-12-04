import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { form, required, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import type { ApiError } from '../../../../core/interfaces/session.interface';
import { SessionService } from '../../../../core/services/session.service';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiSelect } from '../../../../shared/ui/ui-select/ui-select';
import { CustomersService, type customer_row } from '../../../customers/services/customers.service';
import {
  GuaranteeTypesService,
  type guarantee_type,
} from '../../../guarantee-types/services/guarantee-types.service';
import {
  LoansService,
  type loan_payload,
  type payment_modality,
} from '../../services/loans.service';

const today = new Date().toISOString().slice(0, 10);

const modality_options = [
  { value: 'installments', label: 'Cuotas mensuales' },
  { value: 'single_payment', label: 'Pago único al vencimiento' },
];

const serial_kind_options = [
  { value: '', label: 'Sin serie' },
  { value: 'vehicle', label: 'Vehículo (placa)' },
  { value: 'mobile', label: 'Móvil (IMEI)' },
  { value: 'laptop', label: 'Laptop (serie)' },
  { value: 'other', label: 'Otro' },
];

const api_message = (error: unknown, fallback: string) => {
  const api_error = (error as { error?: ApiError }).error;

  return api_error?.message ?? fallback;
};

@Component({
  selector: 'loan-new-page',
  imports: [CurrencyBsPipe, UiAlert, UiBreadcrumbs, UiButton, UiCard, UiField, UiInput, UiSelect],
  templateUrl: './loan-new-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class LoanNewPage implements OnInit {
  private loans_service = inject(LoansService);
  private customers_service = inject(CustomersService);
  private types_service = inject(GuaranteeTypesService);
  private session = inject(SessionService);
  private router = inject(Router);

  protected readonly modality_options = modality_options;
  protected readonly serial_kind_options = serial_kind_options;
  protected readonly customers = signal<customer_row[]>([]);
  protected readonly types = signal<guarantee_type[]>([]);
  protected readonly is_loading = signal(false);
  protected readonly form_error = signal<string | null>(null);

  protected readonly customer_options = computed(() =>
    this.customers().map((customer) => ({
      value: String(customer.id),
      label: `${customer.first_name} ${customer.last_name} · ${customer.ci}`,
    })),
  );
  protected readonly type_options = computed(() =>
    this.types().map((type) => ({
      value: String(type.id),
      label: type.name,
    })),
  );

  protected readonly model = signal({
    customer_id: '',
    guarantee_type_id: '',
    amount: '',
    term_months: '6',
    payment_modality: 'installments' as payment_modality,
    start_date: today,
    notes: '',
    description: '',
    appraised_value: '',
    location: 'Caja fuerte 1',
    received_at: today,
    brand: '',
    model: '',
    serial_kind: '',
    serial_value: '',
    photo_path: '',
  });

  protected readonly form = form(this.model, (path) => {
    required(path.customer_id, { message: 'Elige el cliente.' });
    required(path.guarantee_type_id, { message: 'Elige el tipo de garantía.' });
    required(path.amount, { message: 'Ingresa el monto.' });
    required(path.term_months, { message: 'Ingresa el plazo.' });
    required(path.start_date, { message: 'Elige la fecha de entrega.' });
    required(path.description, { message: 'Describe el bien.' });
    required(path.appraised_value, { message: 'Ingresa el avalúo.' });
    required(path.location, { message: 'Ingresa la ubicación.' });
  });

  protected readonly selected_customer = computed(() =>
    this.customers().find((customer) => customer.id === Number(this.model().customer_id)),
  );
  protected readonly selected_type = computed(() =>
    this.types().find((type) => type.id === Number(this.model().guarantee_type_id)),
  );
  protected readonly selected_rate = computed(() => {
    const type = this.selected_type();
    const term = Number(this.model().term_months);

    if (!type || !term) return null;

    return (
      type.rates.find(
        (rate) => rate.status === 'active' && rate.min_months <= term && rate.max_months >= term,
      ) ?? null
    );
  });
  protected readonly appraised = computed(() => Number(this.model().appraised_value) || 0);
  protected readonly allowed_amount = computed(() => {
    const type = this.selected_type();

    if (!type) return 0;

    const by_percentage = (this.appraised() * type.max_loan_percentage) / 100;
    const by_cap = type.max_amount > 0 ? type.max_amount : by_percentage;

    return Math.min(by_percentage, by_cap);
  });
  protected readonly total_interest = computed(() => {
    const rate = this.selected_rate();
    const amount = Number(this.model().amount) || 0;
    const term = Number(this.model().term_months) || 0;

    if (!rate) return 0;

    return Math.round(((amount * rate.monthly_rate * term) / 100 + Number.EPSILON) * 100) / 100;
  });
  protected readonly installment_amount = computed(() => {
    const amount = Number(this.model().amount) || 0;
    const term = Number(this.model().term_months) || 1;
    const rate = this.selected_rate();

    if (!rate) return 0;

    if (this.model().payment_modality === 'single_payment') {
      return amount + this.total_interest();
    }

    return (
      Math.round((amount / term + (amount * rate.monthly_rate) / 100 + Number.EPSILON) * 100) / 100
    );
  });
  protected readonly validation_message = computed(() => {
    const customer = this.selected_customer();
    const type = this.selected_type();
    const amount = Number(this.model().amount) || 0;
    const term = Number(this.model().term_months) || 0;

    if (!customer || !type) return null;
    if (customer.has_overdue_loan && !this.session.has_role(['admin'])) {
      return 'El cliente tiene un préstamo vencido; solo un administrador puede continuar.';
    }
    if (term < 1 || term > 60) return 'El plazo debe estar entre 1 y 60 meses.';
    if (!this.selected_rate()) return 'No hay un tramo de tasa para ese plazo.';
    if (amount <= 0) return 'El monto debe ser mayor que cero.';
    if (type.max_amount > 0 && amount > type.max_amount) {
      return 'El monto supera el techo del tipo de garantía.';
    }
    if (this.appraised() <= 0) return 'Ingresa el avalúo de la garantía.';
    if (amount > this.allowed_amount()) {
      return 'El monto supera el porcentaje permitido del avalúo.';
    }

    return null;
  });
  protected readonly can_submit = computed(() => !this.validation_message() && !this.is_loading());

  async ngOnInit(): Promise<void> {
    const [customers, types] = await Promise.all([
      this.customers_service.list({ limit: 50 }),
      this.types_service.list('true'),
    ]);

    this.customers.set(customers.data);
    this.types.set(types.filter((type) => type.rates.length > 0));
  }

  protected async on_submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    if (!this.can_submit()) return;

    this.form_error.set(null);

    await submit(this.form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.model();
        const payload: loan_payload = {
          customer_id: Number(value.customer_id),
          guarantee_type_id: Number(value.guarantee_type_id),
          amount: Number(value.amount),
          term_months: Number(value.term_months),
          payment_modality: value.payment_modality,
          start_date: value.start_date,
          notes: value.notes || undefined,
          collaterals: [
            {
              description: value.description,
              appraised_value: Number(value.appraised_value),
              location: value.location,
              received_at: value.received_at,
              brand: value.brand || undefined,
              model: value.model || undefined,
              serial: value.serial_value
                ? {
                    kind: value.serial_kind || 'other',
                    value: value.serial_value,
                  }
                : undefined,
              photos: value.photo_path ? [{ path: value.photo_path }] : undefined,
            },
          ],
        };

        const loan = await this.loans_service.create(payload);
        await this.router.navigate(['/loans', loan.id]);
      } catch (error) {
        this.form_error.set(api_message(error, 'No se pudo registrar el préstamo.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  }
}
