import type { UiColors } from '../ui-types';

export type CheckboxSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const checkbox_sizes: Record<CheckboxSize, string> = {
    xs: 'checkbox-xs',
    sm: 'checkbox-sm',
    md: 'checkbox-md',
    lg: 'checkbox-lg',
    xl: 'checkbox-xl',
};
