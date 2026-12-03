import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  inject,
  input,
  InputSignal,
} from '@angular/core';
import { FieldControllable } from './field-controllable';
import { Field } from '@angular/forms/signals';
import { create_field_error } from './field-computed-values';
import { InputDirective } from '../ui-input/input.directive';

@Component({
  selector: 'ui-field',
  templateUrl: './ui-field.html',
  hostDirectives: [
    {
      directive: InputDirective,
      inputs: ['field', 'value'],
      outputs: ['valueChange'],
    },
  ],
})
export class UiField {
  readonly content = contentChild(FieldControllable);
  model = inject(InputDirective).adapter;
  field = input<Field<any, string | number>>();
  labelfield = input.required<string>();
  idfield = input<string>();
  is_error_message_fixed = input(false, { transform: booleanAttribute });
  required = input(false, { transform: booleanAttribute });

  ngOnInit() {
    const component = this.content();
    if (component && this.idfield()) {
      component.id_from_label = this.idfield();
    }
  }

  error_message = computed(() => {
    const field = this.field();
    return field
      ? create_field_error(this.field as InputSignal<Field<any, string | number>>)()
      : null;
  });
}
