import type {
  CalendarExtension,
  DateAny,
  DatesArr,
  MonthsCount,
  Options,
  PositionToInput,
  Range,
  WeekDayID,
} from 'vanilla-calendar-pro';
import { months, motion, time, weeks } from 'vanilla-calendar-pro';
import type { CalendarMode, CalendarTimeMode } from './ui-calendar-properties';

export interface UiCalendarConfig {
  locale: string;
  firstWeekday: WeekDayID;
  selectedWeekends: WeekDayID[];
  enableWeekNumbers: boolean;
  displayMonthsCount: MonthsCount;
  displayDatesOutside: boolean;
  displayDisabledDates: boolean;
  enableJumpToSelectedDate: boolean;
  animation: boolean;
  enableSwipe: boolean;
  themeAttrDetect: string;
  positionToInput: PositionToInput;
}

const ui_calendar_options: UiCalendarConfig = {
  locale: 'en',
  firstWeekday: 1,
  selectedWeekends: [0, 6],
  enableWeekNumbers: false,
  displayMonthsCount: 2,
  displayDatesOutside: true,
  displayDisabledDates: false,
  enableJumpToSelectedDate: true,
  animation: true,
  enableSwipe: false,
  themeAttrDetect: 'html[data-theme]',
  positionToInput: 'auto',
};

const ui_calendar_extensions: readonly CalendarExtension[] = [motion, time, weeks, months];

export interface CalendarOptionsInput {
  mode: CalendarMode;
  min: string;
  max: string;
  display_min: string;
  display_max: string;
  disabled_dates: string[];
  selected_year: number | null;
  selected_month: number | null;
  selected_dates: string[];
  time_selector: boolean;
  time_selector_mode: CalendarTimeMode;
  multiple: boolean;
  input_mode: boolean;
  options: Partial<Options>;
  on_click_date: Options['onClickDate'];
  on_change_time: Options['onChangeTime'];
  on_change_to_input: Options['onChangeToInput'];
}

function resolve_calendar_options(input: CalendarOptionsInput): Options {
  return {
    extensions: ui_calendar_extensions,
    type: input.mode,
    inputMode: input.input_mode,
    positionToInput: ui_calendar_options.positionToInput,
    locale: ui_calendar_options.locale,
    firstWeekday: ui_calendar_options.firstWeekday,
    selectedWeekends: ui_calendar_options.selectedWeekends,
    enableWeekNumbers: ui_calendar_options.enableWeekNumbers,
    displayDatesOutside: ui_calendar_options.displayDatesOutside,
    displayDisabledDates: ui_calendar_options.displayDisabledDates,
    enableJumpToSelectedDate: ui_calendar_options.enableJumpToSelectedDate,
    animation: ui_calendar_options.animation,
    enableSwipe: ui_calendar_options.enableSwipe,
    themeAttrDetect: ui_calendar_options.themeAttrDetect,
    selectionDatesMode: input.multiple ? 'multiple' : 'single',
    selectionTimeMode: input.time_selector ? input.time_selector_mode : false,
    selectedDates: input.selected_dates as DatesArr,
    ...(input.mode === 'multiple'
      ? { displayMonthsCount: ui_calendar_options.displayMonthsCount }
      : {}),
    ...(input.min ? { dateMin: input.min as DateAny } : {}),
    ...(input.max ? { dateMax: input.max as DateAny } : {}),
    ...(input.display_min ? { displayDateMin: input.display_min as DateAny } : {}),
    ...(input.display_max ? { displayDateMax: input.display_max as DateAny } : {}),
    ...(input.disabled_dates.length ? { disableDates: input.disabled_dates as DatesArr } : {}),
    ...(input.selected_year !== null ? { selectedYear: input.selected_year } : {}),
    ...(input.selected_month !== null ? { selectedMonth: input.selected_month as Range<12> } : {}),
    ...(input.on_click_date ? { onClickDate: input.on_click_date } : {}),
    ...(input.on_change_time ? { onChangeTime: input.on_change_time } : {}),
    ...(input.on_change_to_input ? { onChangeToInput: input.on_change_to_input } : {}),
    ...input.options,
  };
}

export { resolve_calendar_options, ui_calendar_extensions, ui_calendar_options };
