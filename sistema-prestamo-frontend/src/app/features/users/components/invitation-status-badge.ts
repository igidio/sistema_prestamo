import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UiBadge } from '../../../shared/ui/ui-badge/ui-badge';
import type { invitation_row } from '../services/users.service';

const labels: Record<invitation_row['status'], string> = {
  pending: 'Pendiente',
  used: 'Usada',
  revoked: 'Anulada',
  expired: 'Vencida',
};

const variants: Record<invitation_row['status'], 'success' | 'warning' | 'error' | 'neutral'> = {
  pending: 'warning',
  used: 'success',
  revoked: 'error',
  expired: 'neutral',
};

@Component({
  selector: 'invitation-status-badge',
  imports: [UiBadge],
  template: `<ui-badge [label]="label()" [variant]="variant()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvitationStatusBadge {
  status = input.required<invitation_row['status']>();
  protected readonly label = computed(() => labels[this.status()]);
  protected readonly variant = computed(() => variants[this.status()]);
}
