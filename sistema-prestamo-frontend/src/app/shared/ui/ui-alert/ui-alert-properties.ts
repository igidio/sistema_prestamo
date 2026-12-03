import type { UiColors } from '../ui-types';

export type UiAlertTypes = 'default' | 'soft' | 'outline' | 'dash';

interface UiAlertTypeInterface {
    class: string;
}

export const ui_alert_types: { [key in UiAlertTypes]: UiAlertTypeInterface } = {
    default: { class: '' },
    soft: { class: 'alert-soft' },
    outline: { class: 'alert-outline' },
    dash: { class: 'alert-dash' },
};

interface UiAlertColorInterface {
    class: string;
}

export const ui_alert_variants: { [key in UiColors]: UiAlertColorInterface } = {
    primary: { class: 'alert-primary' },
    secondary: { class: 'alert-secondary' },
    accent: { class: 'alert-accent' },
    neutral: { class: 'alert-neutral' },
    info: { class: 'alert-info' },
    success: { class: 'alert-success' },
    warning: { class: 'alert-warning' },
    error: { class: 'alert-error' },
    ghost: { class: 'alert-ghost' },
};
