import { Component, input, TemplateRef, viewChild } from '@angular/core';

@Component({
  selector: 'ui-accordion-item',
  template: `<ng-template><ng-content /></ng-template>`,
})
export class UiAccordionItem {
  value = input.required<string>();
  title = input.required<string>();
  templateRef = viewChild.required(TemplateRef);
}
