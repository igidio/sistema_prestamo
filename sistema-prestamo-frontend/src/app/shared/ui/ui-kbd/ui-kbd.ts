import { Component, input } from '@angular/core';
import { ui_kbd_sizes, type UiKbdSizes } from './ui-kbd-properties';

@Component({
  selector: 'ui-kbd',
  templateUrl: './ui-kbd.html',
})
export class UiKbd {
  value = input.required<string>();
  size = input<UiKbdSizes>('md');

  protected get kbd_classes(): string {
    const classes = ['kbd'];
    classes.push(ui_kbd_sizes[this.size()].class);
    return classes.filter(Boolean).join(' ');
  }
}
