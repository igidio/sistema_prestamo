import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, minLength, required, submit, validate } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import type { ApiError } from '../../../../core/interfaces/session.interface';
import { ToastService } from '../../../../shared/services/toast.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { AuthService } from '../../services/auth.service';

interface ResetForm {
  password: string;
  password_confirmation: string;
}

@Component({
  selector: 'reset-page',
  imports: [RouterLink, UiAlert, UiButton, UiField, UiIcon, UiInput],
  templateUrl: './reset-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ResetPage {
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  token = this.route.snapshot.paramMap.get('token') ?? '';
  model = signal<ResetForm>({ password: '', password_confirmation: '' });
  is_loading = signal(false);
  error_message = signal<string | null>(null);

  form = form(this.model, (path) => {
    required(path.password, { message: 'Ingresa una contraseña.' });
    minLength(path.password, 8, {
      message: 'La contraseña debe tener al menos 8 caracteres.',
    });

    required(path.password_confirmation, {
      message: 'Repite la contraseña.',
    });
    validate(path.password_confirmation, ({ value, valueOf }) =>
      value() === valueOf(path.password)
        ? null
        : {
            kind: 'password_mismatch',
            message: 'Las contraseñas no coinciden.',
          },
    );
  });

  async on_submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    if (this.is_loading() || !this.token) return;

    this.error_message.set(null);

    await submit(this.form, async (form) => {
      this.is_loading.set(true);

      try {
        await this.auth.reset(this.token, form().value().password);
        this.toast.show({
          message: 'Contraseña actualizada.',
          type: 'success',
        });
        await this.router.navigate(['/auth/login']);
      } catch (error) {
        const api_error = (error as { error?: ApiError }).error;

        this.error_message.set(api_error?.message ?? 'No se pudo restablecer la contraseña.');
      } finally {
        this.is_loading.set(false);
      }
    });
  }
}
