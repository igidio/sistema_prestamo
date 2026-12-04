import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../../../core/services/session.service';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import type { UiBreadcrumbsItem } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs-properties';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { DashboardMetricCard } from '../../components/dashboard-metric-card/dashboard-metric-card';
import { DashboardOverdueCard } from '../../components/dashboard-overdue-card/dashboard-overdue-card';
import { DashboardSummaryCard } from '../../components/dashboard-summary-card/dashboard-summary-card';
import { DashboardService, type dashboard_response } from '../../services/dashboard.service';

@Component({
  selector: 'dashboard-page',
  imports: [
    CurrencyBsPipe,
    RouterLink,
    UiAlert,
    UiBreadcrumbs,
    UiButton,
    DashboardMetricCard,
    DashboardOverdueCard,
    DashboardSummaryCard,
  ],
  templateUrl: './dashboard-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DashboardPage implements OnInit {
  private service = inject(DashboardService);
  private session = inject(SessionService);

  protected readonly crumbs: UiBreadcrumbsItem[] = [
    { label: 'Inicio', route: '/dashboard' },
    { label: 'Panel', route: '' },
  ];
  protected readonly first_name = computed(() => this.session.user()?.profile.first_name ?? '');
  protected readonly can_lend = computed(() => this.session.has_role(['admin', 'advisor']));
  protected readonly dashboard = signal<dashboard_response | null>(null);
  protected readonly error = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      this.dashboard.set(await this.service.get());
    } catch {
      this.error.set('No se pudieron cargar los indicadores.');
    }
  }
}
