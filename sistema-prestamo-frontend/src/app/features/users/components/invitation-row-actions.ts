import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  TableActions,
  type TableAction,
} from '../../../shared/components/table-actions/table-actions';
import type { invitation_row } from '../services/users.service';

@Component({
  selector: 'invitation-row-actions',
  imports: [TableActions],
  template: `
    <table-actions [idbutton]="'invitation-' + invitation().id" [actions]="actions()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvitationRowActions {
  invitation = input.required<invitation_row>();
  on_revoke = input.required<(invitation: invitation_row) => void>();

  protected readonly actions = computed<TableAction[]>(() => {
    const invitation = this.invitation();

    if (invitation.status !== 'pending') return [];

    return [
      {
        label: 'Anular invitación',
        icon: 'trash',
        danger: true,
        on_click: () => this.on_revoke()(invitation),
      },
    ];
  });
}
