import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UiBadge } from '../../../shared/ui/ui-badge/ui-badge';
import type { notification_status } from '../services/whatsapp-notifications.service';

const labels: Record<notification_status, string> = {
  pending: 'Pendiente',
  sent: 'Enviado',
  failed: 'Fallido',
  cancelled: 'Cancelado',
};

const variants: Record<notification_status, 'warning' | 'success' | 'error' | 'neutral'> = {
  pending: 'warning',
  sent: 'success',
  failed: 'error',
  cancelled: 'neutral',
};

@Component({
  selector: 'notification-status-badge',
  imports: [UiBadge],
  template: `<ui-badge [label]="label()" [variant]="variant()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationStatusBadge {
  status = input.required<notification_status>();
  protected readonly label = computed(() => labels[this.status()]);
  protected readonly variant = computed(() => variants[this.status()]);
}
