import { Component, input, inject, booleanAttribute, numberAttribute } from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import type { RatingSize } from './ui-rating-properties';
import { rating_sizes, rating_color_map } from './ui-rating-properties';

export type { RatingSize };

@Component({
  selector: 'ui-rating',
  templateUrl: './ui-rating.html',
  providers: [
    {
      provide: FieldControllable,
      useExisting: UiRating,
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
export class UiRating extends UiFieldControl implements FieldControllable {
  _name = input<string>('rating');
  quantity = input(5, { transform: numberAttribute });
  color = input<UiColors>('warning');
  multiple_colors = input<UiColors[]>([]);
  size = input<RatingSize>('md');
  half = input(false, { transform: booleanAttribute });
  readonly = input(false, { transform: booleanAttribute });
  icon = input<string>('mask-star');
  readonly model = inject(InputDirective<number>).adapter;

  protected get rating_classes(): string {
    const classes = ['rating'];
    if (this.half()) classes.push('rating-half');
    classes.push(rating_sizes[this.size()].class);
    return classes.filter(Boolean).join(' ');
  }

  protected mask_class(): string[] {
    return ['mask', this.icon()];
  }

  protected color_for(index: number): string {
    const colors = this.multiple_colors();
    if (colors.length > 0) {
      const color_key = colors[Math.min(index, colors.length - 1)];
      return rating_color_map[color_key] ?? 'bg-warning';
    }
    return rating_color_map[this.color()] ?? 'bg-warning';
  }

  protected star_index(idx: number): number {
    return this.half() ? Math.floor(idx / 2) : idx;
  }

  protected get slots(): number[] {
    const count = this.half() ? this.quantity() * 2 : this.quantity();
    return Array.from({ length: count }, (_, i) => i);
  }

  protected select_rating(value: number) {
    if (this.readonly()) return;
    this.model().set(value);
    this.model().dirty();
    this.model().touched();
  }

  protected clear_rating() {
    if (this.readonly()) return;
    this.model().set(0);
    this.model().dirty();
    this.model().touched();
  }
}
