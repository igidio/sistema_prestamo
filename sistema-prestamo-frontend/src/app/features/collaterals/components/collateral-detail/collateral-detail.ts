import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { form, required, submit } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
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
import { UiInputfile } from '../../../../shared/ui/ui-inputfile/ui-inputfile';
import { CollateralStatusBadge } from '../collateral-status-badge';
import {
  CollateralsService,
  type collateral_photo,
  type collateral_row,
} from '../../services/collaterals.service';

const serial_labels: Record<string, string> = {
  vehicle: 'Placa',
  mobile: 'IMEI',
  laptop: 'Serie',
  other: 'Identificación',
};

const api_message = (error: unknown, fallback: string) => {
  const api_error = (error as { error?: ApiError }).error;

  return api_error?.message ?? fallback;
};

@Component({
  selector: 'collateral-detail',
  imports: [
    CurrencyBsPipe,
    DateDdMmYyyyPipe,
    RouterLink,
    UiAlert,
    UiButton,
    UiCard,
    UiField,
    UiIcon,
    UiInput,
    UiInputfile,
    CollateralStatusBadge,
  ],
  templateUrl: './collateral-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollateralDetail {
  id = input.required<number>();
  changed = output<void>();

  private service = inject(CollateralsService);
  private session = inject(SessionService);
  private drawer = inject(DrawerService);
  private modal = inject(ModalService);
  private toast = inject(ToastService);

  protected readonly collateral = signal<collateral_row | null>(null);
  protected readonly is_loading = signal(false);
  protected readonly is_saving = signal(false);
  protected readonly form_error = signal<string | null>(null);

  protected readonly can_edit = computed(() => {
    const status = this.collateral()?.custody_status;
    return (
      this.session.has_role(['admin', 'advisor']) && status !== 'returned' && status !== 'auctioned'
    );
  });
  protected readonly can_return = computed(() => {
    const item = this.collateral();
    return (
      this.session.has_role(['admin', 'cashier']) &&
      (item?.custody_status === 'in_custody' || item?.custody_status === 'in_auction') &&
      item?.balance === 0
    );
  });
  protected readonly can_start_auction = computed(
    () =>
      this.session.has_role(['admin']) &&
      this.collateral()?.custody_status === 'in_custody' &&
      this.collateral()?.loan_status === 'active',
  );
  protected readonly can_finish_auction = computed(
    () => this.session.has_role(['admin']) && this.collateral()?.custody_status === 'in_auction',
  );
  protected readonly return_blocked = computed(() => {
    const item = this.collateral();

    return (
      (item?.custody_status === 'in_custody' || item?.custody_status === 'in_auction') &&
      (item?.balance ?? 0) > 0
    );
  });

  protected readonly edit_model = signal({
    description: '',
    brand: '',
    model: '',
    location: '',
    appraised_value: '',
    condition_notes: '',
  });
  protected readonly edit_form = form(this.edit_model, (path) => {
    required(path.description, { message: 'Ingresa la descripción.' });
    required(path.location, { message: 'Ingresa la ubicación.' });
  });

  protected readonly edit_modal = viewChild.required('edit_modal', {
    read: TemplateRef,
  });
  protected readonly return_modal = viewChild.required('return_modal', {
    read: TemplateRef,
  });
  protected readonly auction_modal = viewChild.required('auction_modal', {
    read: TemplateRef,
  });

  constructor() {
    effect(() => {
      const id = this.id();

      if (id) void this.load(id);
    });
  }

  protected photo_url(path: string): string {
    return this.service.photo_url(path);
  }

  protected serial_label(kind: string | null): string {
    return kind ? (serial_labels[kind] ?? kind) : 'Serie';
  }

  protected close(): void {
    this.drawer.close();
  }

  protected open_edit(): void {
    const item = this.collateral();

    if (!item) return;

    this.edit_model.set({
      description: item.description,
      brand: item.brand ?? '',
      model: item.model ?? '',
      location: item.location,
      appraised_value: item.appraised_value.toFixed(2),
      condition_notes: item.condition_notes ?? '',
    });
    this.form_error.set(null);

    void this.modal.open_with_content({
      template: this.edit_modal(),
      size: 'md',
      closable: true,
    });
  }

  protected submit_edit = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const item = this.collateral();

    if (!item || this.is_saving()) return;

    this.form_error.set(null);

    await submit(this.edit_form, async () => {
      this.is_saving.set(true);

      try {
        const value = this.edit_model();

        await this.service.update(item.id, {
          description: value.description,
          brand: value.brand || undefined,
          model: value.model || undefined,
          location: value.location,
          appraised_value: Number(value.appraised_value),
          condition_notes: value.condition_notes || undefined,
        });

        this.modal.close();
        await this.load(item.id);
        this.changed.emit();
        this.toast.show({ message: 'Garantía actualizada.', type: 'success' });
      } catch (error) {
        this.form_error.set(api_message(error, 'No se pudo actualizar la garantía.'));
      } finally {
        this.is_saving.set(false);
      }
    });
  };

  protected on_photo(file: File | null): void {
    const item = this.collateral();

    if (!item || !file) return;

    this.upload(item.id, file);
  }

  protected remove_photo(photo: collateral_photo): void {
    const item = this.collateral();

    if (!item) return;

    this.remove(item.id, photo.id);
  }

  protected open_return(): void {
    this.form_error.set(null);
    void this.modal.open_with_content({
      template: this.return_modal(),
      size: 'sm',
      closable: true,
    });
  }

  protected submit_return = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const item = this.collateral();

    if (!item || this.is_saving()) return;

    this.is_saving.set(true);

    try {
      await this.service.return_collateral(item.id);
      this.modal.close();
      await this.load(item.id);
      this.changed.emit();
      this.toast.show({ message: 'Garantía devuelta.', type: 'success' });
    } catch (error) {
      this.form_error.set(api_message(error, 'No se pudo devolver la garantía.'));
    } finally {
      this.is_saving.set(false);
    }
  };

  protected open_auction(): void {
    this.form_error.set(null);
    void this.modal.open_with_content({
      template: this.auction_modal(),
      size: 'sm',
      closable: true,
    });
  }

  protected submit_auction = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();

    const item = this.collateral();

    if (!item || this.is_saving()) return;

    this.is_saving.set(true);

    try {
      await this.service.auction(
        item.id,
        item.custody_status === 'in_custody' ? 'start' : 'auctioned',
      );
      this.modal.close();
      await this.load(item.id);
      this.changed.emit();
      this.toast.show({ message: 'Remate actualizado.', type: 'success' });
    } catch (error) {
      this.form_error.set(api_message(error, 'No se pudo actualizar el remate.'));
    } finally {
      this.is_saving.set(false);
    }
  };

  private async load(id: number): Promise<void> {
    this.is_loading.set(true);
    this.form_error.set(null);

    try {
      this.collateral.set(await this.service.get(id));
    } catch (error) {
      this.collateral.set(null);
      this.form_error.set(api_message(error, 'No se pudo cargar la garantía.'));
    } finally {
      this.is_loading.set(false);
    }
  }

  private async upload(id: number, file: File): Promise<void> {
    this.is_saving.set(true);

    try {
      await this.service.add_photo(id, file);
      await this.load(id);
      this.changed.emit();
      this.toast.show({ message: 'Foto agregada.', type: 'success' });
    } catch (error) {
      this.form_error.set(api_message(error, 'No se pudo subir la foto.'));
    } finally {
      this.is_saving.set(false);
    }
  }

  private async remove(id: number, photo_id: number): Promise<void> {
    this.is_saving.set(true);

    try {
      await this.service.remove_photo(id, photo_id);
      await this.load(id);
      this.changed.emit();
      this.toast.show({ message: 'Foto eliminada.', type: 'success' });
    } catch (error) {
      this.form_error.set(api_message(error, 'No se pudo eliminar la foto.'));
    } finally {
      this.is_saving.set(false);
    }
  }
}
