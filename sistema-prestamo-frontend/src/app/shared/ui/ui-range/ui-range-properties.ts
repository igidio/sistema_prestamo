import type { UiColors } from '../ui-types';

export type RangeSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface RangeSizeInterface {
  class: string;
}

export const range_sizes: { [key in RangeSize]: RangeSizeInterface } = {
  xs: { class: 'range-xs' },
  sm: { class: 'range-sm' },
  md: { class: '' },
  lg: { class: 'range-lg' },
  xl: { class: 'range-xl' },
};

export type RangeColor = UiColors;

export const range_colors: { [key in RangeColor]: RangeColorInterface } = {
  primary: { class: 'range-primary' },
  secondary: { class: 'range-secondary' },
  accent: { class: 'range-accent' },
  neutral: { class: 'range-neutral' },
  info: { class: 'range-info' },
  success: { class: 'range-success' },
  warning: { class: 'range-warning' },
  error: { class: 'range-error' },
  ghost: { class: 'range-ghost' },
};

interface RangeColorInterface {
  class: string;
}
