import type { UiColors } from '../ui-types';

export type UiBadgeSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface UiBadgeSizeInterface {
    class: string;
}

export const ui_badge_sizes: { [key in UiBadgeSizes]: UiBadgeSizeInterface } = {
    xs: { class: 'badge-xs' },
    sm: { class: 'badge-sm' },
    md: { class: '' },
    lg: { class: 'badge-lg' },
    xl: { class: 'badge-xl' },
};

interface UiBadgeColorInterface {
    class: string;
}

export const ui_badge_variants: { [key in UiColors]: UiBadgeColorInterface } = {
    primary: { class: 'badge-primary' },
    secondary: { class: 'badge-secondary' },
    accent: { class: 'badge-accent' },
    neutral: { class: 'badge-neutral' },
    info: { class: 'badge-info' },
    success: { class: 'badge-success' },
    warning: { class: 'badge-warning' },
    error: { class: 'badge-error' },
    ghost: { class: 'badge-ghost' },
};

export type UiBadgeTypes = 'soft' | 'outline' | 'dash';

interface UiBadgeTypeInterface {
    class: string;
}

export const ui_badge_types: { [key in UiBadgeTypes]: UiBadgeTypeInterface } = {
    soft: { class: 'badge-soft' },
    outline: { class: 'badge-outline' },
    dash: { class: 'badge-dash' },
};
