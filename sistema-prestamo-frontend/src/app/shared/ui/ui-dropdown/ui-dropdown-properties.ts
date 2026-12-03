export type UiDropdownPosition = 'top' | 'bottom' | 'left' | 'right';

export const ui_dropdown_positions: { [key in UiDropdownPosition]: { class: string } } = {
    top: { class: 'dropdown-top' },
    bottom: { class: 'dropdown-bottom' },
    left: { class: 'dropdown-left' },
    right: { class: 'dropdown-right' },
};

export type UiDropdownAlign = 'start' | 'end' | 'center';

export const ui_dropdown_aligns: { [key in UiDropdownAlign]: { class: string } } = {
    start: { class: 'dropdown-start' },
    end: { class: 'dropdown-end' },
    center: { class: '' }, // center is the default, no extra class needed
};
