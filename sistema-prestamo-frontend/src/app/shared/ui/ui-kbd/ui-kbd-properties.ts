export type UiKbdSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface UiKbdSizeInterface {
    class: string;
}

export const ui_kbd_sizes: { [key in UiKbdSizes]: UiKbdSizeInterface } = {
    xs: { class: 'kbd-xs' },
    sm: { class: 'kbd-sm' },
    md: { class: '' },
    lg: { class: 'kbd-lg' },
    xl: { class: 'kbd-xl' },
};
