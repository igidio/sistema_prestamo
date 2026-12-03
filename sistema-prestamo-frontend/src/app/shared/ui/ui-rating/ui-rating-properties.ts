import type { UiColors } from '../ui-types';

export type RatingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface RatingSizeInterface {
  class: string;
}

export const rating_sizes: { [key in RatingSize]: RatingSizeInterface } = {
  xs: { class: 'rating-xs' },
  sm: { class: 'rating-sm' },
  md: { class: '' },
  lg: { class: 'rating-lg' },
  xl: { class: 'rating-xl' },
};

export const rating_color_map: Record<string, string> = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  accent: 'bg-accent',
  neutral: 'bg-neutral',
  info: 'bg-info',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  ghost: 'bg-base-content/40',
};
