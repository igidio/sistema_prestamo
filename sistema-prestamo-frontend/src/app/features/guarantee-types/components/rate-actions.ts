import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { guarantee_type_rate } from '../services/guarantee-types.service';

@Component({
  selector: 'rate-actions',
  imports: [UiButton],
  template: `
    @if (can_write()) {
      <div class="flex gap-1">
        <ui-button
          size="sm"
          variant="ghost"
          icon="edit"
          aria-label="Editar tramo"
          (click)="edit()"
        />
        <ui-button
          size="sm"
          variant="ghost"
          icon="trash"
          aria-label="Anular tramo"
          (click)="remove()"
        />
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RateActions {
  rate = input.required<guarantee_type_rate>();
  can_write = input<boolean>(false);
  on_edit = input.required<(rate: guarantee_type_rate) => void>();
  on_remove = input.required<(rate: guarantee_type_rate) => void>();

  protected edit(): void {
    this.on_edit()(this.rate());
  }

  protected remove(): void {
    this.on_remove()(this.rate());
  }
}
