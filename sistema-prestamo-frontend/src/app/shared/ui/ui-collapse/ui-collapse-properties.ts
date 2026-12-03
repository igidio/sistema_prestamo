export type UiCollapseIcons = 'arrow' | 'mathsigns';

export const ui_collapse_icons: { [key in UiCollapseIcons]: { class: string } } = {
  arrow: { class: 'collapse-arrow' },
  mathsigns: { class: 'collapse-plus' },
};
