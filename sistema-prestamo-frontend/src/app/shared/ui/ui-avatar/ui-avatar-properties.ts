export type UiAvatarSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface UiAvatarSizeInterface {
    class: string;
}

export const ui_avatar_sizes: { [key in UiAvatarSizes]: UiAvatarSizeInterface } = {
    xs: { class: 'w-8' },
    sm: { class: 'w-12' },
    md: { class: 'w-16' },
    lg: { class: 'w-24' },
    xl: { class: 'w-32' },
};

export type UiAvatarVariants = 'none' | 'online' | 'offline';

interface UiAvatarVariantInterface {
    class: string;
}

export const ui_avatar_variants: { [key in UiAvatarVariants]: UiAvatarVariantInterface } = {
    none: { class: '' },
    online: { class: 'avatar-online' },
    offline: { class: 'avatar-offline' },
};

export type UiAvatarShapes = 'circle' | 'rounded' | 'rounded-xl' | 'squircle' | 'heart' | 'hexagon';

interface UiAvatarShapeInterface {
    class: string;
}

export const ui_avatar_shapes: { [key in UiAvatarShapes]: UiAvatarShapeInterface } = {
    'circle': { class: 'rounded-full' },
    'rounded': { class: 'rounded' },
    'rounded-xl': { class: 'rounded-xl' },
    'squircle': { class: 'mask mask-squircle' },
    'heart': { class: 'mask mask-heart' },
    'hexagon': { class: 'mask mask-hexagon-2' },
};
