export type UiModalBackdrop = 'static' | 'dynamic';

export type UiModalSize = 'sm' | 'md' | 'lg' | 'xl';

export const ui_modal_sizes: { [key in UiModalSize]: { class: string } } = {
  sm: { class: 'max-w-md' },
  md: { class: 'max-w-lg' },
  lg: { class: 'max-w-4xl' },
  xl: { class: 'max-w-7xl' },
};
