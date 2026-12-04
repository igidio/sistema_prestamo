import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { UiCalendar } from '../../ui/ui-calendar/ui-calendar';
import { UiIcon } from '../../ui/ui-icon/ui-icon';

@Component({
  selector: 'date-range',
  imports: [UiCalendar, UiIcon],
  templateUrl: './date-range.html',
  host: { class: 'col-span-full block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateRange {
  idfield = input.required<string>();
  from_label = input('Desde');
  to_label = input('Hasta');
  min = input('');
  max = input('');

  from = model<string>('');
  to = model<string>('');

  protected readonly from_id = computed(() => `${this.idfield()}-from`);
  protected readonly to_id = computed(() => `${this.idfield()}-to`);
  protected readonly from_max = computed(() => this.to() || this.max());
  protected readonly to_min = computed(() => this.from() || this.min());
}
