import { Component, input } from '@angular/core';
import { UiIcon } from '../ui-icon/ui-icon';
import type { UiTimelineItem, UiTimelineDisposition } from './ui-timeline-properties';

@Component({
  selector: 'ui-timeline',
  imports: [UiIcon],
  templateUrl: './ui-timeline.html',
})
export class UiTimeline {
  data = input.required<UiTimelineItem[]>();
  disposition = input<UiTimelineDisposition>('horizontal');

  protected get timeline_classes(): string {
    const classes = ['timeline'];
    if (this.disposition() === 'vertical') {
      classes.push('timeline-vertical');
    }
    return classes.join(' ');
  }

  protected icon_color_class(color: string | undefined): string {
    return color ? `text-${color}` : '';
  }

  protected hr_color_class(color: string | undefined): string {
    return color ? `bg-${color}` : '';
  }

  protected is_not_last(index: number): boolean {
    return index < this.data().length - 1;
  }
}
