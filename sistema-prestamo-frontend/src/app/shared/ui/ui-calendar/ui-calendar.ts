import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  NgZone,
  viewChild,
} from '@angular/core';
import { Calendar, type DatesArr, type Options } from 'vanilla-calendar-pro';
import { FieldControllable } from '../ui-field/field-controllable';
import { UiFieldControl } from '../ui-field/ui-field.directive';
import { input_colors, input_sizes, type InputSize } from '../ui-input/ui-input-properties';
import { InputDirective } from '../ui-input/input.directive';
import type { UiColors } from '../ui-types';
import type { CalendarMode, CalendarTimeMode, CalendarValue } from './ui-calendar-properties';
import { resolve_calendar_options } from './ui-calendar-options';

@Component({
  selector: 'ui-calendar',
  templateUrl: './ui-calendar.html',
  providers: [
    {
      provide: FieldControllable,
      useExisting: UiCalendar,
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
export class UiCalendar extends UiFieldControl implements FieldControllable {
  mode = input<CalendarMode>('default');
  min = input<string>('');
  max = input<string>('');
  displayMin = input<string>('');
  displayMax = input<string>('');
  disabledDates = input<string[]>([]);
  selectedYear = input<number | null>(null);
  selectedMonth = input<number | null>(null);
  timeSelector = input(false, { transform: booleanAttribute });
  timeSelectorMode = input<CalendarTimeMode>(24);
  multiple = input(false, { transform: booleanAttribute });
  inputMode = input(true, { transform: booleanAttribute });
  placeholder = input<string>('');
  color = input<UiColors>();
  size = input<InputSize>('md');
  disabled = input(false, { transform: booleanAttribute });
  options = input<Partial<Options>>({});

  readonly model = inject(InputDirective<CalendarValue>).adapter;

  readonly value_text = computed(() => {
    const value = this.model().get();
    if (Array.isArray(value)) return value.join(', ');
    return value ?? '';
  });

  private readonly host = viewChild<ElementRef<HTMLElement>>('host');
  private readonly zone = inject(NgZone);
  private readonly destroy_ref = inject(DestroyRef);
  private calendar: Calendar | null = null;
  private element: HTMLElement | null = null;
  private options_signature = '';
  private value_signature = '';

  get input_classes(): string {
    const classes = ['input'];
    const color = this.color();
    if (color) classes.push(input_colors[color].class);
    classes.push(input_sizes[this.size()].class);
    return classes.filter(Boolean).join(' ');
  }

  constructor() {
    super();
    afterNextRender(() => this.sync_calendar());
    effect(() => this.sync_calendar());
    this.destroy_ref.onDestroy(() => this.destroy_calendar());
  }

  private sync_calendar(): void {
    const element = this.host()?.nativeElement;
    if (!element) return;
    if (element !== this.element) {
      this.destroy_calendar();
      this.create_calendar(element);
      return;
    }
    this.apply_options();
  }

  private create_calendar(element: HTMLElement): void {
    const options = this.build_options();
    const { selectedDates, ...structure } = options;
    this.element = element;
    this.options_signature = JSON.stringify(structure);
    this.value_signature = this.dates_signature(selectedDates);
    this.zone.runOutsideAngular(() => {
      this.calendar = new Calendar(element, options);
      this.calendar.init();
    });
  }

  private destroy_calendar(): void {
    this.calendar?.destroy();
    this.calendar = null;
    this.element = null;
    this.options_signature = '';
    this.value_signature = '';
  }

  private apply_options(): void {
    if (!this.calendar) return;
    const options = this.build_options();
    const { selectedDates, ...structure } = options;
    const structure_signature = JSON.stringify(structure);

    if (structure_signature !== this.options_signature) {
      this.options_signature = structure_signature;
      this.value_signature = this.dates_signature(selectedDates);
      this.zone.runOutsideAngular(() => {
        this.calendar?.set(options, { dates: true, month: false, year: false });
      });
      return;
    }

    const next_signature = this.dates_signature(selectedDates);
    if (next_signature === this.value_signature) return;
    this.value_signature = next_signature;
    if (this.dates_signature(this.calendar.context.selectedDates) === next_signature) return;
    this.zone.runOutsideAngular(() => {
      this.calendar?.set({ selectedDates }, { dates: true, month: false, year: false });
    });
  }

  private dates_signature(dates: DatesArr | null | undefined): string {
    return (dates ?? []).map(String).join(',');
  }

  private build_options(): Options {
    return resolve_calendar_options({
      mode: this.mode(),
      min: this.min(),
      max: this.max(),
      display_min: this.displayMin(),
      display_max: this.displayMax(),
      disabled_dates: this.disabledDates(),
      selected_year: this.selectedYear(),
      selected_month: this.selectedMonth(),
      selected_dates: this.selected_dates(),
      time_selector: this.timeSelector(),
      time_selector_mode: this.timeSelectorMode(),
      multiple: this.multiple(),
      input_mode: this.inputMode(),
      options: this.options(),
      on_click_date: (self) => this.emit_value(self.context.selectedDates),
      on_change_time: (self) => this.emit_value(self.context.selectedDates),
      on_change_to_input: (self) => this.emit_value(self.context.selectedDates),
    });
  }

  private selected_dates(): string[] {
    const value = this.model().get();
    if (Array.isArray(value)) return value.map(String);
    return value ? [String(value)] : [];
  }

  private emit_value(dates: DatesArr): void {
    const normalized = dates.map(String);
    const value: CalendarValue = this.multiple() ? normalized : (normalized[0] ?? '');
    this.zone.run(() => {
      const model = this.model();
      model.set(value);
      model.dirty();
      model.touched();
    });
    this.close_picker();
  }

  private close_picker(): void {
    if (!this.inputMode() || this.timeSelector()) return;
    if (this.calendar?.selectionDatesMode !== 'single') return;
    this.calendar.hide();
  }
}
