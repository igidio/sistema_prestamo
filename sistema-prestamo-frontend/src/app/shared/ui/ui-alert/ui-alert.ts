import { Component, input } from '@angular/core';
import type { IconValue } from '../ui-icon/icons';
import { UiIcon } from '../ui-icon/ui-icon';
import type { MessageColors, UiColors } from '../ui-types';
import { ui_alert_variants, ui_alert_types, type UiAlertTypes } from './ui-alert-properties';

@Component({
  selector: 'ui-alert',
  templateUrl: './ui-alert.html',
  imports: [UiIcon],
})
export class UiAlert {
  variant = input<MessageColors>();
  type = input<UiAlertTypes>('default');
  icon = input<IconValue | null>(null);
  label = input<string | null>(null);

  protected get alert_classes(): string {
    const classes = ['alert'];
    if (this.variant()) {
      classes.push(ui_alert_variants[this.variant()!].class);
    }
    const style_type = this.type();
    if (style_type !== 'default') {
      classes.push(ui_alert_types[style_type].class);
    }
    return classes.filter(Boolean).join(' ');
  }
}
