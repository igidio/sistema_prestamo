import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  TableActions,
  type TableAction,
} from '../../../shared/components/table-actions/table-actions';
import type { guarantee_type } from '../services/guarantee-types.service';

@Component({
  selector: 'type-actions',
  imports: [TableActions],
  template: ` <table-actions [idbutton]="'type-' + type().id" [actions]="actions()" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypeActions {
  type = input.required<guarantee_type>();
  can_write = input<boolean>(false);
  on_edit = input.required<(type: guarantee_type) => void>();
  on_add_rate = input.required<(type: guarantee_type) => void>();
  on_toggle = input.required<(type: guarantee_type) => void>();
  on_remove = input.required<(type: guarantee_type) => void>();

  protected readonly actions = computed<TableAction[]>(() => {
    if (!this.can_write()) return [];

    const type = this.type();

    return [
      { label: 'Editar', icon: 'edit', on_click: () => this.on_edit()(type) },
      { label: 'Agregar tramo', icon: 'layers', on_click: () => this.on_add_rate()(type) },
      {
        label: type.status === 'active' ? 'Deshabilitar' : 'Habilitar',
        icon: type.status === 'active' ? 'power' : 'check',
        on_click: () => this.on_toggle()(type),
      },
      {
        label: 'Dar de baja',
        icon: 'trash',
        danger: true,
        on_click: () => this.on_remove()(type),
      },
    ];
  });
}
