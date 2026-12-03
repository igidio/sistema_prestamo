export type UiPaginationSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type UiPaginationPageItem =
    | { type: 'page'; page: number; active: boolean }
    | { type: 'ellipsis' };
