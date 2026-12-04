import { Component, input, signal, effect, inject, DestroyRef } from '@angular/core';
import type {
  UiDividerOrientation,
  UiDividerPosition,
  UiDividerColors,
} from './ui-divider-properties';
import { ui_divider_colors, ui_divider_positions } from './ui-divider-properties';

@Component({
  selector: 'ui-divider',
  templateUrl: './ui-divider.html',
})
export class UiDivider {
  orientation = input<UiDividerOrientation>('horizontal');
  text = input<string | null>(null);
  responsive = input<number | null>(null);
  color = input<UiDividerColors | null>(null);
  position = input<UiDividerPosition>('center');

  private is_wide_enough = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);

    effect(() => {
      const bp = this.responsive();
      if (bp && this.orientation() === 'vertical') {
        const mql = window.matchMedia(`(min-width: ${bp}px)`);
        this.is_wide_enough.set(mql.matches);
        const handler = (e: MediaQueryListEvent) => this.is_wide_enough.set(e.matches);
        mql.addEventListener('change', handler);
        destroyRef.onDestroy(() => mql.removeEventListener('change', handler));
      } else {
        this.is_wide_enough.set(false);
      }
    });
  }

  protected get divider_classes(): string {
    const classes = ['divider'];

    if (this.orientation() === 'vertical' && !this.is_wide_enough()) {
      classes.push('divider-horizontal', 'h-full');
    }

    const color = this.color();
    if (color) {
      classes.push(ui_divider_colors[color].class);
    }

    const pos = this.position();
    classes.push(ui_divider_positions[pos].class);

    return classes.filter(Boolean).join(' ');
  }
}
