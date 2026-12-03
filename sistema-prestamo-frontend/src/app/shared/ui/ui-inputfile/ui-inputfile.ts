import { Component, input, inject, booleanAttribute, output } from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import type { InputfileSize } from './ui-inputfile-properties';
import { inputfile_sizes } from './ui-inputfile-properties';

@Component({
  selector: 'ui-inputfile',
  templateUrl: './ui-inputfile.html',
  providers: [
    {
      provide: FieldControllable,
      useExisting: UiInputfile,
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
export class UiInputfile extends UiFieldControl implements FieldControllable {
  _accept = input<string>('');
  _multiple = input(false, { transform: booleanAttribute });
  color = input<UiColors>();
  size = input<InputfileSize>('md');
  disabled = input(false, { transform: booleanAttribute });
  aria_label = input<string | null>(null, { alias: 'aria-label' });
  file_selected = output<File | null>();
  readonly model = inject(InputDirective<string | number>).adapter;

  get inputfile_classes(): string {
    const classes = ['file-input', 'w-full'];
    if (this.color()) classes.push(`file-input-${this.color()}`);
    classes.push(inputfile_sizes[this.size()] ?? 'file-input-md');
    return classes.join(' ');
  }

  on_file_change(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (files && files.length > 0) {
      this.file_selected.emit(files[0]);
      this.model().set(files[0].name);
    } else {
      this.file_selected.emit(null);
      this.model().set(null);
    }
    this.model().dirty();
    this.model().touched();
  }
}
