export type UiAccordionArrow = 'none' | 'arrow';

export const ui_accordion_arrows: { [key in UiAccordionArrow]: { class: string } } = {
    none: { class: '' },
    arrow: { class: 'collapse-arrow' },
};
