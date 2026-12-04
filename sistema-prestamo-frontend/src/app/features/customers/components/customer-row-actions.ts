import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  TableActions,
  type TableAction,
} from '../../../shared/components/table-actions/table-actions';
import type { customer_row } from '../services/customers.service';

@Component({
  selector: 'customer-row-actions',
  imports: [TableActions],
  template: ` <table-actions [idbutton]="'customer-' + customer().id" [actions]="actions()" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerRowActions {
  customer = input.required<customer_row>();
  can_edit = input<boolean>(false);
  can_admin = input<boolean>(false);
  on_view = input.required<(customer: customer_row) => void>();
  on_edit = input.required<(customer: customer_row) => void>();
  on_toggle = input.required<(customer: customer_row) => void>();
  on_remove = input.required<(customer: customer_row) => void>();

  protected readonly actions = computed<TableAction[]>(() => {
    const customer = this.customer();
    const actions: TableAction[] = [
      { label: 'Ver ficha', icon: 'eye', on_click: () => this.on_view()(customer) },
    ];

    if (this.can_edit()) {
      actions.push({ label: 'Editar', icon: 'edit', on_click: () => this.on_edit()(customer) });
    }

    if (this.can_admin()) {
      actions.push({
        label: customer.deactivated_at ? 'Reactivar' : 'Desactivar',
        icon: customer.deactivated_at ? 'user_check' : 'user_off',
        on_click: () => this.on_toggle()(customer),
      });
      actions.push({
        label: 'Dar de baja',
        icon: 'trash',
        danger: true,
        on_click: () => this.on_remove()(customer),
      });
    }

    return actions;
  });
}
