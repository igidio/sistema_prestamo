import type { MessageColors } from '../ui-types';

export interface UiToastItem {
  id: number;
  message: string;
  type: MessageColors;
  duration: number;
  position: string;
}

export interface ToastOptions {
  message: string;
  type?: MessageColors;
  duration?: number;
  position?: string;
}

export const default_toast_position = 'toast-end toast-bottom';

export type UiToastHorizontal = 'start' | 'center' | 'end';

export const ui_toast_horizontal: { [key in UiToastHorizontal]: { class: string } } = {
  start: { class: 'toast-start' },
  center: { class: 'toast-center' },
  end: { class: '' },
};

// === Vertical Position ===
export type UiToastVertical = 'top' | 'middle' | 'bottom';

export const ui_toast_vertical: { [key in UiToastVertical]: { class: string } } = {
  top: { class: 'toast-top' },
  middle: { class: 'toast-middle' },
  bottom: { class: '' },
};
