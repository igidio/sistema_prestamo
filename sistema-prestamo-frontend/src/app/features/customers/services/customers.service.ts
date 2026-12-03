import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export type credit_rating = 'no_history' | 'on_time' | 'with_delay' | 'delinquent';

export interface customer_reference {
  id: number;
  customer_id: number;
  profile_id: number;
  relationship: string | null;
  notes: string | null;
  deactivated_at: string | null;
  ci: string;
  ci_ext: string;
  first_name: string;
  last_name: string;
  phone: string;
}

export interface customer_row {
  id: number;
  profile_id: number;
  notes: string | null;
  deactivated_at: string | null;
  created_at: string;
  ci: string;
  ci_ext: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string | null;
  address: string | null;
  loan_count: number;
  overdue_loan_count: number;
  max_days_overdue: number;
  has_overdue_loan: boolean;
  credit_rating: credit_rating;
  references?: customer_reference[];
}

export interface customer_list_response {
  data: customer_row[];
  count: number;
  limit: number;
  offset: number;
  is_last_page: boolean;
}

export interface customer_list_query {
  q?: string;
  rating?: credit_rating | '';
  active?: 'true' | 'false' | '';
  page?: number;
  limit?: number;
}

export interface customer_payload {
  ci: string;
  ci_ext: string;
  first_name: string;
  last_name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
}

export interface reference_payload {
  profile_id?: number;
  ci?: string;
  ci_ext?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  email?: string;
  address?: string;
  relationship?: string;
  notes?: string;
}

export interface customer_loan {
  id: number;
  status: string;
  amount: number;
  total_to_pay: number;
  balance: number;
  days_overdue: number;
  is_overdue: boolean;
  start_date: string;
  due_date: string;
}

export interface customer_payment {
  id: number;
  loan_id: number;
  amount: number;
  method: string;
  kind: string;
  paid_at: string;
}

export interface customer_collateral {
  id: number;
  loan_id: number;
  description: string;
  custody_status: string;
  appraised_value: number;
  received_at: string;
  returned_at: string | null;
}

export interface customer_history {
  loans: customer_loan[];
  payments: customer_payment[];
  collaterals: customer_collateral[];
}

@Injectable({ providedIn: 'root' })
export class CustomersService {
  private http = inject(HttpClient);
  private base_url = `${environment.api_url}/api/customer`;

  async list(query: customer_list_query): Promise<customer_list_response> {
    let params = new HttpParams()
      .set('page', String(query.page ?? 1))
      .set('limit', String(query.limit ?? 10));

    if (query.q) params = params.set('q', query.q);
    if (query.rating) params = params.set('rating', query.rating);
    if (query.active) params = params.set('active', query.active);

    return await firstValueFrom(this.http.get<customer_list_response>(this.base_url, { params }));
  }

  async get(id: number): Promise<customer_row> {
    return await firstValueFrom(this.http.get<customer_row>(`${this.base_url}/${id}`));
  }

  async history(id: number): Promise<customer_history> {
    return await firstValueFrom(this.http.get<customer_history>(`${this.base_url}/${id}/history`));
  }

  async create(data: customer_payload): Promise<customer_row> {
    return await firstValueFrom(this.http.post<customer_row>(this.base_url, data));
  }

  async update(id: number, data: Partial<customer_payload>): Promise<customer_row> {
    return await firstValueFrom(this.http.patch<customer_row>(`${this.base_url}/${id}`, data));
  }

  async toggle(id: number): Promise<customer_row> {
    return await firstValueFrom(
      this.http.patch<customer_row>(`${this.base_url}/${id}/deactivate`, {}),
    );
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`${this.base_url}/${id}`));
  }

  async add_reference(id: number, data: reference_payload): Promise<customer_row> {
    return await firstValueFrom(
      this.http.post<customer_row>(`${this.base_url}/${id}/reference`, data),
    );
  }

  async update_reference(
    id: number,
    ref_id: number,
    data: { relationship?: string; notes?: string; active?: boolean },
  ): Promise<customer_row> {
    return await firstValueFrom(
      this.http.patch<customer_row>(`${this.base_url}/${id}/reference/${ref_id}`, data),
    );
  }
}
