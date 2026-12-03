import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { SessionUser } from '../../../core/interfaces/session.interface';

export interface account_profile {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  address?: string;
}

@Injectable({ providedIn: 'root' })
export class AccountService {
  private http = inject(HttpClient);
  private base_url = `${environment.api_url}/api/account`;

  async get(): Promise<SessionUser> {
    return await firstValueFrom(this.http.get<SessionUser>(this.base_url));
  }

  async update_profile(data: account_profile): Promise<SessionUser> {
    return await firstValueFrom(this.http.patch<SessionUser>(`${this.base_url}/profile`, data));
  }

  async change_password(data: { current_password: string; new_password: string }): Promise<void> {
    await firstValueFrom(this.http.patch(`${this.base_url}/password`, data));
  }
}
