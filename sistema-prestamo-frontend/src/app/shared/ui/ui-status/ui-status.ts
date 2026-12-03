import { Component, input } from '@angular/core';
import type { UiColors } from '../ui-types';
import { ui_status_sizes, ui_status_colors, type UiStatusSizes } from './ui-status-properties';

@Component({
  selector: 'ui-status',
  templateUrl: './ui-status.html',
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class UiStatus {
  size = input<UiStatusSizes>('md');
  color = input<UiColors>('neutral');

  protected get status_classes(): string {
    const classes = ['status'];
    classes.push(ui_status_sizes[this.size()].class);
    classes.push(ui_status_colors[this.color()].class);
    return classes.filter(Boolean).join(' ');
  }
}
