import { Component, input, booleanAttribute } from '@angular/core';
import type { IconValue } from '../ui-icon/icons';
import { UiIcon } from '../ui-icon/ui-icon';
import type { UiColors } from '../ui-types';
import { ui_button_sizes, type UiButtonSizes } from './ui-button-properties';
import { ui_button_variants } from './ui-button-properties';
import { ui_button_styles, type UiButtonStyle } from './ui-button-properties';
import { ui_button_shapes, type UiButtonShape } from './ui-button-properties';

@Component({
  selector: 'ui-button',
  templateUrl: './ui-button.html',
  imports: [UiIcon],
})
export class UiButton {
  size = input<UiButtonSizes>('md');
  variant = input<UiColors>('neutral');
  type = input<'button' | 'submit' | 'reset'>('button');
  _style = input<UiButtonStyle | null>(null);
  disabled = input(false, { transform: booleanAttribute });
  shape = input<UiButtonShape | null>(null);
  icon = input<IconValue | null>(null);
  label = input<string | null>(null);
  aria_label = input<string | null>(null, { alias: 'aria-label' });
  spin = input(false, { transform: booleanAttribute });
  block = input(false, { transform: booleanAttribute });

  protected get button_classes(): string {
    const classes = ['btn'];
    classes.push(ui_button_sizes[this.size()].class);
    classes.push(ui_button_variants[this.variant()].class);

    const style_mod = this._style();
    if (style_mod) {
      classes.push(ui_button_styles[style_mod].class);
    }

    const shape_mod = this.shape();
    if (shape_mod) {
      classes.push(ui_button_shapes[shape_mod].class);
    }

    if (this.block()) {
      classes.push('btn-block');
    }

    return classes.filter(Boolean).join(' ');
  }
}
