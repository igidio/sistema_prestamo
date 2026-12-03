import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type report_view = 'overdue-portfolio' | 'collections-by-range' | 'collateral-custody';

export type report_status = '' | 'in_custody' | 'in_auction';

export interface report_query {
  from?: string;
  to?: string;
  status?: report_status;
}

export interface overdue_report_row {
  loan_id: number;
  customer_name: string;
  customer_ci: string;
  due_date: string;
  days_overdue: number;
  balance: number;
  late_fee_due: number;
}

export interface collection_report_row {
  id: number;
  code: string;
  loan_id: number;
  customer_name: string;
  customer_ci: string;
  amount: number;
  method: string;
  kind: string;
  paid_at: string;
}

export interface custody_report_row {
  id: number;
  loan_id: number;
  description: string;
  customer_name: string;
  customer_ci: string;
  guarantee_type_name: string;
  appraised_value: number;
  location: string;
  custody_status: string;
  received_at: string;
}

export type report_row = overdue_report_row | collection_report_row | custody_report_row;

interface report_response<T> {
  data: T[];
}

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private http = inject(HttpClient);
  private base_url = '/api/report';

  async overdue(query: report_query): Promise<overdue_report_row[]> {
    return (await this.get<overdue_report_row>('overdue-portfolio', query)).data;
  }

  async collections(query: report_query): Promise<collection_report_row[]> {
    return (await this.get<collection_report_row>('collections', query)).data;
  }

  async custody(query: report_query): Promise<custody_report_row[]> {
    return (await this.get<custody_report_row>('collateral-custody', query)).data;
  }

  async download(
    view: report_view,
    query: report_query,
  ): Promise<{ blob: Blob; filename: string }> {
    const params = this.params({ ...query, format: 'csv' });
    const response = await firstValueFrom(
      this.http.get(`${this.base_url}/${view}`, {
        params,
        observe: 'response',
        responseType: 'blob',
      }),
    );

    return {
      blob: response.body ?? new Blob(),
      filename: this.filename(response),
    };
  }

  private async get<T>(path: string, query: report_query): Promise<report_response<T>> {
    return await firstValueFrom(
      this.http.get<report_response<T>>(`${this.base_url}/${path}`, {
        params: this.params(query),
      }),
    );
  }

  private params(query: report_query & { format?: string }): HttpParams {
    let params = new HttpParams();

    if (query.from) params = params.set('from', query.from);
    if (query.to) params = params.set('to', query.to);
    if (query.status) params = params.set('status', query.status);
    if (query.format) params = params.set('format', query.format);

    return params;
  }

  private filename(response: HttpResponse<Blob>): string {
    const disposition = response.headers.get('content-disposition') ?? '';
    const match = disposition.match(/filename="([^"]+)"/);

    return match?.[1] ?? 'reporte.csv';
  }
}
