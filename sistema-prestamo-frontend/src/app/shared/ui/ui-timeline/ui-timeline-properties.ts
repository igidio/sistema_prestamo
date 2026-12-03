import type { UiColors } from '../ui-types';
import type { IconValue } from '../ui-icon/icons';

export interface UiTimelineItem {
    text?: string;
    subtitle?: string;
    icon?: IconValue;
    color?: UiColors;
    description?: string;
}

export type UiTimelineDisposition = 'horizontal' | 'vertical';
