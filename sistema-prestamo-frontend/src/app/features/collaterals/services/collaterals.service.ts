import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type custody_status = 'in_custody' | 'returned' | 'in_auction' | 'auctioned';

export interface collateral_photo {
  id: number;
  path: string;
  caption: string | null;
  sort_order: number;
}

export interface collateral_row {
  id: number;
  loan_id: number;
  customer_name: string;
  customer_ci: string;
  guarantee_type_id: number;
  guarantee_type_name: string;
  description: string;
  brand: string | null;
  model: string | null;
  appraised_value: number;
  location: string;
  custody_status: custody_status;
  received_at: string;
  returned_at: string | null;
  auction_at: string | null;
  condition_notes: string | null;
  loan_status: 'active' | 'paid' | 'guarantee_executed';
  balance: number;
  days_overdue: number;
  auction_after_days: number;
  serial_kind: string | null;
  serial_value: string | null;
  serial_detail: string | null;
  photos: collateral_photo[];
}

export interface collateral_list_query {
  q?: string;
  custody_status?: custody_status | '';
  guarantee_type_id?: number;
  loan_id?: number;
  page?: number;
  limit?: number;
}

export interface collateral_list_response {
  data: collateral_row[];
  count: number;
  limit: number;
  offset: number;
  is_last_page: boolean;
}

export interface collateral_update_payload {
  description?: string;
  brand?: string;
  model?: string;
  appraised_value?: number;
  location?: string;
  condition_notes?: string;
}

export type collateral_auction_action = 'start' | 'auctioned';

@Injectable({ providedIn: 'root' })
export class CollateralsService {
  private http = inject(HttpClient);
  private base_url = '/api/collateral';

  async list(query: collateral_list_query): Promise<collateral_list_response> {
    let params = new HttpParams()
      .set('page', String(query.page ?? 1))
      .set('limit', String(query.limit ?? 20));

    if (query.q) params = params.set('q', query.q);
    if (query.custody_status) {
      params = params.set('custody_status', query.custody_status);
    }
    if (query.guarantee_type_id) {
      params = params.set('guarantee_type_id', String(query.guarantee_type_id));
    }
    if (query.loan_id) params = params.set('loan_id', String(query.loan_id));

    return await firstValueFrom(this.http.get<collateral_list_response>(this.base_url, { params }));
  }

  async get(id: number): Promise<collateral_row> {
    return await firstValueFrom(this.http.get<collateral_row>(`${this.base_url}/${id}`));
  }

  async update(id: number, data: collateral_update_payload): Promise<collateral_row> {
    return await firstValueFrom(this.http.patch<collateral_row>(`${this.base_url}/${id}`, data));
  }

  async add_photo(id: number, photo: File, caption?: string): Promise<collateral_row> {
    const body = new FormData();
    body.append('photo', photo);
    if (caption) body.append('caption', caption);

    return await firstValueFrom(
      this.http.post<collateral_row>(`${this.base_url}/${id}/photo`, body),
    );
  }

  async remove_photo(id: number, photo_id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`${this.base_url}/${id}/photo/${photo_id}`));
  }

  async return_collateral(id: number): Promise<collateral_row> {
    return await firstValueFrom(
      this.http.patch<collateral_row>(`${this.base_url}/${id}/return`, {}),
    );
  }

  async auction(id: number, action: collateral_auction_action): Promise<collateral_row> {
    return await firstValueFrom(
      this.http.patch<collateral_row>(`${this.base_url}/${id}/auction`, {
        action,
      }),
    );
  }

  photo_url(path: string): string {
    return `/uploads/${path}`;
  }
}
