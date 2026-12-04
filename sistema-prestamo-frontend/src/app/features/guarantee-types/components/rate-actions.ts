import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  TableActions,
  type TableAction,
} from '../../../shared/components/table-actions/table-actions';
import type { guarantee_type_rate } from '../services/guarantee-types.service';

@Component({
  selector: 'rate-actions',
  imports: [TableActions],
  template: ` <table-actions [idbutton]="'rate-' + rate().id" [actions]="actions()" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RateActions {
  rate = input.required<guarantee_type_rate>();
  can_write = input<boolean>(false);
  on_edit = input.required<(rate: guarantee_type_rate) => void>();
  on_remove = input.required<(rate: guarantee_type_rate) => void>();

  protected readonly actions = computed<TableAction[]>(() => {
    if (!this.can_write()) return [];

    const rate = this.rate();

    return [
      { label: 'Editar tramo', icon: 'edit', on_click: () => this.on_edit()(rate) },
      {
        label: 'Anular tramo',
        icon: 'trash',
        danger: true,
        on_click: () => this.on_remove()(rate),
      },
    ];
  });
}
