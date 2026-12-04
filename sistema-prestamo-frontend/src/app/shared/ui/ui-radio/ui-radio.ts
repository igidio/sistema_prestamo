import {
  Component,
  input,
  inject,
  booleanAttribute,
  contentChildren,
  computed,
} from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import type { RadioGroupAccessor } from './radio-context';
import { RADIO_GROUP } from './radio-context';
import type { RadioSize } from './ui-radio-properties';
import { radio_sizes } from './ui-radio-properties';

export type { RadioSize };
import { UiRadioItem } from '../ui-radio-item/ui-radio-item';

@Component({
  selector: 'ui-radio',
  templateUrl: './ui-radio.html',
  providers: [
    { provide: FieldControllable, useExisting: UiRadio },
    { provide: RADIO_GROUP, useExisting: UiRadio },
  ],
  hostDirectives: [
    {
      directive: InputDirective,
      inputs: ['field', 'value'],
      outputs: ['valueChange'],
    },
  ],
})
export class UiRadio extends UiFieldControl implements FieldControllable, RadioGroupAccessor {
  _name = input<string>('radio');
  color = input<UiColors>();
  size = input<RadioSize>('md');
  disabled = input(false, { transform: booleanAttribute });
  readonly model = inject(InputDirective<string | number>).adapter;
  items = contentChildren(UiRadioItem);

  readonly radio_classes = computed(() => {
    const classes = ['radio'];
    if (this.color()) classes.push(`radio-${this.color()}`);
    classes.push(radio_sizes[this.size()].class);
    return classes.filter(Boolean).join(' ');
  });

  get_name(): string {
    return this._name();
  }

  get_radio_class(): string {
    return this.radio_classes();
  }

  is_disabled(): boolean {
    return this.disabled();
  }

  get_selected(): any {
    return this.model().get();
  }

  on_select(value: any): void {
    this.model().set(value);
    this.model().dirty();
    this.model().touched();
  }
}
