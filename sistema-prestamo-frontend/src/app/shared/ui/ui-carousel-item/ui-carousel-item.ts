import { Component, TemplateRef, viewChild } from '@angular/core';

@Component({
    selector: 'ui-carousel-item',
    template: `<ng-template><ng-content /></ng-template>`,
})
export class UiCarouselItem {
    templateRef = viewChild.required(TemplateRef);
}
