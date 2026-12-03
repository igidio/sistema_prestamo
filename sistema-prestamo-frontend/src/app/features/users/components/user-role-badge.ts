import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { user_role } from '../../../core/interfaces/session.interface';
import type { UiColors } from '../../../shared/ui/ui-types';
import { UiBadge } from '../../../shared/ui/ui-badge/ui-badge';

const labels: Record<user_role, string> = {
  admin: 'Administrador',
  advisor: 'Asesor',
  cashier: 'Cajero',
};

const variants: Record<user_role, UiColors> = {
  admin: 'primary',
  advisor: 'info',
  cashier: 'neutral',
};

@Component({
  selector: 'user-role-badge',
  imports: [UiBadge],
  template: `<ui-badge [label]="label()" [variant]="variant()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserRoleBadge {
  role = input.required<user_role>();
  protected readonly label = computed(() => labels[this.role()]);
  protected readonly variant = computed(() => variants[this.role()]);
}
