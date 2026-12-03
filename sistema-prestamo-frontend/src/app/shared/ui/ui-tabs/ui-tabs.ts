import { Component, contentChildren, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { UiTabsItem } from '../ui-tabs-item/ui-tabs-item';
import type { UiTabsStyle, UiTabsSize, UiTabsContent } from './ui-tabs-properties';

@Component({
  selector: 'ui-tabs',
  imports: [NgTemplateOutlet],
  templateUrl: './ui-tabs.html',
})
export class UiTabs {
  name = input.required<string>();
  type = input<UiTabsStyle>('default');
  size = input<UiTabsSize>('md');
  content = input<UiTabsContent>('bottom');

  items = contentChildren(UiTabsItem);

  protected get tabs_classes(): string {
    const classes = ['tabs'];
    const style = this.type();
    if (style !== 'default') {
      classes.push(`tabs-${style}`);
    }
    const size = this.size();
    if (size !== 'md') {
      classes.push(`tabs-${size}`);
    }
    if (this.content() === 'top') {
      classes.push('tabs-bottom');
    }
    return classes.join(' ');
  }
}
