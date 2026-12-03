import { Component, input } from '@angular/core';
import type { UiColors } from '../ui-types';
import { ui_loading_types, ui_loading_sizes, type UiLoadingTypes, type UiLoadingSizes } from './ui-loading-properties';

@Component({
    selector: 'ui-loading',
    templateUrl: './ui-loading.html',
    imports: [],
})
export class UiLoading {
    type = input<UiLoadingTypes>('spinner');
    size = input<UiLoadingSizes>('md');
    color = input<UiColors | null>(null);

    protected get loading_classes(): string {
        const classes = ['loading'];
        classes.push(ui_loading_types[this.type()].class);
        classes.push(ui_loading_sizes[this.size()].class);
        const color_value = this.color();
        if (color_value) {
            classes.push(`text-${color_value}`);
        }
        return classes.filter(Boolean).join(' ');
    }
}
