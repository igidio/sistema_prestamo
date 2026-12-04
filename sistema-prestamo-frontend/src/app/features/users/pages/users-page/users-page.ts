import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { email, form, required, submit } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import type { user_role } from '../../../../core/interfaces/session.interface';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { ModalService } from '../../../../shared/services/modal.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { UiAlert } from '../../../../shared/ui/ui-alert/ui-alert';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import type { UiBreadcrumbsItem } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs-properties';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiSelect } from '../../../../shared/ui/ui-select/ui-select';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import {
  UiTableFilters,
  type FilterBy,
} from '../../../../shared/ui/ui-table/modules/ui-table-filters';
import { UiTableLimits } from '../../../../shared/ui/ui-table/modules/ui-table-limits';
import { UiTablePagination } from '../../../../shared/ui/ui-table/modules/ui-table-pagination';
import { UiTableSearch } from '../../../../shared/ui/ui-table/modules/ui-table-search';
import {
  create_table_field,
  create_text_field,
  type TableField,
} from '../../../../shared/ui/ui-table/ui-table-helper';
import { InvitationRowActions } from '../../components/invitation-row-actions';
import { InvitationStatusBadge } from '../../components/invitation-status-badge';
import { UserRoleBadge } from '../../components/user-role-badge';
import { UserRowActions } from '../../components/user-row-actions';
import { UserStatusBadge } from '../../components/user-status-badge';
import { UsersService, type invitation_row, type user_row } from '../../services/users.service';

const role_options = [
  { value: '', label: 'Todos' },
  { value: 'admin', label: 'Administrador' },
  { value: 'advisor', label: 'Asesor' },
  { value: 'cashier', label: 'Cajero' },
];

@Component({
  selector: 'users-page',
  imports: [
    UiAlert,
    UiBreadcrumbs,
    UiButton,
    UiCard,
    UiField,
    UiInput,
    UiSelect,
    UiTable,
    UiTableFilters,
    UiTableLimits,
    UiTablePagination,
    UiTableSearch,
  ],
  templateUrl: './users-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class UsersPage {
  private users_service = inject(UsersService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private modal = inject(ModalService);
  private toast = inject(ToastService);
  private destroy_ref = inject(DestroyRef);
  private date_pipe = new DateDdMmYyyyPipe();

  protected readonly crumbs: UiBreadcrumbsItem[] = [
    { label: 'Inicio', route: '/dashboard', icon: 'dashboard' },
    { label: 'Usuarios', route: '' },
  ];
  protected readonly limits = [10, 20, 50];
  protected readonly role_options = role_options.slice(1);

  protected readonly users = signal<user_row[]>([]);
  protected readonly invitations = signal<invitation_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly limit = signal(10);
  protected readonly search = signal('');
  private search_subject = new Subject<string>();
  protected readonly is_loading = signal(false);
  protected readonly invitation_url = signal<string | null>(null);
  protected readonly editing = signal<user_row | null>(null);
  protected readonly removing = signal<user_row | null>(null);

  protected readonly filters_model = signal<{
    role: user_role | '';
  }>({ role: '' });

  protected readonly filter_defs = computed<FilterBy[]>(() => [
    { name: 'role', label: 'Rol', show_value_on_badge: true, options: this.role_options },
  ]);

  protected readonly active_filters = computed<Record<string, unknown>>(() => {
    const value = this.filters_model();

    return value.role ? { role: value.role } : {};
  });

  protected readonly invite_model = signal<{
    email: string;
    role: user_role;
  }>({ email: '', role: 'advisor' });
  protected readonly invite_form = form(this.invite_model, (path) => {
    required(path.email, { message: 'Ingresa el correo.' });
    email(path.email, { message: 'Ingresa un correo válido.' });
  });

  protected readonly edit_model = signal({
    first_name: '',
    last_name: '',
    phone: '',
    username: '',
    email: '',
    address: '',
    role: 'advisor' as user_role,
  });
  protected readonly edit_form = form(this.edit_model, (path) => {
    required(path.first_name, { message: 'Ingresa los nombres.' });
    required(path.last_name, { message: 'Ingresa los apellidos.' });
    required(path.phone, { message: 'Ingresa el teléfono.' });
    required(path.username, { message: 'Ingresa el nombre de usuario.' });
    required(path.email, { message: 'Ingresa el correo.' });
    email(path.email, { message: 'Ingresa un correo válido.' });
  });

  protected readonly invite_modal = viewChild.required('invite_modal', { read: TemplateRef });
  protected readonly edit_modal = viewChild.required('edit_modal', { read: TemplateRef });
  protected readonly confirm_modal = viewChild.required('confirm_modal', { read: TemplateRef });

  protected readonly table_content = computed<PaginationResponse<user_row>>(() => {
    const data = this.users();
    const offset = (this.page() - 1) * this.limit();

    return {
      data,
      count: this.count(),
      limit: this.limit(),
      offset,
      is_last_page: offset + data.length >= this.count(),
    };
  });

  protected readonly invitation_content = computed<PaginationResponse<invitation_row>>(() => {
    const data = this.invitations();

    return {
      data,
      count: data.length,
      limit: data.length || 1,
      offset: 0,
      is_last_page: true,
    };
  });

  protected readonly fields: TableField<user_row>[] = [
    create_text_field<user_row>({
      label: 'Nombre',
      getValue: (row) => `${row.first_name} ${row.last_name}`,
    }),
    create_text_field<user_row>({
      label: 'CI',
      getValue: (row) => `${row.ci}-${row.ci_ext}`,
    }),
    create_text_field<user_row>({
      label: 'Usuario',
      getValue: (row) => row.username,
    }),
    create_text_field<user_row>({
      label: 'Correo',
      getValue: (row) => row.email,
    }),
    create_table_field<user_row, UserRoleBadge>({
      label: 'Rol',
      component: UserRoleBadge,
      getInputs: (row) => ({ role: row.role }),
    }),
    create_table_field<user_row, UserStatusBadge>({
      label: 'Estado',
      component: UserStatusBadge,
      getInputs: (row) => ({ active: !row.deactivated_at }),
    }),
    create_table_field<user_row, UserRowActions>({
      label: 'Acciones',
      component: UserRowActions,
      getInputs: (row) => ({
        user: row,
        on_edit: (user: user_row) => this.open_edit(user),
        on_toggle: (user: user_row) => this.toggle_user(user),
        on_remove: (user: user_row) => this.ask_remove(user),
      }),
    }),
  ];

  protected readonly invitation_fields: TableField<invitation_row>[] = [
    create_text_field<invitation_row>({
      label: 'Correo',
      getValue: (row) => row.email ?? '—',
    }),
    create_table_field<invitation_row, UserRoleBadge>({
      label: 'Rol',
      component: UserRoleBadge,
      getInputs: (row) => ({ role: row.role ?? 'advisor' }),
    }),
    create_text_field<invitation_row>({
      label: 'Vence',
      getValue: (row) => this.date_pipe.transform(row.expires_at),
    }),
    create_table_field<invitation_row, InvitationStatusBadge>({
      label: 'Estado',
      component: InvitationStatusBadge,
      getInputs: (row) => ({ status: row.status }),
    }),
    create_table_field<invitation_row, InvitationRowActions>({
      label: 'Acciones',
      component: InvitationRowActions,
      getInputs: (row) => ({
        invitation: row,
        on_revoke: (invitation: invitation_row) => this.revoke_invitation(invitation),
      }),
    }),
  ];

  constructor() {
    this.search_subject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroy_ref))
      .subscribe((q) => void this.navigate({ q: q || null, page: null }));

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroy_ref)).subscribe((params) => {
      const role = params.get('role') ?? '';
      const valid_role = ['admin', 'advisor', 'cashier'].includes(role) ? (role as user_role) : '';
      const limit = Number(params.get('limit') ?? 10);

      this.filters_model.set({ role: valid_role });
      this.search.set(params.get('q') ?? '');
      this.limit.set(this.limits.includes(limit) ? limit : 10);
      this.page.set(Math.max(1, Number(params.get('page') ?? 1)));
      void this.load();
    });

    void this.load_invitations();
  }

  private async load(): Promise<void> {
    this.is_loading.set(true);

    try {
      const response = await this.users_service.list({
        q: this.search(),
        role: this.filters_model().role,
        page: this.page(),
        limit: this.limit(),
      });

      this.users.set(response.data);
      this.count.set(response.count);
    } finally {
      this.is_loading.set(false);
    }
  }

  private async load_invitations(): Promise<void> {
    this.invitations.set(await this.users_service.list_invitations());
  }

  protected on_search(value: string): void {
    this.search.set(value);
    this.search_subject.next(value);
  }

  protected on_filter_change(active: Record<string, unknown>): void {
    void this.navigate({ role: (active['role'] as string) || null, page: null });
  }

  protected on_limit(limit: number): void {
    void this.navigate({ limit: limit === 10 ? null : limit, page: null });
  }

  protected on_page(page: number): void {
    void this.navigate({ page: page > 1 ? page : null });
  }

  protected readonly reload = (): void => {
    void this.load();
  };

  protected readonly clear_filters = (): void => {
    void this.navigate({ q: null, role: null, page: null });
  };

  private async navigate(params: Record<string, unknown>): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected async open_invite(): Promise<void> {
    this.invite_model.set({ email: '', role: 'advisor' });
    this.invitation_url.set(null);

    await this.modal.open_with_content({
      template: this.invite_modal(),
      size: 'md',
      closable: true,
    });
  }

  protected async submit_invite(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    if (this.is_loading()) return;

    await submit(this.invite_form, async () => {
      this.is_loading.set(true);

      try {
        const response = await this.users_service.invite(this.invite_model());
        this.invitation_url.set(response.invitation_url);
        await this.load_invitations();
      } finally {
        this.is_loading.set(false);
      }
    });
  }

  protected async copy_link(): Promise<void> {
    const url = this.invitation_url();

    if (!url) return;

    await navigator.clipboard.writeText(url);
    this.toast.show({ message: 'Enlace copiado.', type: 'success' });
  }

  protected close_modal(): void {
    this.modal.close();
  }

  protected async open_edit(user: user_row): Promise<void> {
    this.editing.set(user);
    this.edit_model.set({
      first_name: user.first_name,
      last_name: user.last_name,
      phone: user.phone,
      username: user.username,
      email: user.email,
      address: user.address ?? '',
      role: user.role,
    });

    await this.modal.open_with_content({
      template: this.edit_modal(),
      size: 'md',
      closable: true,
    });
  }

  protected async submit_edit(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    const user = this.editing();

    if (!user) return;

    await submit(this.edit_form, async () => {
      this.is_loading.set(true);

      try {
        await this.users_service.update(user.id, this.edit_model());
        this.modal.close();
        await this.load();
        this.toast.show({ message: 'Usuario actualizado.', type: 'success' });
      } finally {
        this.is_loading.set(false);
      }
    });
  }

  protected async toggle_user(user: user_row): Promise<void> {
    try {
      await this.users_service.toggle(user.id);
      await this.load();
      this.toast.show({ message: 'Estado actualizado.', type: 'success' });
    } catch {
      return;
    }
  }

  protected async ask_remove(user: user_row): Promise<void> {
    this.removing.set(user);

    await this.modal.open_with_content({
      template: this.confirm_modal(),
      size: 'sm',
      closable: true,
    });
  }

  protected async confirm_remove(): Promise<void> {
    const user = this.removing();

    if (!user) return;

    try {
      await this.users_service.remove(user.id);
      this.modal.close();
      await this.load();
      this.toast.show({ message: 'Usuario dado de baja.', type: 'success' });
    } catch {
      return;
    }
  }

  protected async revoke_invitation(invitation: invitation_row): Promise<void> {
    try {
      await this.users_service.revoke_invitation(invitation.id);
      await this.load_invitations();
      this.toast.show({ message: 'Invitación anulada.', type: 'success' });
    } catch {
      return;
    }
  }
}
