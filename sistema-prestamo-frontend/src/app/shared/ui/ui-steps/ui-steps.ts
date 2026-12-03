import { Component, input } from '@angular/core';
import { UiIcon } from '../ui-icon/ui-icon';
import type { UiStepsItem, UiStepsDirection } from './ui-steps-properties';

@Component({
  selector: 'ui-steps',
  imports: [UiIcon],
  templateUrl: './ui-steps.html',
})
export class UiSteps {
  data = input.required<UiStepsItem[]>();
  direction = input<UiStepsDirection>('horizontal');

  protected get steps_classes(): string {
    const classes = ['steps'];
    if (this.direction() === 'vertical') {
      classes.push('steps-vertical');
    }
    return classes.join(' ');
  }

  protected step_color_class(color: string | undefined): string {
    return color ? `step-${color}` : '';
  }
}
