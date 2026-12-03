import { Component, contentChildren } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { UiTextrotateItem } from '../ui-textrotate-item/ui-textrotate-item';

@Component({
    selector: 'ui-textrotate',
    imports: [NgTemplateOutlet],
    templateUrl: './ui-textrotate.html',
})
export class UiTextrotate {
    readonly items = contentChildren(UiTextrotateItem);
}
