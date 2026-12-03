import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { customer_reference } from '../services/customers.service';

@Component({
  selector: 'reference-actions',
  imports: [UiButton],
  template: `
    @if (can_edit()) {
      <div class="flex gap-1">
        <ui-button
          size="sm"
          variant="ghost"
          icon="edit"
          aria-label="Editar referencia"
          (click)="edit()"
        />
        <ui-button
          size="sm"
          variant="ghost"
          [icon]="reference().deactivated_at ? 'user_check' : 'user_off'"
          [attr.aria-label]="reference().deactivated_at ? 'Reactivar' : 'Desactivar'"
          (click)="toggle()"
        />
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReferenceActions {
  reference = input.required<customer_reference>();
  can_edit = input<boolean>(false);
  on_edit = input.required<(reference: customer_reference) => void>();
  on_toggle = input.required<(reference: customer_reference) => void>();

  protected edit(): void {
    this.on_edit()(this.reference());
  }

  protected toggle(): void {
    this.on_toggle()(this.reference());
  }
}
