import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import type { user_role } from '../../core/interfaces/session.interface';
import { SessionService } from '../../core/services/session.service';
import { UiButton } from '../../shared/ui/ui-button/ui-button';
import { UiIcon } from '../../shared/ui/ui-icon/ui-icon';
import { UiThemeController } from '../../shared/ui/ui-themecontroller/ui-themecontroller';
import { navigation_items } from './navigation';

const role_labels: Record<user_role, string> = {
  admin: 'Administrador',
  advisor: 'Asesor',
  cashier: 'Cajero',
};

@Component({
  selector: 'admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, UiButton, UiIcon, UiThemeController],
  templateUrl: './AdminLayout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AdminLayout {
  private session = inject(SessionService);

  protected readonly user = this.session.user;
  protected readonly mobile_open = signal(false);
  protected readonly items = computed(() =>
    navigation_items.filter((item) => this.session.has_feature(item.feature)),
  );
  protected readonly full_name = computed(() => {
    const user = this.user();

    return user ? `${user.profile.first_name} ${user.profile.last_name}` : '';
  });
  protected readonly role_label = computed(() => {
    const user = this.user();

    return user ? role_labels[user.role] : '';
  });

  protected toggle_mobile(): void {
    this.mobile_open.update((value) => !value);
  }

  protected close_mobile(): void {
    this.mobile_open.set(false);
  }

  protected async logout(): Promise<void> {
    await this.session.logout();
  }
}
