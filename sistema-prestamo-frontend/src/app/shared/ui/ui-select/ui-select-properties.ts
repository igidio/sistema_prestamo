import type { UiColors } from '../ui-types';

export type SelectSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface SelectSizeInterface {
  class: string;
}

export const select_sizes: { [key in SelectSize]: SelectSizeInterface } = {
  xs: { class: 'select-xs' },
  sm: { class: 'select-sm' },
  md: { class: '' },
  lg: { class: 'select-lg' },
  xl: { class: 'select-xl' },
};

export type SelectColor = UiColors;

export const select_colors: { [key in SelectColor]: SelectColorInterface } = {
  primary: { class: 'select-primary' },
  secondary: { class: 'select-secondary' },
  accent: { class: 'select-accent' },
  neutral: { class: 'select-neutral' },
  info: { class: 'select-info' },
  success: { class: 'select-success' },
  warning: { class: 'select-warning' },
  error: { class: 'select-error' },
  ghost: { class: 'select-ghost' },
};

interface SelectColorInterface {
  class: string;
}

export interface SelectOption {
  label: string;
  value: any;
}
