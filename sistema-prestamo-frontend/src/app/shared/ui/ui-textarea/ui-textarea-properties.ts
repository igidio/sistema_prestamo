import type { UiColors } from '../ui-types';

export type TextareaSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface TextareaSizeInterface {
  class: string;
}

export const textarea_sizes: { [key in TextareaSize]: TextareaSizeInterface } = {
  xs: { class: 'textarea-xs' },
  sm: { class: 'textarea-sm' },
  md: { class: '' },
  lg: { class: 'textarea-lg' },
  xl: { class: 'textarea-xl' },
};

export type TextareaColor = UiColors;

export const textarea_colors: { [key in TextareaColor]: TextareaColorInterface } = {
  primary: { class: 'textarea-primary' },
  secondary: { class: 'textarea-secondary' },
  accent: { class: 'textarea-accent' },
  neutral: { class: 'textarea-neutral' },
  info: { class: 'textarea-info' },
  success: { class: 'textarea-success' },
  warning: { class: 'textarea-warning' },
  error: { class: 'textarea-error' },
  ghost: { class: 'textarea-ghost' },
};

interface TextareaColorInterface {
  class: string;
}
