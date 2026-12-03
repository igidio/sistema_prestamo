import { Component, input, inject, booleanAttribute } from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import type { CheckboxSize } from './ui-checkbox-properties';
import { checkbox_sizes } from './ui-checkbox-properties';

export type { CheckboxSize };

export interface CheckboxOption {
  label: string;
  value: any;
}

@Component({
  selector: 'ui-checkbox',
  templateUrl: './ui-checkbox.html',
  providers: [
    {
      provide: FieldControllable,
      useExisting: UiCheckbox,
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
export class UiCheckbox extends UiFieldControl implements FieldControllable {
  name = input<string>('checkbox');
  color = input<UiColors>();
  size = input<CheckboxSize>('md');
  disabled = input(false, { transform: booleanAttribute });
  data = input<CheckboxOption[]>([]);
  readonly model = inject(InputDirective<any[]>).adapter;

  get checkbox_classes(): string {
    const classes = ['checkbox'];
    if (this.color()) classes.push(`checkbox-${this.color()}`);
    classes.push(checkbox_sizes[this.size()] ?? 'checkbox-md');
    return classes.join(' ');
  }

  is_checked(value: any): boolean {
    const selected = this.model().get();
    return Array.isArray(selected) && selected.includes(value);
  }

  toggle_value(value: any, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const current = this.model().get();
    const selected = Array.isArray(current) ? [...current] : [];

    if (checked) {
      selected.push(value);
    } else {
      const idx = selected.indexOf(value);
      if (idx !== -1) selected.splice(idx, 1);
    }

    this.model().set(selected);
    this.model().dirty();
    this.model().touched();
  }
}
