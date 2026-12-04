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
import type { ApiError } from '../../../../core/interfaces/session.interface';
import { SessionService } from '../../../../core/services/session.service';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { ModalService } from '../../../../shared/services/modal.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { CatalogStatusBadge } from '../../components/catalog-status-badge';
import { RateTable } from '../../components/rate-table';
import { TypeActions } from '../../components/type-actions';
import {
  GuaranteeTypesService,
  type guarantee_type,
  type guarantee_type_payload,
  type guarantee_type_rate,
  type rate_payload,
} from '../../services/guarantee-types.service';

type removal_target =
  | { kind: 'type'; type: guarantee_type }
  | { kind: 'rate'; type: guarantee_type; rate: guarantee_type_rate };

const empty_type = {
  name: '',
  max_amount: '0',
  max_loan_percentage: '60',
  suggested_monthly_rate: '8',
  late_daily_rate: '0.5',
  late_fee_cap_percent: '30',
  auction_after_days: '30',
  description: '',
};

const empty_rate = {
  min_months: '1',
  max_months: '3',
  monthly_rate: '8',
};

const api_message = (error: unknown, fallback: string) => {
  const api_error = (error as { error?: ApiError }).error;

  return api_error?.message ?? fallback;
};

@Component({
  selector: 'guarantee-types-page',
  imports: [
    CurrencyBsPipe,
    UiAlert,
    UiBreadcrumbs,
    UiButton,
    UiCard,
    UiField,
    UiInput,
    CatalogStatusBadge,
    RateTable,
    TypeActions,
  ],
  templateUrl: './guarantee-types-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class GuaranteeTypesPage implements OnInit {
  private service = inject(GuaranteeTypesService);
  private session = inject(SessionService);
  private modal = inject(ModalService);
  private toast = inject(ToastService);

  protected readonly types = signal<guarantee_type[]>([]);
  protected readonly is_loading = signal(false);
  protected readonly type_error = signal<string | null>(null);
  protected readonly rate_error = signal<string | null>(null);
  protected readonly confirm_error = signal<string | null>(null);
  protected readonly editing_type = signal<guarantee_type | null>(null);
  protected readonly rate_type = signal<guarantee_type | null>(null);
  protected readonly editing_rate = signal<guarantee_type_rate | null>(null);
  protected readonly removing = signal<removal_target | null>(null);

  protected readonly can_write = computed(() => this.session.has_role(['admin']));

  protected readonly type_model = signal({ ...empty_type });
  protected readonly type_form = form(this.type_model, (path) => {
    required(path.name, { message: 'Ingresa el nombre.' });
    required(path.max_amount, { message: 'Ingresa el techo.' });
    required(path.max_loan_percentage, {
      message: 'Ingresa el porcentaje del avalúo.',
    });
    required(path.suggested_monthly_rate, {
      message: 'Ingresa la tasa sugerida.',
    });
    required(path.late_daily_rate, { message: 'Ingresa la mora diaria.' });
    required(path.late_fee_cap_percent, {
      message: 'Ingresa el tope de mora.',
    });
    required(path.auction_after_days, {
      message: 'Ingresa los días para remate.',
    });
  });

  protected readonly rate_model = signal({ ...empty_rate });
  protected readonly rate_form = form(this.rate_model, (path) => {
    required(path.min_months, { message: 'Ingresa el plazo mínimo.' });
    required(path.max_months, { message: 'Ingresa el plazo máximo.' });
    required(path.monthly_rate, { message: 'Ingresa la tasa.' });
  });

  protected readonly type_modal = viewChild.required('type_modal', {
    read: TemplateRef,
  });
  protected readonly rate_modal = viewChild.required('rate_modal', {
    read: TemplateRef,
  });
  protected readonly confirm_modal = viewChild.required('confirm_modal', {
    read: TemplateRef,
  });

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  private async load(): Promise<void> {
    this.types.set(await this.service.list());
  }

  protected open_create_type = async (): Promise<void> => {
    this.editing_type.set(null);
    this.type_model.set({ ...empty_type });
    this.type_error.set(null);

    await this.modal.open_with_content({
      template: this.type_modal(),
      size: 'lg',
      closable: true,
    });
  };

  protected open_edit_type = async (type: guarantee_type): Promise<void> => {
    this.editing_type.set(type);
    this.type_model.set({
      name: type.name,
      max_amount: String(type.max_amount),
      max_loan_percentage: String(type.max_loan_percentage),
      suggested_monthly_rate: String(type.suggested_monthly_rate),
      late_daily_rate: String(type.late_daily_rate),
      late_fee_cap_percent: String(type.late_fee_cap_percent),
      auction_after_days: String(type.auction_after_days),
      description: type.description ?? '',
    });
    this.type_error.set(null);

    await this.modal.open_with_content({
      template: this.type_modal(),
      size: 'lg',
      closable: true,
    });
  };

  protected submit_type = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    if (this.is_loading()) return;

    this.type_error.set(null);

    await submit(this.type_form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.type_model();
        const payload: guarantee_type_payload = {
          name: value.name,
          max_amount: Number(value.max_amount),
          max_loan_percentage: Number(value.max_loan_percentage),
          suggested_monthly_rate: Number(value.suggested_monthly_rate),
          late_daily_rate: Number(value.late_daily_rate),
          late_fee_cap_percent: Number(value.late_fee_cap_percent),
          auction_after_days: Number(value.auction_after_days),
          description: value.description || undefined,
        };

        const editing = this.editing_type();

        if (editing) {
          await this.service.update(editing.id, payload);
        } else {
          await this.service.create(payload);
        }

        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Tipo guardado.', type: 'success' });
      } catch (error) {
        this.type_error.set(api_message(error, 'No se pudo guardar el tipo.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected toggle_type = async (type: guarantee_type): Promise<void> => {
    try {
      await this.service.toggle(type.id);
      await this.load();
      this.toast.show({ message: 'Estado actualizado.', type: 'success' });
    } catch {
      return;
    }
  };

  protected open_create_rate = async (type: guarantee_type): Promise<void> => {
    this.rate_type.set(type);
    this.editing_rate.set(null);
    this.rate_model.set({ ...empty_rate });
    this.rate_error.set(null);

    await this.modal.open_with_content({
      template: this.rate_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected open_edit_rate = async (
    type: guarantee_type,
    rate: guarantee_type_rate,
  ): Promise<void> => {
    this.rate_type.set(type);
    this.editing_rate.set(rate);
    this.rate_model.set({
      min_months: String(rate.min_months),
      max_months: String(rate.max_months),
      monthly_rate: String(rate.monthly_rate),
    });
    this.rate_error.set(null);

    await this.modal.open_with_content({
      template: this.rate_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected submit_rate = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    if (this.is_loading()) return;

    const type = this.rate_type();

    if (!type) return;

    this.rate_error.set(null);

    await submit(this.rate_form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.rate_model();
        const payload: rate_payload = {
          min_months: Number(value.min_months),
          max_months: Number(value.max_months),
          monthly_rate: Number(value.monthly_rate),
        };

        const editing = this.editing_rate();

        if (editing) {
          await this.service.update_rate(type.id, editing.id, payload);
        } else {
          await this.service.add_rate(type.id, payload);
        }

        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Tramo guardado.', type: 'success' });
      } catch (error) {
        this.rate_error.set(api_message(error, 'No se pudo guardar el tramo.'));
      } finally {
        this.is_loading.set(false);
      }
    });
  };

  protected ask_remove_type = async (type: guarantee_type): Promise<void> => {
    this.removing.set({ kind: 'type', type });
    this.confirm_error.set(null);

    await this.modal.open_with_content({
      template: this.confirm_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected ask_remove_rate = async (
    type: guarantee_type,
    rate: guarantee_type_rate,
  ): Promise<void> => {
    this.removing.set({ kind: 'rate', type, rate });
    this.confirm_error.set(null);

    await this.modal.open_with_content({
      template: this.confirm_modal(),
      size: 'sm',
      closable: true,
    });
  };

  protected confirm_remove = async (): Promise<void> => {
    const target = this.removing();

    if (!target) return;

    try {
      if (target.kind === 'type') {
        await this.service.remove(target.type.id);
      } else {
        await this.service.remove_rate(target.type.id, target.rate.id);
      }

      this.modal.close();
      await this.load();
      this.toast.show({ message: 'Registro dado de baja.', type: 'success' });
    } catch (error) {
      this.confirm_error.set(api_message(error, 'No se pudo dar de baja el registro.'));
    }
  };

  protected close_modal(): void {
    this.modal.close();
  }
}
