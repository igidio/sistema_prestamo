import type { UiColors } from '../ui-types';

export type UiStatusSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface UiStatusSizeInterface {
    class: string;
}

export const ui_status_sizes: { [key in UiStatusSizes]: UiStatusSizeInterface } = {
    xs: { class: 'status-xs' },
    sm: { class: 'status-sm' },
    md: { class: '' },
    lg: { class: 'status-lg' },
    xl: { class: 'status-xl' },
};

interface UiStatusColorInterface {
    class: string;
}

export const ui_status_colors: { [key in UiColors]: UiStatusColorInterface } = {
    primary: { class: 'status-primary' },
    secondary: { class: 'status-secondary' },
    accent: { class: 'status-accent' },
    neutral: { class: 'status-neutral' },
    info: { class: 'status-info' },
    success: { class: 'status-success' },
    warning: { class: 'status-warning' },
    error: { class: 'status-error' },
    ghost: { class: 'status-neutral' },
};
