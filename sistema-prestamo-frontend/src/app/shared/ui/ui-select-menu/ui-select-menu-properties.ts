import type { IconValue } from '../ui-icon/icons';
import type { UiColors } from '../ui-types';

export type SelectMenuValue = string | number;

/** Shape of the option image: `circle` for avatars, `square` for thumbnails. */
export type SelectMenuImageShape = 'circle' | 'square';

export interface SelectMenuOption {
  label: string;
  value: SelectMenuValue;
  description?: string;
  icon?: IconValue;
  /** Image URL. Takes precedence over `icon` in the list. */
  image?: string;
  image_alt?: string;
  /** Defaults to `square`, which renders `rounded-sm`. */
  image_shape?: SelectMenuImageShape;
  disabled?: boolean;
}

export type SelectMenuFetcher = (search: string) => Promise<SelectMenuOption[]>;

export type SelectMenuSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const select_menu_sizes: { [key in SelectMenuSize]: { class: string } } = {
  xs: { class: 'input-xs' },
  sm: { class: 'input-sm' },
  md: { class: '' },
  lg: { class: 'input-lg' },
  xl: { class: 'input-xl' },
};

export type SelectMenuColor = UiColors;

export const select_menu_image_shapes: { [key in SelectMenuImageShape]: { class: string } } = {
  square: { class: 'rounded-sm' },
  circle: { class: 'rounded-full' },
};

export const select_menu_colors: { [key in SelectMenuColor]: { class: string } } = {
  primary: { class: 'input-primary' },
  secondary: { class: 'input-secondary' },
  accent: { class: 'input-accent' },
  neutral: { class: 'input-neutral' },
  info: { class: 'input-info' },
  success: { class: 'input-success' },
  warning: { class: 'input-warning' },
  error: { class: 'input-error' },
  ghost: { class: 'input-ghost' },
};
