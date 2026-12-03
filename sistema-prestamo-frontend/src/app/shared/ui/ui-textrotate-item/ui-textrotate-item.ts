import { Component, TemplateRef, viewChild } from '@angular/core';

@Component({
    selector: 'ui-textrotate-item',
    template: `<ng-template><ng-content /></ng-template>`,
})
export class UiTextrotateItem {
    templateRef = viewChild.required(TemplateRef);
}
