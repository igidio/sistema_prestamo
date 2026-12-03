export type UiCardAction = () => void | Promise<unknown>;

export type UiCardSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const ui_card_sizes: { [key in UiCardSizes]: { class: string } } = {
  xs: { class: 'card-xs' },
  sm: { class: 'card-sm' },
  md: { class: 'card-md' },
  lg: { class: 'card-lg' },
  xl: { class: 'card-xl' },
};

export type UiCardStyle = 'border' | 'dash';

export const ui_card_styles: { [key in UiCardStyle]: { class: string } } = {
  border: { class: 'card-border' },
  dash: { class: 'card-dash' },
};
