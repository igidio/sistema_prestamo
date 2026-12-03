import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { invitation_row } from '../services/users.service';

@Component({
  selector: 'invitation-row-actions',
  imports: [UiButton],
  template: `
    @if (invitation().status === 'pending') {
      <ui-button size="sm" variant="ghost" icon="trash" label="Anular" (click)="revoke()" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvitationRowActions {
  invitation = input.required<invitation_row>();
  on_revoke = input.required<(invitation: invitation_row) => void>();

  protected revoke(): void {
    this.on_revoke()(this.invitation());
  }
}
