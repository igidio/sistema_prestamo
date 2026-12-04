import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import type { IconValue } from '../../../../shared/ui/ui-icon/icons';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import type { UiColors } from '../../../../shared/ui/ui-types';

const tone_classes: Record<UiColors, string> = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/20 text-secondary-content',
  accent: 'bg-accent/15 text-accent-content',
  neutral: 'bg-base-300 text-base-content/70',
  info: 'bg-info/25 text-info-content',
  success: 'bg-success/25 text-success-content',
  warning: 'bg-warning/25 text-warning-content',
  error: 'bg-error/15 text-error-content',
  ghost: 'bg-base-200 text-base-content/60',
};

@Component({
  selector: 'dashboard-metric-card',
  imports: [RouterLink, UiCard, UiIcon],
  templateUrl: './dashboard-metric-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardMetricCard {
  label = input.required<string>();
  value = input.required<string>();
  hint = input('');
  icon = input.required<IconValue>();
  color = input<UiColors>('primary');
  link = input.required<string>();
  query = input<Record<string, string> | null>(null);

  protected readonly icon_classes = computed(
    () =>
      `flex size-11 shrink-0 items-center justify-center rounded-2xl ${tone_classes[this.color()]}`,
  );
}
