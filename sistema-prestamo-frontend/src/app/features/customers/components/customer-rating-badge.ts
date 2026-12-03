import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UiBadge } from '../../../shared/ui/ui-badge/ui-badge';
import type { credit_rating } from '../services/customers.service';

const labels: Record<credit_rating, string> = {
  no_history: 'Sin historial',
  on_time: 'Puntual',
  with_delay: 'Con atrasos',
  delinquent: 'Moroso',
};

const variants: Record<credit_rating, 'neutral' | 'success' | 'warning' | 'error'> = {
  no_history: 'neutral',
  on_time: 'success',
  with_delay: 'warning',
  delinquent: 'error',
};

@Component({
  selector: 'customer-rating-badge',
  imports: [UiBadge],
  template: `<ui-badge [label]="label()" [variant]="variant()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerRatingBadge {
  rating = input.required<credit_rating>();
  protected readonly label = computed(() => labels[this.rating()]);
  protected readonly variant = computed(() => variants[this.rating()]);
}
