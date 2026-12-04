import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  TableActions,
  type TableAction,
} from '../../../shared/components/table-actions/table-actions';
import type { loan_row } from '../services/loans.service';

@Component({
  selector: 'loan-row-actions',
  imports: [TableActions],
  template: ` <table-actions [idbutton]="'loan-' + loan().id" [actions]="actions()" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanRowActions {
  loan = input.required<loan_row>();
  on_view = input.required<(loan: loan_row) => void>();

  protected readonly actions = computed<TableAction[]>(() => [
    { label: 'Ver detalle', icon: 'eye', on_click: () => this.on_view()(this.loan()) },
  ]);
}
