import type { UiColors } from '../ui-types';

interface UiRadialprogressColorInterface {
  class: string;
}

export const ui_radialprogress_colors: { [key in UiColors]: UiRadialprogressColorInterface } = {
  primary: { class: 'text-primary' },
  secondary: { class: 'text-secondary' },
  accent: { class: 'text-accent' },
  neutral: { class: 'text-neutral' },
  info: { class: 'text-info' },
  success: { class: 'text-success' },
  warning: { class: 'text-warning' },
  error: { class: 'text-error' },
  ghost: { class: 'text-ghost' },
};

export const ui_radialprogress_backgrounds: { [key in UiColors]: UiRadialprogressColorInterface } =
  {
    primary: { class: 'bg-primary' },
    secondary: { class: 'bg-secondary' },
    accent: { class: 'bg-accent' },
    neutral: { class: 'bg-neutral' },
    info: { class: 'bg-info' },
    success: { class: 'bg-success' },
    warning: { class: 'bg-warning' },
    error: { class: 'bg-error' },
    ghost: { class: 'bg-ghost' },
  };
