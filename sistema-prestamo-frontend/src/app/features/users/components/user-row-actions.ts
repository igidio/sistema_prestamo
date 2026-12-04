import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  TableActions,
  type TableAction,
} from '../../../shared/components/table-actions/table-actions';
import type { user_row } from '../services/users.service';

@Component({
  selector: 'user-row-actions',
  imports: [TableActions],
  template: ` <table-actions [idbutton]="'user-' + user().id" [actions]="actions()" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserRowActions {
  user = input.required<user_row>();
  on_edit = input.required<(user: user_row) => void>();
  on_toggle = input.required<(user: user_row) => void>();
  on_remove = input.required<(user: user_row) => void>();

  protected readonly actions = computed<TableAction[]>(() => {
    const user = this.user();

    return [
      { label: 'Editar', icon: 'edit', on_click: () => this.on_edit()(user) },
      {
        label: user.deactivated_at ? 'Reactivar' : 'Desactivar',
        icon: user.deactivated_at ? 'user_check' : 'user_off',
        on_click: () => this.on_toggle()(user),
      },
      {
        label: 'Dar de baja',
        icon: 'trash',
        danger: true,
        on_click: () => this.on_remove()(user),
      },
    ];
  });
}
