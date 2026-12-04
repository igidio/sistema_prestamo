import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  TableActions,
  type TableAction,
} from '../../../shared/components/table-actions/table-actions';
import type { collateral_row } from '../services/collaterals.service';

@Component({
  selector: 'collateral-row-actions',
  imports: [TableActions],
  template: `
    <table-actions [idbutton]="'collateral-' + collateral().id" [actions]="actions()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollateralRowActions {
  collateral = input.required<collateral_row>();
  on_view = input.required<(collateral: collateral_row) => void>();

  protected readonly actions = computed<TableAction[]>(() => [
    { label: 'Ver detalle', icon: 'eye', on_click: () => this.on_view()(this.collateral()) },
  ]);
}
