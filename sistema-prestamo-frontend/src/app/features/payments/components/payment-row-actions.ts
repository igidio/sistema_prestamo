import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { payment_row } from '../services/payments.service';

@Component({
  selector: 'payment-row-actions',
  imports: [UiButton],
  template: `
    <ui-button size="sm" variant="ghost" icon="eye" aria-label="Ver recibo" (click)="view()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentRowActions {
  payment = input.required<payment_row>();
  on_view = input.required<(payment: payment_row) => void>();

  protected view(): void {
    this.on_view()(this.payment());
  }
}
