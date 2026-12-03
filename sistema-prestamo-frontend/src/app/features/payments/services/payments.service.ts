import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export type payment_method = 'cash' | 'qr' | 'transfer';
export type payment_kind = 'payment' | 'renewal' | 'full_settlement' | 'waiver';

export interface payment_row {
  id: number;
  loan_id: number;
  customer_name: string;
  customer_ci: string;
  amount: number;
  method: payment_method;
  kind: payment_kind;
  paid_at: string;
  notes: string | null;
}

export interface payment_allocation {
  id: number;
  installment_id: number | null;
  installment_number: number | null;
  capital: number;
  interest: number;
  late_fee: number;
}

export interface payment_detail extends payment_row {
  code: string;
  allocations: payment_allocation[];
}

export interface payment_list_response {
  data: payment_row[];
  count: number;
  limit: number;
  offset: number;
  is_last_page: boolean;
}

export interface payment_list_query {
  q?: string;
  method?: payment_method | '';
  kind?: payment_kind | '';
  loan_id?: number;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface payment_create_payload {
  loan_id: number;
  amount: number;
  method: payment_method;
  kind: 'payment' | 'full_settlement';
  paid_at?: string;
  notes?: string;
}

export interface waiver_payload {
  loan_id: number;
  amount: number;
  notes: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private http = inject(HttpClient);
  private base_url = `${environment.api_url}/api/payment`;

  async list(query: payment_list_query): Promise<payment_list_response> {
    let params = new HttpParams()
      .set('page', String(query.page ?? 1))
      .set('limit', String(query.limit ?? 10));

    if (query.q) params = params.set('q', query.q);
    if (query.method) params = params.set('method', query.method);
    if (query.kind) params = params.set('kind', query.kind);
    if (query.loan_id) params = params.set('loan_id', String(query.loan_id));
    if (query.from) params = params.set('from', query.from);
    if (query.to) params = params.set('to', query.to);

    return await firstValueFrom(this.http.get<payment_list_response>(this.base_url, { params }));
  }

  async get(id: number): Promise<payment_detail> {
    return await firstValueFrom(this.http.get<payment_detail>(`${this.base_url}/${id}`));
  }

  async create(data: payment_create_payload): Promise<payment_detail> {
    return await firstValueFrom(this.http.post<payment_detail>(this.base_url, data));
  }

  async waiver(data: waiver_payload): Promise<payment_detail> {
    return await firstValueFrom(this.http.post<payment_detail>(`${this.base_url}/waiver`, data));
  }

  async cancel(id: number, reason: string): Promise<void> {
    await firstValueFrom(
      this.http.request('delete', `${this.base_url}/${id}`, {
        body: { reason },
      }),
    );
  }
}
