import { Component, input, inject, booleanAttribute } from '@angular/core';
import { FieldControllable } from '../../ui/ui-field/field-controllable';
import { UiFieldControl } from '../../ui/ui-field/ui-field.directive';
import { InputDirective } from '../../ui/ui-input/input.directive';
import type { UiColors } from '../../ui/ui-types';
import type { CalendarSize } from './ui-calendar-properties';
import { calendar_sizes } from './ui-calendar-properties';

export type { CalendarSize };

@Component({
  selector: 'ui-calendar',
  templateUrl: './ui-calendar.html',
  providers: [
    {
      provide: FieldControllable,
      useExisting: UiCalendar,
    },
  ],
  hostDirectives: [
    {
      directive: InputDirective,
      inputs: ['field', 'value'],
      outputs: ['valueChange'],
    },
  ],
})
export class UiCalendar extends UiFieldControl implements FieldControllable {
  placeholder = input<string>('');
  color = input<UiColors>();
  size = input<CalendarSize>('md');
  min = input<string>('');
  max = input<string>('');
  disabled = input(false, { transform: booleanAttribute });
  readonly model = inject(InputDirective<string>).adapter;

  get input_classes(): string {
    const classes = ['input'];
    if (this.color()) classes.push(`input-${this.color()}`);
    classes.push(calendar_sizes[this.size()] ?? 'input-md');
    return classes.join(' ');
  }
}
