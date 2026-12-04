import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  TableActions,
  type TableAction,
} from '../../../shared/components/table-actions/table-actions';
import type { notification_row } from '../services/whatsapp-notifications.service';

@Component({
  selector: 'notification-row-actions',
  imports: [TableActions],
  template: `
    <table-actions [idbutton]="'notification-' + notification().id" [actions]="actions()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationRowActions {
  notification = input.required<notification_row>();
  on_view = input.required<(notification: notification_row) => void>();

  protected readonly actions = computed<TableAction[]>(() => [
    { label: 'Ver detalle', icon: 'eye', on_click: () => this.on_view()(this.notification()) },
  ]);
}
