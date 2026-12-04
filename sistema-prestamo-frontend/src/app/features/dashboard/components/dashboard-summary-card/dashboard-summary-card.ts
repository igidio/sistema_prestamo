import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';

@Component({
  selector: 'dashboard-summary-card',
  imports: [RouterLink, UiCard, UiIcon],
  templateUrl: './dashboard-summary-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardSummaryCard {
  capital = input.required<string>();
  intereses = input.required<string>();
  cobros = input.required<string>();
}
