import { Component, input } from '@angular/core';

@Component({
    selector: 'ui-hovergallery',
    templateUrl: './ui-hovergallery.html',
})
export class UiHovergallery {
    images = input.required<string[]>();
    alt = input<string>('Hover gallery image');
}
