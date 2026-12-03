export type UiSwapEffect = 'rotate' | 'flip';

export const ui_swap_effects: { [key in UiSwapEffect]: { class: string } } = {
    rotate: { class: 'swap-rotate' },
    flip: { class: 'swap-flip' },
};
