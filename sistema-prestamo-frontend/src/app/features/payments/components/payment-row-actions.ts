import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  TableActions,
  type TableAction,
} from '../../../shared/components/table-actions/table-actions';
import type { payment_row } from '../services/payments.service';

@Component({
  selector: 'payment-row-actions',
  imports: [TableActions],
  template: ` <table-actions [idbutton]="'payment-' + payment().id" [actions]="actions()" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentRowActions {
  payment = input.required<payment_row>();
  on_view = input.required<(payment: payment_row) => void>();

  protected readonly actions = computed<TableAction[]>(() => [
    { label: 'Ver recibo', icon: 'eye', on_click: () => this.on_view()(this.payment()) },
  ]);
}
