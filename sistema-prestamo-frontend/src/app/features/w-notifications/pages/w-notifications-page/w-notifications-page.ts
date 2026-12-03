import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { DrawerService } from '../../../../shared/services/drawer.service';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
import { UiField } from '../../../../shared/ui/ui-field/ui-field';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiPagination } from '../../../../shared/ui/ui-pagination/ui-pagination';
import { UiSelect } from '../../../../shared/ui/ui-select/ui-select';
import { UiTable, type PaginationResponse } from '../../../../shared/ui/ui-table/ui-table';
import {
  create_table_field,
  create_text_field,
  type TableField,
} from '../../../../shared/ui/ui-table/ui-table-helper';
import { NotificationDetail } from '../../components/notification-detail/notification-detail';
import { NotificationRowActions } from '../../components/notification-row-actions';
import { NotificationStatusBadge } from '../../components/notification-status-badge';
import {
  WhatsappNotificationsService,
  type notification_event,
  type notification_list_response,
  type notification_mode,
  type notification_row,
  type notification_status,
} from '../../services/whatsapp-notifications.service';

const event_options = [
  { value: '', label: 'Todos' },
  { value: 'loan_granted', label: 'Préstamo otorgado' },
  { value: 'payment_registered', label: 'Pago registrado' },
  { value: 'due_reminder', label: 'Recordatorio' },
  { value: 'overdue_notice', label: 'Aviso de atraso' },
];

const status_options = [
  { value: '', label: 'Todos' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'sent', label: 'Enviadas' },
  { value: 'failed', label: 'Fallidas' },
  { value: 'cancelled', label: 'Canceladas' },
];

const event_labels: Record<notification_event, string> = {
  loan_granted: 'Préstamo otorgado',
  payment_registered: 'Pago registrado',
  due_reminder: 'Recordatorio',
  overdue_notice: 'Aviso de atraso',
};

const mode_labels: Record<notification_mode, string> = {
  wa_me: 'wa.me',
  cloud_api: 'Cloud API',
  twilio: 'Twilio',
};

@Component({
  selector: 'w-notifications-page',
  imports: [
    DateDdMmYyyyPipe,
    UiButton,
    UiCard,
    UiField,
    UiInput,
    UiPagination,
    UiSelect,
    UiTable,
    NotificationDetail,
    NotificationRowActions,
    NotificationStatusBadge,
  ],
  templateUrl: './w-notifications-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class WNotificationsPage implements OnInit {
  private service = inject(WhatsappNotificationsService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private drawer = inject(DrawerService);
  private date_pipe = new DateDdMmYyyyPipe();

  protected readonly limit = 10;
  protected readonly event_options = event_options;
  protected readonly status_options = status_options;
  protected readonly rows = signal<notification_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly is_loading = signal(false);
  protected readonly selected_id = signal(0);

  protected readonly filters_model = signal<{
    q: string;
    event: notification_event | '';
    status: notification_status | '';
    from: string;
    to: string;
  }>({ q: '', event: '', status: '', from: '', to: '' });
  protected readonly filters_form = form(this.filters_model, () => undefined);

  protected readonly fields: TableField<notification_row>[] = [
    create_text_field<notification_row>({
      label: 'Evento',
      getValue: (row) => event_labels[row.event],
    }),
    create_text_field<notification_row>({
      label: 'Cliente',
      getValue: (row) => `${row.customer_name} · ${row.customer_ci}`,
    }),
    create_text_field<notification_row>({
      label: 'Destino',
      getValue: (row) => row.recipient_phone,
    }),
    create_text_field<notification_row>({
      label: 'Canal',
      getValue: (row) => mode_labels[row.mode],
    }),
    create_table_field<notification_row, NotificationStatusBadge>({
      label: 'Estado',
      component: NotificationStatusBadge,
      getInputs: (row) => ({ status: row.status }),
    }),
    create_text_field<notification_row>({
      label: 'Creada',
      getValue: (row) => this.date_pipe.transform(row.created_at),
    }),
    create_table_field<notification_row, NotificationRowActions>({
      label: 'Acciones',
      component: NotificationRowActions,
      getInputs: (row) => ({
        notification: row,
        on_view: (item: notification_row) => this.open_detail(item),
      }),
    }),
  ];

  protected readonly content = computed<PaginationResponse<notification_row>>(() => ({
    data: this.rows(),
    count: this.count(),
    limit: this.limit,
    offset: (this.page() - 1) * this.limit,
    is_last_page: this.page() * this.limit >= this.count(),
  }));

  protected readonly detail_drawer = viewChild.required('detail_drawer', {
    read: TemplateRef,
  });

  async ngOnInit(): Promise<void> {
    const params = this.route.snapshot.queryParamMap;
    const event = params.get('event') ?? '';
    const status = params.get('status') ?? '';
    const page = Number(params.get('page') ?? 1);

    this.filters_model.set({
      q: params.get('q') ?? '',
      event: event_options.some((option) => option.value === event)
        ? (event as notification_event | '')
        : '',
      status: status_options.some((option) => option.value === status)
        ? (status as notification_status | '')
        : '',
      from: params.get('from') ?? '',
      to: params.get('to') ?? '',
    });
    this.page.set(page > 0 ? page : 1);

    await this.load();
  }

  protected apply_filters = async (event?: SubmitEvent): Promise<void> => {
    event?.preventDefault();
    this.page.set(1);
    await this.load();
    await this.sync_url();
  };

  protected async select_page(page: number): Promise<void> {
    this.page.set(page);
    await this.load();
    await this.sync_url();
  }

  protected async clear_filters(): Promise<void> {
    this.filters_model.set({ q: '', event: '', status: '', from: '', to: '' });
    this.page.set(1);
    await this.load();
    await this.sync_url();
  }

  protected open_detail(row: notification_row): void {
    this.selected_id.set(row.id);
    this.drawer.open_with_content({
      template: this.detail_drawer(),
      side: 'end',
    });
  }

  protected async reload(): Promise<void> {
    await this.load();
  }

  private async load(): Promise<void> {
    const value = this.filters_model();

    this.is_loading.set(true);

    try {
      const response: notification_list_response = await this.service.list({
        q: value.q || undefined,
        event: value.event || undefined,
        status: value.status || undefined,
        from: value.from || undefined,
        to: value.to || undefined,
        page: this.page(),
        limit: this.limit,
      });

      this.rows.set(response.data);
      this.count.set(response.count);
    } finally {
      this.is_loading.set(false);
    }
  }

  private async sync_url(): Promise<void> {
    const value = this.filters_model();

    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: value.q || null,
        event: value.event || null,
        status: value.status || null,
        from: value.from || null,
        to: value.to || null,
        page: this.page() > 1 ? this.page() : null,
      },
      replaceUrl: true,
    });
  }
}
