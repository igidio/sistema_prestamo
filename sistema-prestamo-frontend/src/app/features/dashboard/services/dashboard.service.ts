import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface dashboard_recent_loan {
  loan_id: number;
  customer_name: string;
  customer_ci: string;
  due_date: string;
  days_overdue: number;
  balance: number;
  late_fee_due: number;
}

export interface dashboard_response {
  capital_prestado: number;
  intereses_cobrados: number;
  prestamos_en_mora: number;
  garantias_en_custodia: number;
  mora_acumulada: number;
  cobros_del_mes: number;
  prestamos_vencidos_recientes: dashboard_recent_loan[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private url = '/api/dashboard';

  async get(): Promise<dashboard_response> {
    return await firstValueFrom(this.http.get<dashboard_response>(this.url));
  }
}
