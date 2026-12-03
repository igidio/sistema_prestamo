import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UiBadge } from '../../../shared/ui/ui-badge/ui-badge';
import type { custody_status } from '../services/collaterals.service';

const labels: Record<custody_status, string> = {
  in_custody: 'En custodia',
  returned: 'Devuelta',
  in_auction: 'En remate',
  auctioned: 'Rematada',
};

const variants: Record<custody_status, 'success' | 'neutral' | 'warning' | 'error'> = {
  in_custody: 'success',
  returned: 'neutral',
  in_auction: 'warning',
  auctioned: 'error',
};

@Component({
  selector: 'collateral-status-badge',
  imports: [UiBadge],
  template: `<ui-badge [label]="label()" [variant]="variant()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollateralStatusBadge {
  status = input.required<custody_status>();
  protected readonly label = computed(() => labels[this.status()]);
  protected readonly variant = computed(() => variants[this.status()]);
}
