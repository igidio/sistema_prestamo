import {
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { InputDirective } from '../ui-input/input.directive';
import { UiIcon } from '../ui-icon/ui-icon';
import {
  select_menu_colors,
  select_menu_image_shapes,
  select_menu_sizes,
  type SelectMenuColor,
  type SelectMenuFetcher,
  type SelectMenuImageShape,
  type SelectMenuOption,
  type SelectMenuSize,
} from './ui-select-menu-properties';

export type {
  SelectMenuColor,
  SelectMenuFetcher,
  SelectMenuImageShape,
  SelectMenuOption,
  SelectMenuSize,
  SelectMenuValue,
} from './ui-select-menu-properties';

let next_select_menu_id = 0;

@Component({
  selector: 'ui-select-menu',
  templateUrl: './ui-select-menu.html',
  imports: [UiIcon],
  providers: [
    {
      provide: FieldControllable,
      useExisting: UiSelectMenu,
    },
  ],
  hostDirectives: [
    {
      directive: InputDirective,
      inputs: ['field', 'value'],
      outputs: ['valueChange'],
    },
  ],
})
export class UiSelectMenu extends UiFieldControl implements FieldControllable {
  readonly model = inject(InputDirective<string | number>).adapter;
  private readonly destroy_ref = inject(DestroyRef);
  private readonly menu_input = viewChild<ElementRef<HTMLInputElement>>('menu_input');

  options = input<SelectMenuOption[]>([]);

  fetch_options = input<SelectMenuFetcher | null>(null);
  placeholder = input<string>('');
  color = input<SelectMenuColor>();
  size = input<SelectMenuSize>('md');

  clearable = input(false, { transform: booleanAttribute });
  disabled = input(false, { transform: booleanAttribute });

  /**
   * Renders only the option icon/image inside the listbox.
   * The label stays accessible through `aria-label` and is still shown in the field.
   */
  hide_option_label = input(false, { transform: booleanAttribute });
  /** Default shape for option images that do not define their own `image_shape`. */
  image_shape = input<SelectMenuImageShape>('square');

  debounce_time = input<number>(300);

  min_search_length = input<number>(0);
  empty_text = input<string>('No options available');
  loading_text = input<string>('Loading...');
  min_search_text = input<string>('Keep typing to search...');
  clear_label = input<string>('Clear selection');

  readonly is_open = signal(false);
  readonly is_loading = signal(false);
  readonly query = signal('');
  readonly active_index = signal(-1);

  private readonly fetched_options = signal<SelectMenuOption[] | null>(null);
  private readonly selected_cache = signal<SelectMenuOption | null>(null);
  readonly menu_id = signal(`select-menu-${++next_select_menu_id}`);

  private debounce_timer: number | null = null;
  private fetch_request_id = 0;

  constructor() {
    super();
    effect(() => {
      const selected = this.selected_option();
      const value = this.model().get();
      untracked(() => {
        if (selected) {
          this.query.set(selected.label);
        } else if (this.is_empty_value(value)) {
          this.query.set('');
        }
      });
    });
    this.destroy_ref.onDestroy(() => this.cancel_debounce());
  }

  override ngAfterContentInit() {
    super.ngAfterContentInit();
    if (this.id_value) {
      this.menu_id.set(`${this.id_value}-listbox`);
    }
  }

  readonly current_options = computed<SelectMenuOption[]>(
    () => this.fetched_options() ?? this.options(),
  );

  readonly selected_option = computed<SelectMenuOption | null>(() => {
    const value = this.model().get();
    if (this.is_empty_value(value)) return null;

    const found = this.current_options().find((option) => option.value === value);
    if (found) return found;

    const cached = this.selected_cache();
    return cached && cached.value === value ? cached : null;
  });

  readonly visible_options = computed<SelectMenuOption[]>(() => {
    const options = this.current_options();
    if (this.fetch_options()) return options;

    const query = this.query().trim().toLowerCase();
    if (!query) return options;

    const selected = this.selected_option();
    if (selected && selected.label.toLowerCase() === query) return options;

    return options.filter((option) =>
      `${option.label} ${option.description ?? ''}`.toLowerCase().includes(query),
    );
  });

  readonly below_min_length = computed(
    () => this.query().trim().length < this.min_search_length(),
  );

  readonly show_clear = computed(
    () =>
      this.clearable() &&
      !this.disabled() &&
      (this.selected_option() !== null || this.query().length > 0),
  );

  readonly active_descendant = computed(() => {
    const index = this.active_index();
    return this.is_open() && index >= 0 ? this.option_id(index) : null;
  });

  readonly chevron_icon = computed(() => (this.is_open() ? 'chevron_up' : 'chevron_down'));

  readonly list_label = computed(() => this.placeholder() || 'Options');

  get field_classes(): string {
    const classes = ['input', 'w-full'];

    if (this.has_error()) {
      classes.push('input-error');
    } else {
      const color = this.color();
      if (color) classes.push(select_menu_colors[color].class);
    }

    classes.push(select_menu_sizes[this.size()].class);
    return classes.filter(Boolean).join(' ');
  }

  has_error = computed<boolean>(() => {
    const field = this.field();
    return Boolean(field && field().touched() && this.error_message());
  });

  option_id(index: number): string {
    return `${this.menu_id()}-option-${index}`;
  }

  is_selected(option: SelectMenuOption): boolean {
    return this.selected_option()?.value === option.value;
  }

  /** Keeps the label visible when there is no visual, so the option is never empty. */
  shows_option_label(option: SelectMenuOption): boolean {
    if (!this.hide_option_label()) return true;
    return !option.icon && !option.image;
  }

  option_image_class(option: SelectMenuOption): string {
    const shape = option.image_shape ?? this.image_shape();
    return select_menu_image_shapes[shape].class;
  }

  /** The image is decorative while the label is rendered next to it. */
  option_image_alt(option: SelectMenuOption): string {
    return this.shows_option_label(option) ? '' : (option.image_alt ?? option.label);
  }

  handle_focus(): void {
    if (this.disabled()) return;

    this.open_menu();

    if (!this.fetch_options()) return;

    if (this.below_min_length()) {
      this.fetched_options.set([]);
      return;
    }

    this.fetch('', true);
  }

  handle_blur(): void {
    this.close_menu();
    this.model().touched();

    const selected = this.selected_option();
    this.query.set(selected?.label ?? '');
  }

  handle_input(value: string): void {
    this.query.set(value);
    this.model().dirty();
    this.is_open.set(true);
    this.active_index.set(-1);

    if (!this.fetch_options()) return;

    if (this.below_min_length()) {
      this.cancel_debounce();
      this.is_loading.set(false);
      this.fetched_options.set([]);
      return;
    }

    this.fetch(value);
  }

  handle_keydown(event: KeyboardEvent): void {
    if (this.disabled() || event.isComposing) return;

    const options = this.visible_options();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.is_open()) {
          this.handle_focus();
          return;
        }
        this.move_active(1, options);
        return;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.is_open()) {
          this.handle_focus();
          return;
        }
        this.move_active(-1, options);
        return;
      case 'Home':
        if (!this.is_open()) return;
        event.preventDefault();
        this.active_index.set(this.first_enabled_index(options));
        return;
      case 'End':
        if (!this.is_open()) return;
        event.preventDefault();
        this.active_index.set(this.last_enabled_index(options));
        return;
      case 'Enter': {
        if (!this.is_open()) return;
        event.preventDefault();
        const option = options[this.active_index()];
        if (option) this.select_option(option);
        return;
      }
      case 'Escape': {
        if (!this.is_open()) return;
        event.preventDefault();
        this.close_menu();
        this.query.set(this.selected_option()?.label ?? '');
        return;
      }
      case 'Tab':
        this.close_menu();
        return;
    }
  }

  select_option(option: SelectMenuOption): void {
    if (option.disabled) return;

    this.selected_cache.set(option);
    this.model().set(option.value);
    this.model().dirty();
    this.query.set(option.label);
    this.close_menu();
    this.menu_input()?.nativeElement.blur();
  }

  clear_selection(): void {
    this.selected_cache.set(null);
    this.fetched_options.set(null);
    this.model().set(null);
    this.model().dirty();
    this.query.set('');
    this.active_index.set(-1);
    this.close_menu();
  }

  private open_menu(): void {
    this.is_open.set(true);

    const options = this.visible_options();
    const selected_index = options.findIndex((option) => this.is_selected(option));
    this.active_index.set(
      selected_index >= 0 ? selected_index : this.first_enabled_index(options),
    );
  }

  private close_menu(): void {
    this.is_open.set(false);
    this.active_index.set(-1);
    this.fetched_options.set(null);
  }

  private move_active(delta: number, options: SelectMenuOption[]): void {
    if (options.length === 0) return;

    let index = this.active_index();
    if (index < 0) index = delta > 0 ? -1 : 0;

    for (let step = 0; step < options.length; step++) {
      index = (index + delta + options.length) % options.length;
      if (!options[index].disabled) {
        this.active_index.set(index);
        return;
      }
    }
  }

  private first_enabled_index(options: SelectMenuOption[]): number {
    return options.findIndex((option) => !option.disabled);
  }

  private last_enabled_index(options: SelectMenuOption[]): number {
    for (let index = options.length - 1; index >= 0; index--) {
      if (!options[index].disabled) return index;
    }
    return -1;
  }

  private fetch(search: string, immediate = false): void {
    this.cancel_debounce();

    if (immediate) {
      void this.run_fetch(search);
      return;
    }

    this.debounce_timer = window.setTimeout(() => {
      this.debounce_timer = null;
      void this.run_fetch(search);
    }, this.debounce_time());
  }

  private async run_fetch(search: string): Promise<void> {
    const fetcher = this.fetch_options();
    if (!fetcher) return;

    const request_id = ++this.fetch_request_id;
    this.is_loading.set(true);

    try {
      const options = await fetcher(search);
      if (request_id !== this.fetch_request_id) return;
      this.fetched_options.set(options);
      this.active_index.set(this.first_enabled_index(options));
    } catch {
      if (request_id !== this.fetch_request_id) return;
      this.fetched_options.set([]);
      this.active_index.set(-1);
    } finally {
      if (request_id === this.fetch_request_id) {
        this.is_loading.set(false);
      }
    }
  }

  private cancel_debounce(): void {
    if (this.debounce_timer !== null) {
      clearTimeout(this.debounce_timer);
      this.debounce_timer = null;
    }
  }

  private is_empty_value(value: unknown): boolean {
    return value === null || value === undefined || value === '';
  }
}
