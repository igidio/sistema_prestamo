import { Component, input, booleanAttribute, inject, signal } from '@angular/core';
import { UiButton } from '../../ui/ui-button/ui-button';
import type { ComponentInputs } from '../../ui/component-inputs';
import { DrawerService } from '../../services/drawer.service';

export type DrawerFormButton = ComponentInputs<UiButton> & {
  action?: () => void | Promise<void>;
};

@Component({
  selector: 'drawer-form',
  imports: [UiButton],
  templateUrl: './drawer-form.html',
})
export class DrawerForm {
  drawer_service = inject(DrawerService);

  closable = input(true, { transform: booleanAttribute });
  title = input<string>('');
  buttons = input<DrawerFormButton[]>([]);
  show_footer = input(true, { transform: booleanAttribute });

  protected buttons_disabled = signal(false);

  protected async on_button_click(action?: () => void | Promise<void>): Promise<void> {
    if (!action) return;
    this.buttons_disabled.set(true);
    try {
      await Promise.resolve(action());
    } finally {
      this.buttons_disabled.set(false);
    }
  }
}
