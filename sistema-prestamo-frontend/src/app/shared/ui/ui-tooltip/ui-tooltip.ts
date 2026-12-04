import { Component, input, booleanAttribute } from '@angular/core';
import type { UiColors } from '../ui-types';
import {
  ui_tooltip_colors,
  ui_tooltip_positions,
  type UiTooltipPositions,
} from './ui-tooltip-properties';

@Component({
  selector: 'ui-tooltip',
  templateUrl: './ui-tooltip.html',
  imports: [],
})
export class UiTooltip {
  tip = input.required<string>();
  color = input<UiColors | null>(null);
  position = input<UiTooltipPositions>('top');
  content = input(false, { transform: booleanAttribute });

  protected get tooltip_classes(): string {
    const classes = ['tooltip'];
    const position_value = this.position();
    if (position_value !== 'top') {
      classes.push(ui_tooltip_positions[position_value].class);
    }
    const color_value = this.color();
    if (color_value) {
      classes.push(ui_tooltip_colors[color_value].class);
    }
    return classes.filter(Boolean).join(' ');
  }
}
