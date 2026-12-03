import { booleanAttribute, Component, effect, inject, input, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { ToastService } from '../../services/toast.service';
import { UiButton } from '../ui-button/ui-button';
import { UiLoading } from '../ui-loading/ui-loading';
import { UiTooltip } from '../ui-tooltip/ui-tooltip';
import {
  ui_card_sizes,
  ui_card_styles,
  type UiCardAction,
  type UiCardSizes,
  type UiCardStyle,
} from './ui-card-properties';

@Component({
  selector: 'ui-card',
  templateUrl: './ui-card.html',
  imports: [NgOptimizedImage, UiButton, UiLoading, UiTooltip],
})
export class UiCard {
  private readonly toast_service = inject(ToastService);
  private readonly pending_success = signal<string | null>(null);
  private errors_before = 0;

  size = input<UiCardSizes>('md');
  _style = input<UiCardStyle | null>(null);
  _class = input('');
  bordered = input(false, { transform: booleanAttribute });
  shadow = input(true, { transform: booleanAttribute });
  divided = input(false, { transform: booleanAttribute });
  side = input(false, { transform: booleanAttribute });
  image_full = input(false, { transform: booleanAttribute });
  unwrap = input(false, { transform: booleanAttribute });
  image = input<string | null>(null);
  image_alt = input('');
  image_width = input(640);
  image_height = input(360);
  title = input<string | null>(null);
  header_label = input<string | null>(null);
  header_loading = input(false, { transform: booleanAttribute });
  header_revert = input<UiCardAction>();
  header_reload = input<UiCardAction>();

  constructor() {
    effect(() => {
      const message = this.pending_success();

      if (!message || this.header_loading()) {
        return;
      }

      this.pending_success.set(null);

      if (this.toast_service.error_count() === this.errors_before) {
        this.toast_service.show({ message, type: 'success' });
      }
    });
  }

  protected get card_classes(): string {
    const classes = ['card', 'bg-base-100'];
    classes.push(ui_card_sizes[this.size()].class);

    const style_type = this._style();
    if (style_type) {
      classes.push(ui_card_styles[style_type].class);
    }

    if (this.bordered()) {
      classes.push('border', 'border-base-300');
    }

    if (this.shadow()) {
      classes.push('shadow-sm');
    }

    if (this.side()) {
      classes.push('card-side');
    }

    if (this.image_full()) {
      classes.push('image-full');
    }

    if (this.unwrap()) {
      classes.push(
        'max-sm:bg-transparent',
        'max-sm:border-0',
        'max-sm:rounded-none',
        'max-sm:shadow-none',
      );
    }

    classes.push(this._class());

    return classes.filter(Boolean).join(' ');
  }

  protected get body_classes(): string {
    const classes = ['card-body'];

    if (this.unwrap()) {
      classes.push('max-sm:p-0');
    }

    return classes.join(' ');
  }

  protected get content_classes(): string {
    const classes = ['flex', 'flex-col', 'gap-2', 'transition-opacity'];

    if (this.header_loading()) {
      classes.push('pointer-events-none', 'opacity-50');
    }

    return classes.join(' ');
  }

  protected revert(): void {
    this.run_action(this.header_revert(), 'Filters restored successfully.');
  }

  protected reload(): void {
    this.run_action(this.header_reload(), 'Data reloaded successfully.');
  }

  private run_action(action: UiCardAction | undefined, success_message: string): void {
    if (!action || this.header_loading() || this.pending_success()) {
      return;
    }

    this.errors_before = this.toast_service.error_count();

    try {
      action();
    } catch (error: unknown) {
      const detail = error instanceof Error && error.message ? `: ${error.message}` : '';
      this.toast_service.show({
        message: `Could not complete the action${detail}`,
        type: 'error',
        duration: 5000,
      });
      return;
    }

    this.pending_success.set(success_message);
  }
}
