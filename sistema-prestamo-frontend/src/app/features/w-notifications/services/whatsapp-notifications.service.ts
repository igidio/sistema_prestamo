import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type notification_event =
  'loan_granted' | 'payment_registered' | 'due_reminder' | 'overdue_notice';

export type notification_status = 'pending' | 'sent' | 'failed' | 'cancelled';

export type notification_mode = 'wa_me' | 'cloud_api' | 'twilio';

export interface notification_row {
  id: number;
  customer_id: number;
  customer_name: string;
  customer_ci: string;
  loan_id: number | null;
  payment_id: number | null;
  event: notification_event;
  mode: notification_mode;
  recipient_phone: string;
  status: notification_status;
  scheduled_for: string | null;
  sent_at: string | null;
  error_message: string | null;
  created_at: string;
}

export interface notification_detail extends notification_row {
  message_body: string;
  link: string;
}

export interface notification_list_query {
  q?: string;
  event?: notification_event | '';
  status?: notification_status | '';
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface notification_list_response {
  data: notification_row[];
  count: number;
  limit: number;
  offset: number;
  is_last_page: boolean;
}

@Injectable({ providedIn: 'root' })
export class WhatsappNotificationsService {
  private http = inject(HttpClient);
  private base_url = '/api/w-notification';

  async list(query: notification_list_query): Promise<notification_list_response> {
    let params = new HttpParams()
      .set('page', String(query.page ?? 1))
      .set('limit', String(query.limit ?? 20));

    if (query.q) params = params.set('q', query.q);
    if (query.event) params = params.set('event', query.event);
    if (query.status) params = params.set('status', query.status);
    if (query.from) params = params.set('from', query.from);
    if (query.to) params = params.set('to', query.to);

    return await firstValueFrom(
      this.http.get<notification_list_response>(this.base_url, { params }),
    );
  }

  async get(id: number): Promise<notification_detail> {
    return await firstValueFrom(this.http.get<notification_detail>(`${this.base_url}/${id}`));
  }

  async cancel(id: number): Promise<notification_detail> {
    return await firstValueFrom(
      this.http.post<notification_detail>(`${this.base_url}/${id}/cancel`, {}),
    );
  }

  async resend(id: number): Promise<notification_detail> {
    return await firstValueFrom(
      this.http.post<notification_detail>(`${this.base_url}/${id}/resend`, {}),
    );
  }

  async open(id: number): Promise<notification_detail> {
    return await firstValueFrom(
      this.http.post<notification_detail>(`${this.base_url}/${id}/open`, {}),
    );
  }
}
