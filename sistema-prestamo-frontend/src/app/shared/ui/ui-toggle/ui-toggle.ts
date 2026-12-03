import { Component, input, inject, booleanAttribute } from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import type { ToggleSize } from './ui-toggle-properties';
import { toggle_sizes } from './ui-toggle-properties';

export type { ToggleSize };

@Component({
  selector: 'ui-toggle',
  templateUrl: './ui-toggle.html',
  providers: [
    {
      provide: FieldControllable,
      useExisting: UiToggle,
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
export class UiToggle extends UiFieldControl implements FieldControllable {
  color = input<UiColors>();
  size = input<ToggleSize>('md');
  disabled = input(false, { transform: booleanAttribute });
  readonly model = inject(InputDirective<boolean>).adapter;

  get toggle_classes(): string {
    const classes = ['toggle'];
    if (this.color()) classes.push(`toggle-${this.color()}`);
    classes.push(toggle_sizes[this.size()].class);
    return classes.filter(Boolean).join(' ');
  }

  toggle_checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }
}
