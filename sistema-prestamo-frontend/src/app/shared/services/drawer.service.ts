import { Injectable, signal, TemplateRef } from '@angular/core';

export type DrawerSide = 'start' | 'end';

@Injectable({
    providedIn: 'root',
})
export class DrawerService {
    is_open = signal(false);
    side = signal<DrawerSide>('start');
    content_template = signal<TemplateRef<any> | null>(null);

    private _on_show_callback: (() => void) | null = null;
    private _on_hide_callback: (() => void) | null = null;
    private _on_toggle_callback: (() => void) | null = null;

    set_content(template: TemplateRef<any>): void {
        this.content_template.set(template);
    }

    configure(config: {
        side?: DrawerSide;
        on_show?: () => void;
        on_hide?: () => void;
        on_toggle?: () => void;
    }): void {
        if (config.side !== undefined) this.side.set(config.side);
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
        this.is_open.set(true);
        this._on_show_callback?.();
        this._on_toggle_callback?.();
    }

    close(): void {
        this.is_open.set(false);
        this._on_hide_callback?.();
        this._on_toggle_callback?.();
    }

    toggle(): void {
        if (this.is_open()) {
            this.close();
        } else {
            this.open();
        }
    }

    open_with_content(config: {
        template: TemplateRef<any>;
        side?: DrawerSide;
    }): void {
        if (config.side !== undefined) this.side.set(config.side);
        this.set_content(config.template);
        this.open();
    }
}
