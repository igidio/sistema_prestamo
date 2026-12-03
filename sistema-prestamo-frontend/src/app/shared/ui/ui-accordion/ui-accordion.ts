import { booleanAttribute, Component, contentChildren, input, model } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { UiAccordionItem } from '../ui-accordion-item/ui-accordion-item';
import { ui_accordion_arrows } from './ui-accordion-properties';

@Component({
    selector: 'ui-accordion',
    imports: [NgTemplateOutlet],
    templateUrl: './ui-accordion.html',
})
export class UiAccordion {
    readonly items = contentChildren(UiAccordionItem);

    value = model<string>('');
    name = input('ui-accordion');
    arrow_icon = input(false, { transform: booleanAttribute });
    join = input(false, { transform: booleanAttribute });

    protected get item_classes(): string {
        const classes = ['collapse', 'bg-base-100', 'border', 'border-base-300'];
        if (this.arrow_icon()) {
            classes.push(ui_accordion_arrows.arrow.class);
        }
        if (this.join()) {
            classes.push('join-item');
        }
        return classes.join(' ');
    }

    protected select(item_value: string): void {
        this.value.set(item_value);
    }
}
