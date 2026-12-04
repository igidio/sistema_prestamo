import { Component, input } from '@angular/core';
import type { IconValue } from '../ui-icon/icons';
import { UiIcon } from '../ui-icon/ui-icon';
import type { UiColors } from '../ui-types';
import {
  ui_badge_variants,
  ui_badge_sizes,
  type UiBadgeSizes,
  ui_badge_types,
  type UiBadgeTypes,
} from './ui-badge-properties';

@Component({
  selector: 'ui-badge',
  templateUrl: './ui-badge.html',
  imports: [UiIcon],
})
export class UiBadge {
  size = input<UiBadgeSizes>('md');
  variant = input<UiColors>('primary');
  type = input<UiBadgeTypes | null>(null);
  icon = input<IconValue | null>(null);
  label = input<string | null>(null);
  on_dismiss = input<(() => void) | null>(null);

  protected get badge_classes(): string {
    const classes = ['badge'];
    classes.push(ui_badge_sizes[this.size()].class);
    classes.push(ui_badge_variants[this.variant()].class);
    const style_type = this.type();
    if (style_type) {
      classes.push(ui_badge_types[style_type].class);
    }
    return classes.filter(Boolean).join(' ');
  }
}
