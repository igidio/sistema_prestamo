import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface guarantee_type_rate {
  id: number;
  guarantee_type_id: number;
  min_months: number;
  max_months: number;
  monthly_rate: number;
  deactivated_at: string | null;
  status: 'active' | 'inactive';
}

export interface guarantee_type {
  id: number;
  slug: string;
  name: string;
  max_amount: number;
  max_loan_percentage: number;
  suggested_monthly_rate: number;
  late_daily_rate: number;
  late_fee_cap_percent: number;
  auction_after_days: number;
  description: string | null;
  deactivated_at: string | null;
  status: 'active' | 'inactive';
  rates: guarantee_type_rate[];
}

export interface guarantee_type_payload {
  name: string;
  max_amount: number;
  max_loan_percentage: number;
  suggested_monthly_rate: number;
  late_daily_rate: number;
  late_fee_cap_percent: number;
  auction_after_days: number;
  description?: string;
}

export interface rate_payload {
  min_months: number;
  max_months: number;
  monthly_rate: number;
}

@Injectable({ providedIn: 'root' })
export class GuaranteeTypesService {
  private http = inject(HttpClient);
  private base_url = `${environment.api_url}/api/guarantee-type`;

  async list(active?: 'true' | 'false'): Promise<guarantee_type[]> {
    let params = new HttpParams();

    if (active) params = params.set('active', active);

    return await firstValueFrom(this.http.get<guarantee_type[]>(this.base_url, { params }));
  }

  async create(data: guarantee_type_payload): Promise<guarantee_type> {
    return await firstValueFrom(this.http.post<guarantee_type>(this.base_url, data));
  }

  async update(id: number, data: Partial<guarantee_type_payload>): Promise<guarantee_type> {
    return await firstValueFrom(this.http.patch<guarantee_type>(`${this.base_url}/${id}`, data));
  }

  async toggle(id: number): Promise<guarantee_type> {
    return await firstValueFrom(
      this.http.patch<guarantee_type>(`${this.base_url}/${id}/deactivate`, {}),
    );
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`${this.base_url}/${id}`));
  }

  async add_rate(type_id: number, data: rate_payload): Promise<guarantee_type> {
    return await firstValueFrom(
      this.http.post<guarantee_type>(`${this.base_url}/${type_id}/rate`, data),
    );
  }

  async update_rate(
    type_id: number,
    rate_id: number,
    data: Partial<rate_payload>,
  ): Promise<guarantee_type> {
    return await firstValueFrom(
      this.http.patch<guarantee_type>(`${this.base_url}/${type_id}/rate/${rate_id}`, data),
    );
  }

  async remove_rate(type_id: number, rate_id: number): Promise<guarantee_type> {
    return await firstValueFrom(
      this.http.delete<guarantee_type>(`${this.base_url}/${type_id}/rate/${rate_id}`),
    );
  }
}
