import { Component, input } from '@angular/core';
import { ui_aura_sizes, type UiAuraSizes, ui_aura_types, type UiAuraTypes } from './ui-aura-properties';

@Component({
    selector: 'ui-aura',
    templateUrl: './ui-aura.html',
})
export class UiAura {
    type = input<UiAuraTypes | null>(null);
    size = input<UiAuraSizes>('md');
    _class = input<string | null>(null);

    protected get aura_classes(): string {
        const classes = ['aura'];
        classes.push(ui_aura_sizes[this.size()].class);

        const type_mod = this.type();
        if (type_mod) {
            classes.push(ui_aura_types[type_mod].class);
        }

        const custom_class = this._class();
        if (custom_class) {
            classes.push(custom_class);
        }

        return classes.filter(Boolean).join(' ');
    }
}
