import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { collateral_row } from '../services/collaterals.service';

@Component({
  selector: 'collateral-row-actions',
  imports: [UiButton],
  template: `
    <ui-button size="sm" variant="ghost" icon="eye" aria-label="Ver garantía" (click)="view()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollateralRowActions {
  collateral = input.required<collateral_row>();
  on_view = input.required<(collateral: collateral_row) => void>();

  protected view(): void {
    this.on_view()(this.collateral());
  }
}
