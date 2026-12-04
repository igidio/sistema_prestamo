import { Component, input, booleanAttribute } from '@angular/core';
import {
  ui_avatar_variants,
  type UiAvatarVariants,
  ui_avatar_sizes,
  type UiAvatarSizes,
  ui_avatar_shapes,
  type UiAvatarShapes,
} from './ui-avatar-properties';

@Component({
  selector: 'ui-avatar',
  templateUrl: './ui-avatar.html',
  imports: [],
})
export class UiAvatar {
  src = input<string | null>(null);
  alt = input<string>('avatar');
  size = input<UiAvatarSizes>('md');
  presence = input<UiAvatarVariants>('none');
  shape = input<UiAvatarShapes>('circle');
  ring = input(false, { transform: booleanAttribute });
  placeholder = input<string | null>(null);
  href = input<string | null>(null);

  protected get avatar_classes(): string {
    const classes = ['avatar'];
    const variant = this.presence();
    if (variant !== 'none') {
      classes.push(ui_avatar_variants[variant].class);
    }
    if (this.is_placeholder) {
      classes.push('avatar-placeholder');
    }
    return classes.join(' ');
  }

  protected get inner_classes(): string {
    const classes: string[] = [];
    classes.push(ui_avatar_sizes[this.size()].class);
    classes.push(ui_avatar_shapes[this.shape()].class);
    if (this.is_placeholder) {
      classes.push('bg-neutral', 'text-neutral-content');
    } else {
      classes.push('bg-base-300');
    }
    if (this.ring()) {
      classes.push('ring-2', 'ring-primary', 'ring-offset-base-100', 'ring-offset-2');
    }
    return classes.join(' ');
  }

  protected get is_placeholder(): boolean {
    return !this.src() && !!this.placeholder();
  }

  protected get placeholder_size_class(): string {
    switch (this.size()) {
      case 'xs':
        return 'text-xs';
      case 'sm':
        return 'text-sm';
      case 'md':
        return 'text-base';
      case 'lg':
        return 'text-3xl';
      case 'xl':
        return 'text-4xl';
      default:
        return 'text-base';
    }
  }
}
