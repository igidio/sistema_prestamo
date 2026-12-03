import type { UiColors } from '../ui-types';

export type ToggleSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ToggleSizeInterface {
  class: string;
}

export const toggle_sizes: { [key in ToggleSize]: ToggleSizeInterface } = {
  xs: { class: 'toggle-xs' },
  sm: { class: 'toggle-sm' },
  md: { class: '' },
  lg: { class: 'toggle-lg' },
  xl: { class: 'toggle-xl' },
};

export type ToggleColor = UiColors;

export const toggle_colors: { [key in ToggleColor]: ToggleColorInterface } = {
  primary: { class: 'toggle-primary' },
  secondary: { class: 'toggle-secondary' },
  accent: { class: 'toggle-accent' },
  neutral: { class: 'toggle-neutral' },
  info: { class: 'toggle-info' },
  success: { class: 'toggle-success' },
  warning: { class: 'toggle-warning' },
  error: { class: 'toggle-error' },
  ghost: { class: 'toggle-ghost' },
};

interface ToggleColorInterface {
  class: string;
}
