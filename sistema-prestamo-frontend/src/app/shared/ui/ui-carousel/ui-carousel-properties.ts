export type UiCarouselSnap = 'start' | 'center' | 'end';

export const ui_carousel_snaps: { [key in UiCarouselSnap]: { class: string } } = {
    start: { class: '' },
    center: { class: 'carousel-center' },
    end: { class: 'carousel-end' },
};
