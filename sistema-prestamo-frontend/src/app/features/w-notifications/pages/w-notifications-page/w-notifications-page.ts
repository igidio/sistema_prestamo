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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { DateRange } from '../../../../shared/components/date-range/date-range';
import { DateDdMmYyyyPipe } from '../../../../shared/pipes/date-dd-mm-yyyy.pipe';
import { DrawerService } from '../../../../shared/services/drawer.service';
import { UiBreadcrumbs } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs';
import type { UiBreadcrumbsItem } from '../../../../shared/ui/ui-breadcrumbs/ui-breadcrumbs-properties';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';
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
  { value: 'loan_granted', label: 'Préstamo otorgado' },
  { value: 'payment_registered', label: 'Pago registrado' },
  { value: 'due_reminder', label: 'Recordatorio' },
  { value: 'overdue_notice', label: 'Aviso de atraso' },
];

const status_options = [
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
    DateRange,
    UiBreadcrumbs,
    UiCard,
    UiTable,
    UiTableFilters,
    UiTableLimits,
    UiTablePagination,
    UiTableSearch,
    NotificationDetail,
  ],
  templateUrl: './w-notifications-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class WNotificationsPage {
  private service = inject(WhatsappNotificationsService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private drawer = inject(DrawerService);
  private destroy_ref = inject(DestroyRef);
  private date_pipe = new DateDdMmYyyyPipe();
  private search_subject = new Subject<string>();

  protected readonly crumbs: UiBreadcrumbsItem[] = [
    { label: 'Inicio', route: '/dashboard', icon: 'dashboard' },
    { label: 'Notificaciones WhatsApp', route: '' },
  ];
  protected readonly limits = [10, 20, 50];
  protected readonly rows = signal<notification_row[]>([]);
  protected readonly count = signal(0);
  protected readonly page = signal(1);
  protected readonly limit = signal(10);
  protected readonly search = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly is_loading = signal(false);
  protected readonly selected_id = signal(0);

  protected readonly filters_model = signal<{
    event: notification_event | '';
    status: notification_status | '';
  }>({ event: '', status: '' });

  protected readonly filter_defs: FilterBy[] = [
    { name: 'event', label: 'Evento', show_value_on_badge: true, options: event_options },
    { name: 'status', label: 'Estado', show_value_on_badge: true, options: status_options },
  ];

  protected readonly active_filters = computed<Record<string, unknown>>(() => {
    const value = this.filters_model();

    return {
      ...(value.event ? { event: value.event } : {}),
      ...(value.status ? { status: value.status } : {}),
    };
  });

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
    limit: this.limit(),
    offset: (this.page() - 1) * this.limit(),
    is_last_page: this.page() * this.limit() >= this.count(),
  }));

  protected readonly detail_drawer = viewChild.required('detail_drawer', {
    read: TemplateRef,
  });

  constructor() {
    this.search_subject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroy_ref))
      .subscribe((q) => void this.navigate({ q: q || null, page: null }));

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroy_ref)).subscribe((params) => {
      const event = params.get('event') ?? '';
      const status = params.get('status') ?? '';
      const limit = Number(params.get('limit') ?? 10);

      this.filters_model.set({
        event: event_options.some((option) => option.value === event)
          ? (event as notification_event)
          : '',
        status: status_options.some((option) => option.value === status)
          ? (status as notification_status)
          : '',
      });
      this.search.set(params.get('q') ?? '');
      this.from.set(params.get('from') ?? '');
      this.to.set(params.get('to') ?? '');
      this.limit.set(this.limits.includes(limit) ? limit : 10);
      this.page.set(Math.max(1, Number(params.get('page') ?? 1)));
      void this.load();
    });
  }

  protected on_search(value: string): void {
    this.search.set(value);
    this.search_subject.next(value);
  }

  protected on_filter_change(active: Record<string, unknown>): void {
    void this.navigate({
      event: (active['event'] as string) || null,
      status: (active['status'] as string) || null,
      page: null,
    });
  }

  protected on_limit(limit: number): void {
    void this.navigate({ limit: limit === 10 ? null : limit, page: null });
  }

  protected on_from(value: string | number | null): void {
    this.from.set(String(value ?? ''));
    void this.navigate({ from: value || null, page: null });
  }

  protected on_to(value: string | number | null): void {
    this.to.set(String(value ?? ''));
    void this.navigate({ to: value || null, page: null });
  }

  protected on_page(page: number): void {
    void this.navigate({ page: page > 1 ? page : null });
  }

  protected readonly reload = (): void => {
    void this.load();
  };

  protected readonly clear_filters = (): void => {
    void this.navigate({ q: null, event: null, status: null, from: null, to: null, page: null });
  };

  protected open_detail(row: notification_row): void {
    this.selected_id.set(row.id);
    this.drawer.open_with_content({
      template: this.detail_drawer(),
      side: 'end',
    });
  }

  private async load(): Promise<void> {
    const value = this.filters_model();

    this.is_loading.set(true);

    try {
      const response: notification_list_response = await this.service.list({
        q: this.search() || undefined,
        event: value.event || undefined,
        status: value.status || undefined,
        from: this.from() || undefined,
        to: this.to() || undefined,
        page: this.page(),
        limit: this.limit(),
      });

      this.rows.set(response.data);
      this.count.set(response.count);
    } finally {
      this.is_loading.set(false);
    }
  }

  private async navigate(params: Record<string, unknown>): Promise<void> {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
