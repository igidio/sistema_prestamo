import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export type loan_status = 'active' | 'paid' | 'guarantee_executed';
export type payment_modality = 'installments' | 'single_payment';

export interface loan_row {
  id: number;
  customer_id: number;
  customer_name: string;
  customer_ci: string;
  amount: number;
  status: loan_status;
  start_date: string;
  due_date: string;
  term_months: number;
  payment_modality: payment_modality;
  monthly_rate: number;
  late_daily_rate: number;
  notes: string | null;
  created_at: string;
  balance: number;
  late_fee_due: number;
  days_overdue: number;
  is_overdue: boolean;
  deactivated_at: string | null;
  guarantee_type_id: number;
  guarantee_type_name: string;
}

export interface loan_installment {
  id: number;
  loan_id: number;
  number: number;
  due_date: string;
  capital_due: number;
  interest_due: number;
  capital_paid: number;
  interest_paid: number;
  capital_outstanding: number;
  interest_outstanding: number;
  days_overdue: number;
  late_fee: number;
  status: string;
}

export interface loan_collateral {
  id: number;
  description: string;
  brand: string | null;
  model: string | null;
  appraised_value: number;
  location: string;
  custody_status: string;
  received_at: string;
  returned_at: string | null;
  condition_notes: string | null;
  serial_kind: string | null;
  serial_value: string | null;
  serial_detail: string | null;
  photos: { id: number; path: string; caption: string | null }[];
}

export interface loan_payment {
  id: number;
  loan_id: number;
  amount: number;
  method: string;
  kind: string;
  paid_at: string;
  notes: string | null;
  deactivated_at: string | null;
}

export interface loan_history {
  id: number;
  from_status: loan_status | null;
  to_status: loan_status;
  reason: string | null;
  created_at: string;
  changed_by: string | null;
}

export interface loan_detail extends loan_row {
  installments: loan_installment[];
  collaterals: loan_collateral[];
  payments: loan_payment[];
  history: loan_history[];
}

export interface loan_list_response {
  data: loan_row[];
  count: number;
  limit: number;
  offset: number;
  is_last_page: boolean;
}

export interface loan_list_query {
  q?: string;
  status?: loan_status | 'overdue' | '';
  customer_id?: number;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface loan_collateral_payload {
  description: string;
  appraised_value: number;
  location: string;
  received_at: string;
  brand?: string;
  model?: string;
  condition_notes?: string;
  serial?: { kind: string; value: string; detail?: string };
  photos?: { path: string; caption?: string }[];
}

export interface loan_payload {
  customer_id: number;
  guarantee_type_id: number;
  amount: number;
  term_months: number;
  payment_modality: payment_modality;
  start_date: string;
  notes?: string;
  collaterals: loan_collateral_payload[];
}

export interface renew_payload {
  guarantee_type_id: number;
  amount: number;
  term_months: number;
  payment_modality: payment_modality;
  start_date: string;
  notes?: string;
}

export interface loan_contract extends loan_detail {
  code: string;
}

@Injectable({ providedIn: 'root' })
export class LoansService {
  private http = inject(HttpClient);
  private base_url = `${environment.api_url}/api/loan`;

  async list(query: loan_list_query): Promise<loan_list_response> {
    let params = new HttpParams()
      .set('page', String(query.page ?? 1))
      .set('limit', String(query.limit ?? 10));

    if (query.q) params = params.set('q', query.q);
    if (query.status) params = params.set('status', query.status);
    if (query.customer_id) {
      params = params.set('customer_id', String(query.customer_id));
    }
    if (query.from) params = params.set('from', query.from);
    if (query.to) params = params.set('to', query.to);

    return await firstValueFrom(this.http.get<loan_list_response>(this.base_url, { params }));
  }

  async get(id: number): Promise<loan_detail> {
    return await firstValueFrom(this.http.get<loan_detail>(`${this.base_url}/${id}`));
  }

  async contract(id: number): Promise<loan_contract> {
    return await firstValueFrom(this.http.get<loan_contract>(`${this.base_url}/${id}/contract`));
  }

  async create(data: loan_payload): Promise<loan_detail> {
    return await firstValueFrom(this.http.post<loan_detail>(this.base_url, data));
  }

  async renew(id: number, data: renew_payload): Promise<loan_detail> {
    return await firstValueFrom(this.http.post<loan_detail>(`${this.base_url}/${id}/renew`, data));
  }

  async update(id: number, data: { notes?: string; due_date?: string }): Promise<loan_detail> {
    return await firstValueFrom(this.http.patch<loan_detail>(`${this.base_url}/${id}`, data));
  }

  async deactivate(id: number, reason: string): Promise<loan_detail> {
    return await firstValueFrom(
      this.http.patch<loan_detail>(`${this.base_url}/${id}/deactivate`, {
        reason,
      }),
    );
  }

  async remove(id: number, reason: string): Promise<void> {
    await firstValueFrom(
      this.http.request('delete', `${this.base_url}/${id}`, {
        body: { reason },
      }),
    );
  }
}
