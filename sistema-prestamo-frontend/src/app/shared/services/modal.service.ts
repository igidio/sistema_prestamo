import { Injectable, signal, TemplateRef } from '@angular/core';
import type { UiModalBackdrop, UiModalSize } from '../ui/ui-modal/ui-modal-properties';

interface ModalContentSection {
  template?: TemplateRef<any>;
}

interface ModalOptionsExtended {
  content?: ModalContentSection;
}

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  options = signal<ModalOptionsExtended>({});

  modal_el = signal<HTMLDialogElement | null>(null);

  backdrop = signal<UiModalBackdrop>('dynamic');
  closable = signal(false);
  size = signal<UiModalSize>('sm');

  is_open = signal(false);

  show_content = signal(false);

  private _on_show_callback: (() => void) | null = null;
  private _on_hide_callback: (() => void) | null = null;
  private _on_toggle_callback: (() => void) | null = null;

  set_element(el: HTMLDialogElement): void {
    this.modal_el.set(el);
    el.addEventListener('close', () => {
      this.is_open.set(false);
      this._on_hide_callback?.();
      this._on_toggle_callback?.();
    });
  }

  configure(config: {
    backdrop?: UiModalBackdrop;
    closable?: boolean;
    size?: UiModalSize;
    on_show?: () => void;
    on_hide?: () => void;
    on_toggle?: () => void;
  }): void {
    if (config.backdrop !== undefined) this.backdrop.set(config.backdrop);
    if (config.closable !== undefined) this.closable.set(config.closable);
    if (config.size !== undefined) this.size.set(config.size);
    if (config.on_show !== undefined) this._on_show_callback = config.on_show;
    if (config.on_hide !== undefined) this._on_hide_callback = config.on_hide;
    if (config.on_toggle !== undefined) this._on_toggle_callback = config.on_toggle;
  }

  on_show(callback: () => void): void {
    this._on_show_callback = callback;
  }

  on_hide(callback: () => void): void {
    this._on_hide_callback = callback;
  }

  on_toggle(callback: () => void): void {
    this._on_toggle_callback = callback;
  }

  open(): void {
    const el = this.modal_el();
    if (!el) return;
    el.showModal();
    this.is_open.set(true);
    this._on_show_callback?.();
    this._on_toggle_callback?.();
  }

  close(): void {
    const el = this.modal_el();
    if (!el) return;
    el.close();
  }

  toggle(): void {
    if (this.is_open()) {
      this.close();
    } else {
      this.open();
    }
  }

  is_visible(): boolean {
    return this.is_open();
  }

  async set_content(template: TemplateRef<any> | null): Promise<void> {
    this.options.update((options) => ({
      ...options,
      content: {
        template: template || undefined,
      },
    }));
    this.show_content.set(!!template);
    await new Promise((resolve) => setTimeout(resolve, 10));
  }

  async open_with_content(config: {
    template: TemplateRef<any>;
    backdrop?: UiModalBackdrop;
    closable?: boolean;
    size?: UiModalSize;
  }): Promise<void> {
    this.configure({
      backdrop: config.backdrop,
      closable: config.closable,
      size: config.size,
    });
    await this.set_content(config.template);
    this.open();
  }
}
