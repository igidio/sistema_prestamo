import type { UiColors } from '../ui-types';
import type { IconValue } from '../ui-icon/icons';

export interface UiStepsItem {
    icon?: IconValue;
    label: string;
    color?: UiColors;
}

export type UiStepsDirection = 'horizontal' | 'vertical';
