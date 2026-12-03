import { Component, input, booleanAttribute } from '@angular/core';
import type { UiColors } from '../ui-types';
import { ui_progress_colors } from './ui-progress-properties';

@Component({
  selector: 'ui-progress',
  templateUrl: './ui-progress.html',
  imports: [],
})
export class UiProgress {
  value = input<number | null>(null);
  indeterminate = input(false, { transform: booleanAttribute });
  color = input<UiColors | null>(null);

  protected get progress_classes(): string {
    const classes = ['progress'];
    const color_value = this.color();
    if (color_value) {
      classes.push(ui_progress_colors[color_value].class);
    }
    return classes.filter(Boolean).join(' ');
  }
}
