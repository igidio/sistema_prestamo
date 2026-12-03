import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type {
  InvitationInfo,
  LoginResponse,
  SignupRequest,
} from '../../../core/interfaces/session.interface';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private base_url = `${environment.api_url}/api/auth`;

  async forgot(email: string): Promise<void> {
    await firstValueFrom(this.http.post(`${this.base_url}/forgot`, { email }));
  }

  async reset(token: string, password: string): Promise<void> {
    await firstValueFrom(this.http.post(`${this.base_url}/reset`, { token, password }));
  }

  async validate_invitation(token: string): Promise<InvitationInfo> {
    return await firstValueFrom(
      this.http.get<InvitationInfo>(`${this.base_url}/invitations/${token}`),
    );
  }

  async signup(data: SignupRequest): Promise<LoginResponse> {
    return await firstValueFrom(this.http.post<LoginResponse>(`${this.base_url}/signup`, data));
  }
}
