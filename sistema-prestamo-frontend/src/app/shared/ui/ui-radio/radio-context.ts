import { InjectionToken } from '@angular/core';
import type { RadioSize } from './ui-radio-properties';

export interface RadioGroupAccessor {
  get_name(): string;
  get_radio_class(): string;
  is_disabled(): boolean;
  get_selected(): any;
  on_select(value: any): void;
}

export const RADIO_GROUP = new InjectionToken<RadioGroupAccessor>('RADIO_GROUP');
