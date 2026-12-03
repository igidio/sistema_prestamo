import type { UiColors } from '../ui-types';

interface UiProgressColorInterface {
    class: string;
}

export const ui_progress_colors: { [key in UiColors]: UiProgressColorInterface } = {
    primary: { class: 'progress-primary' },
    secondary: { class: 'progress-secondary' },
    accent: { class: 'progress-accent' },
    neutral: { class: 'progress-neutral' },
    info: { class: 'progress-info' },
    success: { class: 'progress-success' },
    warning: { class: 'progress-warning' },
    error: { class: 'progress-error' },
    ghost: { class: 'progress-ghost' },
};
