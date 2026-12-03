export type UiHover3dcardShapes = 'soft' | 'hard';

export const ui_hover3dcard_shapes: { [key in UiHover3dcardShapes]: { class: string } } = {
    soft: { class: 'rounded-xl' },
    hard: { class: '' },
};
