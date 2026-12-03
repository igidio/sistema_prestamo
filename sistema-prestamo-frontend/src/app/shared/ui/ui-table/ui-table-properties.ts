export type UiTableSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const ui_table_sizes: { [key in UiTableSizes]: { class: string } } = {
    xs: { class: 'table-xs' },
    sm: { class: 'table-sm' },
    md: { class: '' },
    lg: { class: 'table-lg' },
    xl: { class: 'table-xl' },
};
