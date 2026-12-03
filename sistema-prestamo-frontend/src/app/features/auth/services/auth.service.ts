import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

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
}
