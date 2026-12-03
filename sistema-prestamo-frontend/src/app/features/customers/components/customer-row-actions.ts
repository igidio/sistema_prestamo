import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { customer_row } from '../services/customers.service';

@Component({
  selector: 'customer-row-actions',
  imports: [UiButton],
  template: `
    <div class="flex gap-1">
      <ui-button size="sm" variant="ghost" icon="eye" aria-label="Ver ficha" (click)="view()" />
      @if (can_edit()) {
        <ui-button size="sm" variant="ghost" icon="edit" aria-label="Editar" (click)="edit()" />
      }
      @if (can_admin()) {
        <ui-button
          size="sm"
          variant="ghost"
          [icon]="customer().deactivated_at ? 'user_check' : 'user_off'"
          [attr.aria-label]="customer().deactivated_at ? 'Reactivar' : 'Desactivar'"
          (click)="toggle()"
        />
        <ui-button
          size="sm"
          variant="ghost"
          icon="trash"
          aria-label="Dar de baja"
          (click)="remove()"
        />
      }
    </div>
  `,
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

  protected view(): void {
    this.on_view()(this.customer());
  }

  protected edit(): void {
    this.on_edit()(this.customer());
  }

  protected toggle(): void {
    this.on_toggle()(this.customer());
  }

  protected remove(): void {
    this.on_remove()(this.customer());
  }
}
