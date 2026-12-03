import { Component, input, inject, booleanAttribute } from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import type { SelectSize, SelectOption } from './ui-select-properties';
import { select_sizes } from './ui-select-properties';

export type { SelectSize, SelectOption };

@Component({
    selector: 'ui-select',
    templateUrl: './ui-select.html',
    providers: [
        {
            provide: FieldControllable,
            useExisting: UiSelect,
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
export class UiSelect extends UiFieldControl implements FieldControllable {
    options = input.required<SelectOption[]>();
    placeholder = input<string>('');
    color = input<UiColors>();
    size = input<SelectSize>('md');
    disabled = input(false, { transform: booleanAttribute });
    readonly model = inject(InputDirective<string | number>).adapter;

    get select_classes(): string {
        const classes = ['select'];
        if (this.color()) classes.push(`select-${this.color()}`);
        classes.push(select_sizes[this.size()].class);
        return classes.filter(Boolean).join(' ');
    }
}
