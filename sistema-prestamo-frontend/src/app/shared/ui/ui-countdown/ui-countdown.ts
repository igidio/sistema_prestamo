import { Component, input, booleanAttribute } from '@angular/core';
import type { UiCountdownLabelPosition } from './ui-countdown-properties';

@Component({
    selector: 'ui-countdown',
    templateUrl: './ui-countdown.html',
    imports: [],
})
export class UiCountdown {
    values = input<string[]>([]);
    labels = input<string[]>([]);
    colons = input(false, { transform: booleanAttribute });
    label_position = input<UiCountdownLabelPosition>('right');
    boxes = input(false, { transform: booleanAttribute });
    digits = input<number>(2);

    protected get item_classes(): string {
        if (this.label_position() === 'under') {
            return 'flex flex-col items-center';
        }
        return 'flex items-baseline gap-1';
    }
}
