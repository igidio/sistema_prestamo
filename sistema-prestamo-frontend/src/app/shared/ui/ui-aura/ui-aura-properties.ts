// === Sizes ===
export type UiAuraSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const ui_aura_sizes: { [key in UiAuraSizes]: { class: string } } = {
    xs: { class: 'aura-xs' },
    sm: { class: 'aura-sm' },
    md: { class: '' },
    lg: { class: 'aura-lg' },
    xl: { class: 'aura-xl' },
};

// === Types ===
export type UiAuraTypes = 'dual' | 'rainbow' | 'holo' | 'glow' | 'gold' | 'silver';

export const ui_aura_types: { [key in UiAuraTypes]: { class: string } } = {
    dual: { class: 'aura-dual' },
    rainbow: { class: 'aura-rainbow' },
    holo: { class: 'aura-holo' },
    glow: { class: 'aura-glow' },
    gold: { class: 'aura-gold' },
    silver: { class: 'aura-silver' },
};
