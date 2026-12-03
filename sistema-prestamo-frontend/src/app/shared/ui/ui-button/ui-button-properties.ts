import type { UiColors } from '../ui-types';

export type UiButtonSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const ui_button_sizes: { [key in UiButtonSizes]: { class: string } } = {
  xs: { class: 'btn-xs' },
  sm: { class: 'btn-sm' },
  md: { class: '' },
  lg: { class: 'btn-lg' },
  xl: { class: 'btn-xl' },
};

export type UiButtonVariants = UiColors;

export const ui_button_variants: { [key in UiButtonVariants]: { class: string } } = {
  primary: { class: 'btn-primary' },
  secondary: { class: 'btn-secondary' },
  accent: { class: 'btn-accent' },
  neutral: { class: 'btn-neutral' },
  info: { class: 'btn-info' },
  success: { class: 'btn-success' },
  warning: { class: 'btn-warning' },
  error: { class: 'btn-error' },
  ghost: { class: 'btn-ghost' },
};

export type UiButtonStyle = 'soft' | 'outline' | 'dash';

export const ui_button_styles: { [key in UiButtonStyle]: { class: string } } = {
  soft: { class: 'btn-soft' },
  outline: { class: 'btn-outline' },
  dash: { class: 'btn-dash' },
};

export type UiButtonShape = 'square' | 'circle';

export const ui_button_shapes: { [key in UiButtonShape]: { class: string } } = {
  square: { class: 'btn-square' },
  circle: { class: 'btn-circle' },
};
