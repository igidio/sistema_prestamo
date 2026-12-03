import { Component, input, inject, booleanAttribute, numberAttribute } from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import type { TextareaSize } from './ui-textarea-properties';
import { textarea_sizes } from './ui-textarea-properties';

export type { TextareaSize };

@Component({
    selector: 'ui-textarea',
    templateUrl: './ui-textarea.html',
    providers: [
        {
            provide: FieldControllable,
            useExisting: UiTextarea,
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
export class UiTextarea extends UiFieldControl implements FieldControllable {
    placeholder = input<string>('');
    color = input<UiColors>();
    size = input<TextareaSize>('md');
    rows = input(4, { transform: numberAttribute });
    resizable = input(true, { transform: booleanAttribute });
    readonly = input(false, { transform: booleanAttribute });
    disabled = input(false, { transform: booleanAttribute });
    readonly model = inject(InputDirective<string>).adapter;

    get textarea_classes(): string {
        const classes = ['textarea'];
        if (this.color()) classes.push(`textarea-${this.color()}`);
        classes.push(textarea_sizes[this.size()].class);
        if (!this.resizable()) classes.push('resize-none');
        return classes.filter(Boolean).join(' ');
    }
}
