import type { UiColors } from '../ui-types';

export type UiLoadingTypes = 'spinner' | 'dots' | 'ring' | 'ball' | 'bars' | 'infinity';

interface UiLoadingTypeInterface {
    class: string;
}

export const ui_loading_types: { [key in UiLoadingTypes]: UiLoadingTypeInterface } = {
    spinner: { class: 'loading-spinner' },
    dots: { class: 'loading-dots' },
    ring: { class: 'loading-ring' },
    ball: { class: 'loading-ball' },
    bars: { class: 'loading-bars' },
    infinity: { class: 'loading-infinity' },
};

export type UiLoadingSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface UiLoadingSizeInterface {
    class: string;
}

export const ui_loading_sizes: { [key in UiLoadingSizes]: UiLoadingSizeInterface } = {
    xs: { class: 'loading-xs' },
    sm: { class: 'loading-sm' },
    md: { class: '' },
    lg: { class: 'loading-lg' },
    xl: { class: 'loading-xl' },
};

interface UiLoadingColorInterface {
    class: string;
}

export const ui_loading_colors: { [key in UiColors]: UiLoadingColorInterface } = {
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
