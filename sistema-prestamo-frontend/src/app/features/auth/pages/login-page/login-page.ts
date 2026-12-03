import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, maxLength, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import type { ApiError } from '../../../../core/interfaces/session.interface';
import { SessionService } from '../../../../core/services/session.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';

interface LoginForm {
  identifier: string;
  password: string;
}

@Component({
  selector: 'login-page',
  imports: [RouterLink, UiAlert, UiButton, UiField, UiIcon, UiInput],
  templateUrl: './login-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class LoginPage {
  private session = inject(SessionService);
  private router = inject(Router);

  model = signal<LoginForm>({ identifier: '', password: '' });

  form = form(this.model, (path) => {
    required(path.identifier, { message: 'Ingresa tu usuario o correo.' });
    maxLength(path.identifier, 120, {
      message: 'El usuario o correo no puede superar los 120 caracteres.',
    });

    required(path.password, { message: 'Ingresa tu contraseña.' });
    maxLength(path.password, 200, {
      message: 'La contraseña no puede superar los 200 caracteres.',
    });
  });

  is_loading = signal(false);
  show_password = signal(false);
  error_message = signal<string | null>(null);

  async on_submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    if (this.is_loading()) return;

    this.error_message.set(null);

    await submit(this.form, async (form) => {
      const value = form().value();

      this.is_loading.set(true);

      try {
        await this.session.login(value.identifier.trim(), value.password);
        await this.router.navigate(['/dashboard']);
      } catch (error) {
        const api_error = (error as { error?: ApiError }).error;

        this.error_message.set(api_error?.message ?? 'No se pudo iniciar sesión.');
      } finally {
        this.is_loading.set(false);
      }
    });
  }
}
