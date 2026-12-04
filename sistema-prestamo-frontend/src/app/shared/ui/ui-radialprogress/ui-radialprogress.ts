import { Component, input } from '@angular/core';
import type { UiColors } from '../ui-types';
import {
  ui_radialprogress_colors,
  ui_radialprogress_backgrounds,
} from './ui-radialprogress-properties';

@Component({
  selector: 'ui-radialprogress',
  templateUrl: './ui-radialprogress.html',
  imports: [],
})
export class UiRadialprogress {
  value = input<number>(0);
  color = input<UiColors | null>(null);
  background = input<UiColors | null>(null);
  size = input<number | null>(null);
  thickness = input<number | null>(null);

  protected get progress_style(): Record<string, string> {
    const style: Record<string, string> = {
      '--value': String(this.value()),
    };
    const size_value = this.size();
    if (size_value !== null) {
      style['--size'] = `${size_value}rem`;
    }
    const thickness_value = this.thickness();
    if (thickness_value !== null) {
      style['--thickness'] = `${thickness_value}rem`;
    }
    return style;
  }

  protected get progress_classes(): string {
    const classes = ['radial-progress'];
    const color_value = this.color();
    if (color_value) {
      classes.push(ui_radialprogress_colors[color_value].class);
    }
    const bg_value = this.background();
    if (bg_value) {
      classes.push(ui_radialprogress_backgrounds[bg_value].class);
    }
    return classes.filter(Boolean).join(' ');
  }
}
