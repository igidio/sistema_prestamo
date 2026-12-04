import type { UiColors } from '../ui-types';

export type InputSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface InputSizeInterface {
  class: string;
}

export const input_sizes: { [key in InputSize]: InputSizeInterface } = {
  xs: { class: 'input-xs' },
  sm: { class: 'input-sm' },
  md: { class: '' },
  lg: { class: 'input-lg' },
  xl: { class: 'input-xl' },
};

export type InputType =
  | 'text'
  | 'password'
  | 'email'
  | 'number'
  | 'url'
  | 'tel'
  | 'search'
  | 'date'
  | 'datetime-local'
  | 'month'
  | 'time'
  | 'week';

export type InputColor = UiColors;

export const input_colors: { [key in InputColor]: InputColorInterface } = {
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

interface InputColorInterface {
  class: string;
}
