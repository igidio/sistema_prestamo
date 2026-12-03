import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UiBadge } from '../../../shared/ui/ui-badge/ui-badge';
import type { loan_status } from '../services/loans.service';

const labels: Record<loan_status, string> = {
  active: 'Vigente',
  paid: 'Pagado',
  guarantee_executed: 'Garantía ejecutada',
};

const variants: Record<loan_status, 'success' | 'neutral' | 'error'> = {
  active: 'success',
  paid: 'neutral',
  guarantee_executed: 'error',
};

@Component({
  selector: 'loan-status-badge',
  imports: [UiBadge],
  template: `<ui-badge [label]="label()" [variant]="variant()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanStatusBadge {
  status = input.required<loan_status>();
  overdue = input<boolean>(false);
  protected readonly label = computed(() => (this.overdue() ? 'Vencido' : labels[this.status()]));
  protected readonly variant = computed(() => (this.overdue() ? 'error' : variants[this.status()]));
}
