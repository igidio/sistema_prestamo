import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { notification_row } from '../services/whatsapp-notifications.service';

@Component({
  selector: 'notification-row-actions',
  imports: [UiButton],
  template: `
    <ui-button
      size="sm"
      variant="ghost"
      icon="eye"
      aria-label="Ver notificación"
      (click)="view()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationRowActions {
  notification = input.required<notification_row>();
  on_view = input.required<(notification: notification_row) => void>();

  protected view(): void {
    this.on_view()(this.notification());
  }
}
