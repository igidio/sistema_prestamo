import { Component, input, TemplateRef, viewChild } from '@angular/core';

@Component({
    selector: 'ui-swap-item',
    template: `<ng-template><ng-content /></ng-template>`,
})
export class UiSwapItem {
    value = input.required<string>();
    templateRef = viewChild.required(TemplateRef);
}
