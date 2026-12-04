import { Component, input, booleanAttribute, inject, signal } from '@angular/core';
import { UiButton } from '../../ui/ui-button/ui-button';
import type { ComponentInputs } from '../../ui/component-inputs';
import { ModalService } from '../../services/modal.service';

export type ModalFormButton = ComponentInputs<UiButton> & {
  action?: () => void | Promise<void>;
};

@Component({
  selector: 'modal-form',
  imports: [UiButton],
  templateUrl: './modal-form.html',
  styles: [
    `
      :host {
        display: contents;
      }
    `,
  ],
})
export class ModalForm {
  modal_service = inject(ModalService);

  closable = input(true, { transform: booleanAttribute });
  title = input<string>('');
  buttons = input<ModalFormButton[]>([]);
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
