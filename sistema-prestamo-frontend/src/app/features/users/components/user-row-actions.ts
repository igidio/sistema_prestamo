import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { user_row } from '../services/users.service';

@Component({
  selector: 'user-row-actions',
  imports: [UiButton],
  template: `
    <div class="flex gap-1">
      <ui-button size="sm" variant="ghost" icon="edit" aria-label="Editar" (click)="edit()" />
      <ui-button
        size="sm"
        variant="ghost"
        [icon]="user().deactivated_at ? 'user_check' : 'user_off'"
        [attr.aria-label]="user().deactivated_at ? 'Reactivar' : 'Desactivar'"
        (click)="toggle()"
      />
      <ui-button
        size="sm"
        variant="ghost"
        icon="trash"
        aria-label="Dar de baja"
        (click)="remove()"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserRowActions {
  user = input.required<user_row>();
  on_edit = input.required<(user: user_row) => void>();
  on_toggle = input.required<(user: user_row) => void>();
  on_remove = input.required<(user: user_row) => void>();

  protected edit(): void {
    this.on_edit()(this.user());
  }

  protected toggle(): void {
    this.on_toggle()(this.user());
  }

  protected remove(): void {
    this.on_remove()(this.user());
  }
}
