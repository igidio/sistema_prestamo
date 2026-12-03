import type { UiColors } from '../ui-types';

export type RadioSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface RadioSizeInterface {
  class: string;
}

export const radio_sizes: { [key in RadioSize]: RadioSizeInterface } = {
  xs: { class: 'radio-xs' },
  sm: { class: 'radio-sm' },
  md: { class: '' },
  lg: { class: 'radio-lg' },
  xl: { class: 'radio-xl' },
};

export type RadioColor = UiColors;

export const radio_colors: { [key in RadioColor]: RadioColorInterface } = {
  primary: { class: 'radio-primary' },
  secondary: { class: 'radio-secondary' },
  accent: { class: 'radio-accent' },
  neutral: { class: 'radio-neutral' },
  info: { class: 'radio-info' },
  success: { class: 'radio-success' },
  warning: { class: 'radio-warning' },
  error: { class: 'radio-error' },
  ghost: { class: 'radio-ghost' },
};

interface RadioColorInterface {
  class: string;
}
