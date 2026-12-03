import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { user_role } from '../../../core/interfaces/session.interface';

export interface user_row {
  id: number;
  profile_id: number;
  username: string;
  email: string;
  role: user_role;
  deactivated_at: string | null;
  created_at: string;
  first_name: string;
  last_name: string;
  ci: string;
  ci_ext: string;
  phone: string;
  profile_email: string | null;
  address: string | null;
}

export interface user_list_response {
  data: user_row[];
  count: number;
  limit: number;
  offset: number;
  is_last_page: boolean;
}

export interface user_list_query {
  q?: string;
  role?: user_role | '';
  active?: 'true' | 'false' | '';
  page?: number;
  limit?: number;
}

export interface invitation_row {
  id: number;
  email: string | null;
  role: user_role | null;
  expires_at: string;
  used_at: string | null;
  revoked_at: string | null;
  created_at: string;
  status: 'pending' | 'used' | 'revoked' | 'expired';
}

export interface invite_response {
  id: number;
  email: string;
  role: user_role;
  expires_at: string;
  invitation_url: string;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  private http = inject(HttpClient);
  private base_url = environment.api_url;

  async list(query: user_list_query): Promise<user_list_response> {
    let params = new HttpParams()
      .set('page', String(query.page ?? 1))
      .set('limit', String(query.limit ?? 20));

    if (query.q) params = params.set('q', query.q);
    if (query.role) params = params.set('role', query.role);
    if (query.active) params = params.set('active', query.active);

    return await firstValueFrom(
      this.http.get<user_list_response>(`${this.base_url}/api/user`, {
        params,
      }),
    );
  }

  async invite(data: { email: string; role: user_role }): Promise<invite_response> {
    return await firstValueFrom(
      this.http.post<invite_response>(`${this.base_url}/api/auth/invitations`, data),
    );
  }

  async list_invitations(): Promise<invitation_row[]> {
    return await firstValueFrom(
      this.http.get<invitation_row[]>(`${this.base_url}/api/auth/invitations`),
    );
  }

  async revoke_invitation(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`${this.base_url}/api/auth/invitations/${id}`));
  }

  async update(
    id: number,
    data: Partial<
      Pick<
        user_row,
        'first_name' | 'last_name' | 'phone' | 'username' | 'email' | 'address' | 'role'
      >
    >,
  ): Promise<user_row> {
    return await firstValueFrom(this.http.patch<user_row>(`${this.base_url}/api/user/${id}`, data));
  }

  async toggle(id: number): Promise<user_row> {
    return await firstValueFrom(
      this.http.patch<user_row>(`${this.base_url}/api/user/${id}/deactivate`, {}),
    );
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`${this.base_url}/api/user/${id}`));
  }
}
