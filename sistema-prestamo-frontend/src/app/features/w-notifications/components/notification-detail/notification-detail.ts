import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ApiError } from '../../../../core/interfaces/session.interface';
import { SessionService } from '../../../../core/services/session.service';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { DrawerService } from '../../../../shared/services/drawer.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { NotificationStatusBadge } from '../notification-status-badge';
import {
  WhatsappNotificationsService,
  type notification_detail,
  type notification_event,
  type notification_mode,
} from '../../services/whatsapp-notifications.service';

const event_labels: Record<notification_event, string> = {
  loan_granted: 'Préstamo otorgado',
  payment_registered: 'Pago registrado',
  due_reminder: 'Recordatorio de vencimiento',
  overdue_notice: 'Aviso de atraso',
};

const mode_labels: Record<notification_mode, string> = {
  wa_me: 'wa.me',
  cloud_api: 'Cloud API',
  twilio: 'Twilio',
};

const api_message = (error: unknown, fallback: string) => {
  const api_error = (error as { error?: ApiError }).error;

  return api_error?.message ?? fallback;
};

@Component({
  selector: 'notification-detail',
  imports: [
    DateDdMmYyyyPipe,
    RouterLink,
    UiAlert,
    UiButton,
    UiCard,
    UiIcon,
    NotificationStatusBadge,
  ],
  templateUrl: './notification-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationDetail {
  id = input.required<number>();
  changed = output<void>();

  private service = inject(WhatsappNotificationsService);
  private session = inject(SessionService);
  private drawer = inject(DrawerService);
  private toast = inject(ToastService);

  protected readonly notification = signal<notification_detail | null>(null);
  protected readonly is_loading = signal(false);
  protected readonly is_saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly can_admin = computed(() => this.session.has_role(['admin']));

  constructor() {
    effect(() => {
      const id = this.id();

      if (id) void this.load(id);
    });
  }

  protected event_label(event: notification_event): string {
    return event_labels[event];
  }

  protected mode_label(mode: notification_mode): string {
    return mode_labels[mode];
  }

  protected close(): void {
    this.drawer.close();
  }

  protected async open_whatsapp(): Promise<void> {
    const current = this.notification();

    if (!current) return;

    this.is_saving.set(true);

    try {
      const updated = await this.service.open(current.id);
      this.notification.set(updated);
      window.open(updated.link, '_blank', 'noopener,noreferrer');
      this.changed.emit();
    } catch (error) {
      this.error.set(api_message(error, 'No se pudo abrir WhatsApp.'));
    } finally {
      this.is_saving.set(false);
    }
  }

  protected async cancel(): Promise<void> {
    const current = this.notification();

    if (!current || this.is_saving()) return;

    this.is_saving.set(true);

    try {
      const updated = await this.service.cancel(current.id);
      this.notification.set(updated);
      this.changed.emit();
      this.toast.show({ message: 'Notificación cancelada.', type: 'success' });
    } catch (error) {
      this.error.set(api_message(error, 'No se pudo cancelar la notificación.'));
    } finally {
      this.is_saving.set(false);
    }
  }

  protected async resend(): Promise<void> {
    const current = this.notification();

    if (!current || this.is_saving()) return;

    this.is_saving.set(true);

    try {
      const updated = await this.service.resend(current.id);
      this.notification.set(updated);
      this.changed.emit();
      this.toast.show({ message: 'Notificación reenviada.', type: 'success' });
    } catch (error) {
      this.error.set(api_message(error, 'No se pudo reenviar la notificación.'));
    } finally {
      this.is_saving.set(false);
    }
  }

  private async load(id: number): Promise<void> {
    this.is_loading.set(true);
    this.error.set(null);

    try {
      this.notification.set(await this.service.get(id));
    } catch (error) {
      this.notification.set(null);
      this.error.set(api_message(error, 'No se pudo cargar la notificación.'));
    } finally {
      this.is_loading.set(false);
    }
  }
}
