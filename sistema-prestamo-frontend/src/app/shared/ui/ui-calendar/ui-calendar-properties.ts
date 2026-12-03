import type { TypesCalendar } from 'vanilla-calendar-pro';

export type CalendarMode = TypesCalendar;
export type CalendarTimeMode = 12 | 24;
export type CalendarValue = string | string[];

const calendar_modes: CalendarMode[] = ['default', 'month', 'year', 'multiple', 'week'];
const calendar_time_modes: CalendarTimeMode[] = [12, 24];

export { calendar_modes, calendar_time_modes };
