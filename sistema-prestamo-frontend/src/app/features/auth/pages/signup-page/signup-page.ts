import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { form, minLength, required, submit, validate } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import type {
  ApiError,
  InvitationInfo,
  user_role,
} from '../../../../core/interfaces/session.interface';
import { SessionService } from '../../../../core/services/session.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiIcon } from '../../../../shared/ui/ui-icon/ui-icon';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiSelect } from '../../../../shared/ui/ui-select/ui-select';
import { AuthService } from '../../services/auth.service';

const role_labels: Record<user_role, string> = {
  admin: 'Administrador',
  advisor: 'Asesor',
  cashier: 'Cajero',
};

const ci_ext_options = [
  { value: 'LP', label: 'La Paz' },
  { value: 'SC', label: 'Santa Cruz' },
  { value: 'CB', label: 'Cochabamba' },
  { value: 'CH', label: 'Chuquisaca' },
  { value: 'OR', label: 'Oruro' },
  { value: 'PT', label: 'Potosí' },
  { value: 'TJ', label: 'Tarija' },
  { value: 'BE', label: 'Beni' },
  { value: 'PD', label: 'Pando' },
  { value: 'EX', label: 'Extranjero' },
];

@Component({
  selector: 'signup-page',
  imports: [RouterLink, UiAlert, UiButton, UiCard, UiField, UiIcon, UiInput, UiSelect],
  templateUrl: './signup-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class SignupPage {
  private auth = inject(AuthService);
  private session = inject(SessionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  protected readonly token = this.route.snapshot.paramMap.get('token') ?? '';
  protected readonly invitation = signal<InvitationInfo | null>(null);
  protected readonly invalid = signal(false);
  protected readonly is_loading = signal(false);
  protected readonly error_message = signal<string | null>(null);
  protected readonly ci_ext_options = ci_ext_options;

  protected readonly role_label = computed(() => {
    const invitation = this.invitation();

    return invitation ? role_labels[invitation.role] : '';
  });

  protected readonly model = signal({
    first_name: '',
    last_name: '',
    ci: '',
    ci_ext: 'LP',
    phone: '',
    address: '',
    password: '',
    password_confirmation: '',
  });

  protected readonly form = form(this.model, (path) => {
    required(path.first_name, { message: 'Ingresa los nombres.' });
    required(path.last_name, { message: 'Ingresa los apellidos.' });
    required(path.ci, { message: 'Ingresa el carnet.' });
    required(path.phone, { message: 'Ingresa el teléfono.' });
    required(path.password, { message: 'Define una contraseña.' });
    minLength(path.password, 8, {
      message: 'La contraseña debe tener al menos 8 caracteres.',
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

  async ngOnInit(): Promise<void> {
    if (!this.token) {
      this.invalid.set(true);
      return;
    }

    try {
      this.invitation.set(await this.auth.validate_invitation(this.token));
    } catch {
      this.invalid.set(true);
    }
  }

  protected async on_submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    if (this.is_loading() || !this.invitation()) return;

    this.error_message.set(null);

    await submit(this.form, async () => {
      this.is_loading.set(true);

      try {
        const value = this.model();
        const response = await this.auth.signup({
          token: this.token,
          first_name: value.first_name,
          last_name: value.last_name,
          ci: value.ci,
          ci_ext: value.ci_ext,
          phone: value.phone,
          address: value.address || undefined,
          password: value.password,
        });

        this.session.accept_session(response);
        await this.router.navigate(['/dashboard']);
      } catch (error) {
        const api_error = (error as { error?: ApiError }).error;

        this.error_message.set(api_error?.message ?? 'No se pudo completar el registro.');
      } finally {
        this.is_loading.set(false);
      }
    });
  }
}
