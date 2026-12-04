import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { email, form, minLength, required, submit, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import type { ApiError, user_role } from '../../../../core/interfaces/session.interface';
import { SessionService } from '../../../../core/services/session.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import { UiBadge } from '../../../../shared/ui/ui-badge/ui-badge';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiTabs } from '../../../../shared/ui/ui-tabs/ui-tabs';
import { UiTabsItem } from '../../../../shared/ui/ui-tabs-item/ui-tabs-item';
import { AccountService } from '../../services/account.service';

const role_labels: Record<user_role, string> = {
  admin: 'Administrador',
  advisor: 'Asesor',
  cashier: 'Cajero',
};

@Component({
  selector: 'account-page',
  imports: [UiAlert, UiBadge, UiBreadcrumbs, UiButton, UiField, UiInput, UiTabs, UiTabsItem],
  templateUrl: './account-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AccountPage {
  private session = inject(SessionService);
  private account = inject(AccountService);
  private toast = inject(ToastService);
  private router = inject(Router);

  protected readonly user = this.session.user;
  protected readonly role_label = computed(() => {
    const user = this.user();

    return user ? role_labels[user.role] : '';
  });
  protected readonly profile_loading = signal(false);
  protected readonly password_loading = signal(false);
  protected readonly password_error = signal<string | null>(null);

  protected readonly profile_model = signal({
    first_name: this.user()?.profile.first_name ?? '',
    last_name: this.user()?.profile.last_name ?? '',
    phone: this.user()?.profile.phone ?? '',
    email: this.user()?.profile.email ?? '',
    address: this.user()?.profile.address ?? '',
  });

  protected readonly profile_form = form(this.profile_model, (path) => {
    required(path.first_name, { message: 'Ingresa los nombres.' });
    required(path.last_name, { message: 'Ingresa los apellidos.' });
    required(path.phone, { message: 'Ingresa el teléfono.' });
    required(path.email, { message: 'Ingresa el correo.' });
    email(path.email, { message: 'Ingresa un correo válido.' });
  });

  protected readonly password_model = signal({
    current_password: '',
    new_password: '',
    password_confirmation: '',
  });

  protected readonly password_form = form(this.password_model, (path) => {
    required(path.current_password, { message: 'Ingresa tu contraseña actual.' });
    required(path.new_password, { message: 'Ingresa la nueva contraseña.' });
    minLength(path.new_password, 8, {
      message: 'La contraseña debe tener al menos 8 caracteres.',
    });
    validate(path.password_confirmation, ({ value, valueOf }) =>
      value() === valueOf(path.new_password)
        ? null
        : {
            kind: 'password_mismatch',
            message: 'Las contraseñas no coinciden.',
          },
    );
  });

  protected async save_profile(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    if (this.profile_loading()) return;

    await submit(this.profile_form, async () => {
      this.profile_loading.set(true);

      try {
        await this.account.update_profile(this.profile_model());
        await this.session.load_me();
        this.toast.show({ message: 'Perfil actualizado.', type: 'success' });
      } finally {
        this.profile_loading.set(false);
      }
    });
  }

  protected async save_password(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    if (this.password_loading()) return;

    this.password_error.set(null);

    await submit(this.password_form, async () => {
      this.password_loading.set(true);

      try {
        const value = this.password_model();

        await this.account.change_password({
          current_password: value.current_password,
          new_password: value.new_password,
        });

        this.toast.show({ message: 'Contraseña actualizada.', type: 'success' });
        this.session.clear();
        await this.router.navigate(['/auth/login']);
      } catch (error) {
        const api_error = (error as { error?: ApiError }).error;

        this.password_error.set(api_error?.message ?? 'No se pudo cambiar la contraseña.');
      } finally {
        this.password_loading.set(false);
      }
    });
  }
}
