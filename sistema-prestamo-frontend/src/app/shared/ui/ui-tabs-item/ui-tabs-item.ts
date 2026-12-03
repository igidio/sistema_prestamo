import { Component, input, TemplateRef, viewChild } from '@angular/core';

@Component({
    selector: 'ui-tabs-item',
    template: `<ng-template><ng-content /></ng-template>`,
})
export class UiTabsItem {
    label = input.required<string>();
    templateRef = viewChild.required(TemplateRef);
}
