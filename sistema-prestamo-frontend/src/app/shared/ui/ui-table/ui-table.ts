import {
    afterRenderEffect,
    booleanAttribute,
    Component,
    computed,
    ElementRef,
    inject,
    input,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import type { TableField } from './ui-table-helper';
import type { ComponentInputsWide } from '../component-inputs';
import { UiButton } from '../ui-button/ui-button';
import { UiIcon } from '../ui-icon/ui-icon';
import type { IconValue } from '../ui-icon/icons';
import { ui_table_sizes, type UiTableSizes } from './ui-table-properties';
import { TableSlotDirective } from './modules/table-slot.directive';

export interface PaginationResponse<T> {
    count: number;
    data: T[];
    is_last_page: boolean;
    limit: number;
    offset: number;
}

interface StickyOffsets {
    left: (number | null)[];
    right: (number | null)[];
}

@Component({
    selector: 'ui-table',
    templateUrl: './ui-table.html',
    imports: [NgComponentOutlet, UiButton, UiIcon],
    hostDirectives: [
        {
            directive: TableSlotDirective,
            inputs: ['use_params'],
        },
    ],
})
export class UiTable<T> {
    slot_directive = inject(TableSlotDirective);
    sticky_offsets = signal<StickyOffsets>({ left: [], right: [] });
    private offsets_key = '';
    private table_ref = viewChild<ElementRef<HTMLTableElement>>('table_ref');
    content = input<PaginationResponse<T> | undefined>();
    fields = input.required<TableField<T, any>[]>();
    expandable = input<TableField<T, any> | undefined>(undefined);
    zebra = input(false, { transform: booleanAttribute });
    pin_rows = input(false, { transform: booleanAttribute });
    pin_cols = input(false, { transform: booleanAttribute });
    size = input<UiTableSizes>('md');
    bordered = input(false, { transform: booleanAttribute });

    on_sort = output<{ sort_by: string | null; order: 'asc' | 'desc' | null }>();

    sort_column = signal<string | null>(null);
    sort_order = signal<'asc' | 'desc' | null>(null);
    expanded_rows = signal<Set<number>>(new Set());

    sortable_columns = computed(() =>
        this.fields()
            .filter((f) => f.options?.sortable && f.name)
            .map((f) => f.name as string),
    );

    constructor() {
        afterRenderEffect(() => this.measure_sticky_offsets());
    }

    protected get table_classes(): string {
        const classes = ['table'];
        classes.push(ui_table_sizes[this.size()].class);
        if (this.zebra()) classes.push('table-zebra');
        if (this.pin_rows()) classes.push('table-pin-rows');
        if (this.pin_cols()) classes.push('table-pin-cols');
        return classes.filter(Boolean).join(' ');
    }

    protected get wrapper_classes(): string {
        return this.bordered()
            ? 'overflow-x-auto rounded-box border border-base-content/5 bg-base-100'
            : 'overflow-x-auto';
    }

    show_loading(): boolean {
        return !this.content();
    }

    show_empty(): boolean {
        const c = this.content();
        return !!c && (!c.data || c.data.length === 0);
    }

    showing_from(): number {
        const c = this.content();
        if (!c) return 0;
        return (c.offset || 0) + 1;
    }

    showing_to(): number {
        const c = this.content();
        if (!c) return 0;
        return (c.offset || 0) + (c.data?.length || 0);
    }

    sort_by_field(field: TableField<T, any>): void {
        this.sort_by(String(field.name ?? ''));
    }

    sort_by(name: string) {
        if (!name || !this.sortable_columns().includes(name)) return;

        let order: 'asc' | 'desc' | null = null;
        if (this.sort_column() !== name) {
            order = 'asc';
        } else {
            order = this.sort_order() === 'asc' ? 'desc' : this.sort_order() === 'desc' ? null : 'asc';
        }

        this.sort_column.set(order ? name : null);
        this.sort_order.set(order);
        this.on_sort.emit({ sort_by: order ? name : null, order });
    }

    field_is_sortable(field: TableField<T, any>): boolean {
        return this.is_sortable(String(field.name ?? ''));
    }

    is_sortable(name: string): boolean {
        return !!name && this.sortable_columns().includes(name);
    }

    field_sort_icon(field: TableField<T, any>): IconValue | null {
        const name = String(field.name ?? '');
        if (this.sort_column() !== name || !this.sort_order()) return null;
        return this.sort_order() === 'asc' ? 'chevron_up' : 'chevron_down';
    }

    field_has_sort_icon(field: TableField<T, any>): boolean {
        const name = String(field.name ?? '');
        return this.sort_column() === name && !!this.sort_order();
    }

    sort_icon(name: string): IconValue | null {
        if (this.sort_column() !== name || !this.sort_order()) return null;
        return this.sort_order() === 'asc' ? 'chevron_up' : 'chevron_down';
    }

    field_sort_header_classes(field: TableField<T, any>): string {
        const name = String(field.name ?? '');
        const parts: string[] = [];
        if (name && this.sortable_columns().includes(name)) {
            parts.push('cursor-pointer', 'hover:text-primary');
        }
        if (this.sort_column() === name && this.sort_order()) {
            parts.push('text-primary');
        }
        return parts.join(' ');
    }

    is_expanded(index: number): boolean {
        return this.expanded_rows().has(index);
    }

    toggle_expanded(index: number) {
        this.expanded_rows.update((prev) => {
            const next = new Set(prev);
            next.has(index) ? next.delete(index) : next.add(index);
            return next;
        });
    }

    get_component_inputs(field: TableField<T, any>, row: T): ComponentInputsWide<any> | undefined {
        return field.getInputs?.(row);
    }

    row_classes(row_idx: number): string {
        return this.is_expanded(row_idx) ? 'bg-base-200' : '';
    }

    header_cell_classes(field: TableField<T, any>): string {
        const parts: string[] = ['px-6 py-3 font-medium text-base-content'];
        this.push_fixed_classes(parts, field, true);
        return parts.join(' ');
    }

    cell_classes(field: TableField<T, any>, row_idx?: number): string {
        const parts: string[] = [];
        if (field.options?.take_width) parts.push('w-full');
        if (field.onClick) parts.push('cursor-pointer');
        this.push_fixed_classes(parts, field, false, row_idx);
        return parts.join(' ');
    }

    private push_fixed_classes(
        parts: string[],
        field: TableField<T, any>,
        is_header: boolean,
        row_idx?: number,
    ): void {
        const fixed = field.options?.fixed;
        if (!fixed) return;

        const zebra_row = row_idx !== undefined && this.zebra() && row_idx % 2 === 1;

        parts.push('sticky');
        parts.push(is_header ? 'z-20' : 'z-10');
        parts.push(zebra_row ? 'bg-base-200' : 'bg-base-100');
        parts.push(fixed === 'left' ? 'border-r' : 'border-l', 'border-base-content/10');
    }

    sticky_left(index: number): number | null {
        return this.sticky_offsets().left[index] ?? null;
    }

    sticky_right(index: number): number | null {
        return this.sticky_offsets().right[index] ?? null;
    }

    private measure_sticky_offsets(): void {
        const table = this.table_ref()?.nativeElement;
        const fields = this.fields();
        const left: (number | null)[] = [];
        const right: (number | null)[] = [];

        if (!table || !this.content() || !fields.some((field) => field.options?.fixed)) {
            this.apply_offsets(left, right);
            return;
        }

        const leading_cells = this.expandable() ? 1 : 0;
        const headers = Array.from(table.querySelectorAll<HTMLTableCellElement>('thead th'));
        const widths = fields.map(
            (_, index) => headers[index + leading_cells]?.getBoundingClientRect().width ?? 0,
        );

        let accumulated = 0;
        fields.forEach((field, index) => {
            if (field.options?.fixed !== 'left') return;
            left[index] = accumulated;
            accumulated += widths[index];
        });

        accumulated = 0;
        for (let index = fields.length - 1; index >= 0; index--) {
            if (fields[index].options?.fixed !== 'right') continue;
            right[index] = accumulated;
            accumulated += widths[index];
        }

        this.apply_offsets(left, right);
    }

    private apply_offsets(left: (number | null)[], right: (number | null)[]): void {
        const key = JSON.stringify([left, right]);
        if (key === this.offsets_key) return;
        this.offsets_key = key;
        this.sticky_offsets.set({ left, right });
    }

    cell_style(field: TableField<T, any>): string {
        return field.onClick ? 'pointer' : 'default';
    }
}
