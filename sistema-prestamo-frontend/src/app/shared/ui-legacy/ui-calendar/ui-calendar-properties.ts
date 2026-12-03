import type { UiColors } from '../../ui/ui-types';

export type CalendarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const calendar_sizes: Record<CalendarSize, string> = {
    xs: 'input-xs',
    sm: 'input-sm',
    md: 'input-md',
    lg: 'input-lg',
    xl: 'input-xl',
};

export { calendar_sizes };
