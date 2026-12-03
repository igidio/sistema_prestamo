import { Component, input, inject, booleanAttribute } from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import { type InputSize, type InputType, input_sizes, input_colors } from './ui-input-properties';

@Component({
  selector: 'ui-input',
  templateUrl: './ui-input.html',
  providers: [
    {
      provide: FieldControllable,
      useExisting: UiInput,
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
export class UiInput extends UiFieldControl implements FieldControllable {
  placeholder = input<string>('');
  type = input<InputType>('text');
  color = input<UiColors>();
  size = input<InputSize>('md');
  readonly = input(false, { transform: booleanAttribute });
  disabled = input(false, { transform: booleanAttribute });
  readonly model = inject(InputDirective<string | number>).adapter;

  get input_classes(): string {
    const classes = ['input'];
    const c = this.color();
    if (c) classes.push(input_colors[c].class);
    classes.push(input_sizes[this.size()].class);
    return classes.filter(Boolean).join(' ');
  }
}
