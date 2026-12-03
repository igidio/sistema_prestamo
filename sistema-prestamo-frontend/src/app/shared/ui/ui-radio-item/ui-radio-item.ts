import { Component, inject, input } from '@angular/core';
import { RADIO_GROUP, type RadioGroupAccessor } from '../ui-radio/radio-context';

@Component({
    selector: 'ui-radio-item',
    templateUrl: './ui-radio-item.html',
})
export class UiRadioItem {
    value = input<any>(null);
    group = inject(RADIO_GROUP);
}
