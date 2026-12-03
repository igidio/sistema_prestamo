import type { UiColors } from '../ui-types';

export type UiTooltipPositions = 'top' | 'bottom' | 'left' | 'right';

interface UiTooltipPositionInterface {
    class: string;
}

export const ui_tooltip_positions: { [key in UiTooltipPositions]: UiTooltipPositionInterface } = {
    top: { class: '' },
    bottom: { class: 'tooltip-bottom' },
    left: { class: 'tooltip-left' },
    right: { class: 'tooltip-right' },
};

interface UiTooltipColorInterface {
    class: string;
}

export const ui_tooltip_colors: { [key in UiColors]: UiTooltipColorInterface } = {
    primary: { class: 'tooltip-primary' },
    secondary: { class: 'tooltip-secondary' },
    accent: { class: 'tooltip-accent' },
    neutral: { class: 'tooltip-neutral' },
    info: { class: 'tooltip-info' },
    success: { class: 'tooltip-success' },
    warning: { class: 'tooltip-warning' },
    error: { class: 'tooltip-error' },
    ghost: { class: 'tooltip-ghost' },
};
