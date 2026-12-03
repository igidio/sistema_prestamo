import { booleanAttribute, Component, contentChildren, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { UiCarouselItem } from '../ui-carousel-item/ui-carousel-item';
import { ui_carousel_snaps, type UiCarouselSnap } from './ui-carousel-properties';

@Component({
    selector: 'ui-carousel',
    imports: [NgTemplateOutlet],
    templateUrl: './ui-carousel.html',
})
export class UiCarousel {
    readonly items = contentChildren(UiCarouselItem);

    snap = input<UiCarouselSnap>('start');
    vertical = input(false, { transform: booleanAttribute });
    indicator = input(false, { transform: booleanAttribute });
    prevnext = input(false, { transform: booleanAttribute });

    protected get carousel_classes(): string {
        const classes = ['carousel'];

        const snap_class = ui_carousel_snaps[this.snap()].class;
        if (snap_class) classes.push(snap_class);

        if (this.vertical()) classes.push('carousel-vertical');

        if (this.indicator() || this.prevnext()) {
            classes.push('w-full');
        }

        return classes.join(' ');
    }

    protected item_id(index: number): string {
        return `carousel-slide-${index}`;
    }

    protected prev_index(index: number): number {
        return index === 0 ? this.items().length - 1 : index - 1;
    }

    protected next_index(index: number): number {
        return index === this.items().length - 1 ? 0 : index + 1;
    }
}
