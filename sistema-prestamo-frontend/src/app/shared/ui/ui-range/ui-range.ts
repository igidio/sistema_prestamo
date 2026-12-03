import { Component, input, inject, booleanAttribute, numberAttribute } from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import type { RangeSize } from './ui-range-properties';
import { range_sizes } from './ui-range-properties';

export type { RangeSize };

@Component({
  selector: 'ui-range',
  templateUrl: './ui-range.html',
  providers: [
    {
      provide: FieldControllable,
      useExisting: UiRange,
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
export class UiRange extends UiFieldControl implements FieldControllable {
  min = input(0, { transform: numberAttribute });
  max = input(100, { transform: numberAttribute });
  step = input(1, { transform: numberAttribute });
  color = input<UiColors>();
  size = input<RangeSize>('md');
  disabled = input(false, { transform: booleanAttribute });
  readonly model = inject(InputDirective<number>).adapter;

  range_value(event: Event): number {
    return (event.target as HTMLInputElement).valueAsNumber;
  }

  get range_classes(): string {
    const classes = ['range'];
    if (this.color()) classes.push(`range-${this.color()}`);
    classes.push(range_sizes[this.size()].class);
    return classes.filter(Boolean).join(' ');
  }
}
