import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { loan_row } from '../services/loans.service';

@Component({
  selector: 'loan-row-actions',
  imports: [UiButton],
  template: `
    <ui-button size="sm" variant="ghost" icon="eye" aria-label="Ver préstamo" (click)="view()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanRowActions {
  loan = input.required<loan_row>();
  on_view = input.required<(loan: loan_row) => void>();

  protected view(): void {
    this.on_view()(this.loan());
  }
}
