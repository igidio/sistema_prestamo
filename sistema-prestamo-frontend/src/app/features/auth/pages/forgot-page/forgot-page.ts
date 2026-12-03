import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { email, form, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { AuthService } from '../../services/auth.service';

interface ForgotForm {
  email: string;
}

@Component({
  selector: 'forgot-page',
  imports: [RouterLink, UiAlert, UiButton, UiField, UiIcon, UiInput],
  templateUrl: './forgot-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ForgotPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  model = signal<ForgotForm>({ email: '' });

  form = form(this.model, (path) => {
    required(path.email, { message: 'Ingresa tu correo.' });
    email(path.email, { message: 'Ingresa un correo válido.' });
  });

  is_loading = signal(false);
  sent = signal(false);

  go_login(): void {
    void this.router.navigate(['/auth/login']);
  }

  async on_submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    if (this.is_loading()) return;

    await submit(this.form, async (form) => {
      this.is_loading.set(true);

      try {
        await this.auth.forgot(form().value().email.trim());
        this.sent.set(true);
      } finally {
        this.is_loading.set(false);
      }
    });
  }
}
