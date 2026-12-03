import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SessionService } from '../../../../core/services/session.service';
import { CurrencyBsPipe } from '../../../../shared/pipes/currency-bs.pipe';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';

@Component({
  selector: 'dashboard-page',
  imports: [UiCard, UiIcon, CurrencyBsPipe, DateDdMmYyyyPipe],
  templateUrl: './dashboard-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DashboardPage {
  private session = inject(SessionService);

  protected readonly full_name = computed(() => {
    const user = this.session.user();

    return user ? `${user.profile.first_name} ${user.profile.last_name}` : '';
  });
}
