import type { UiColors } from '../ui-types';

export type UiDividerOrientation = 'horizontal' | 'vertical';
export type UiDividerPosition = 'start' | 'center' | 'end';
export type UiDividerColors = Exclude<UiColors, 'ghost'>;

export const ui_divider_colors: { [key in UiDividerColors]: { class: string } } = {
    primary: { class: 'divider-primary' },
    secondary: { class: 'divider-secondary' },
    accent: { class: 'divider-accent' },
    neutral: { class: 'divider-neutral' },
    info: { class: 'divider-info' },
    success: { class: 'divider-success' },
    warning: { class: 'divider-warning' },
    error: { class: 'divider-error' },
};

export const ui_divider_positions: { [key in UiDividerPosition]: { class: string } } = {
    start: { class: 'divider-start' },
    center: { class: '' },
    end: { class: 'divider-end' },
};
