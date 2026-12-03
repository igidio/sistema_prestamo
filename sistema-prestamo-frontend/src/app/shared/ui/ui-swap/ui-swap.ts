import { booleanAttribute, Component, contentChildren, input, model } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { UiSwapItem } from '../ui-swap-item/ui-swap-item';

@Component({
  selector: 'ui-swap',
  imports: [NgTemplateOutlet],
  templateUrl: './ui-swap.html',
})
export class UiSwap {
  readonly items = contentChildren(UiSwapItem);

  value = model<string>('');
  rotate = input(false, { transform: booleanAttribute });
  flip = input(false, { transform: booleanAttribute });

  protected get swap_classes(): string {
    const classes = ['swap'];
    if (this.rotate()) classes.push('swap-rotate');
    if (this.flip()) classes.push('swap-flip');
    return classes.join(' ');
  }

  protected get swap_off(): UiSwapItem | null {
    return this.items()[0] ?? null;
  }

  protected get swap_on(): UiSwapItem | null {
    return this.items()[1] ?? null;
  }

  protected get checked(): boolean {
    return this.value() === this.swap_on?.value();
  }

  protected toggle(): void {
    const off_value = this.swap_off?.value();
    const on_value = this.swap_on?.value();
    if (!off_value || !on_value) return;
    this.value.set(this.checked ? off_value : on_value);
  }
}
