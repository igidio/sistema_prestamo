import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom, tap, throwError, type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  AuthTokens,
  feature,
  LoginResponse,
  SessionUser,
  user_role,
} from '../interfaces/session.interface';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

const read_storage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write_storage = (key: string, value: string | null): void => {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    return;
  }
};

const is_auth_error = (error: unknown): boolean => {
  const status = (error as { status?: number } | null)?.status;

  return status === 401 || status === 403;
};

@Injectable({ providedIn: 'root' })
export class SessionService {
  private http = inject(HttpClient);
  private router = inject(Router);

  user = signal<SessionUser | null>(null);
  access_token = signal<string | null>(read_storage(ACCESS_TOKEN_KEY));
  refresh_token_value = signal<string | null>(read_storage(REFRESH_TOKEN_KEY));
  is_authenticated = computed(() => this.user() !== null);

  get_access_token(): string | null {
    return this.access_token();
  }

  get_refresh_token(): string | null {
    return this.refresh_token_value();
  }

  has_role(roles: user_role[]): boolean {
    const current = this.user();

    return current !== null && roles.includes(current.role);
  }

  has_feature(feature: feature): boolean {
    return this.user()?.permissions.includes(feature) ?? false;
  }

  async initialize(): Promise<void> {
    if (!this.get_access_token() && !this.get_refresh_token()) return;

    if (!this.get_access_token() && this.get_refresh_token()) {
      const refreshed = await this.refresh_with_retry();

      if (!refreshed) return;
    }

    try {
      await this.load_me();
    } catch (error) {
      if (is_auth_error(error)) this.clear();
    }
  }

  async login(identifier: string, password: string): Promise<SessionUser> {
    const response = await firstValueFrom(
      this.http.post<LoginResponse>(`${environment.api_url}/api/auth/login`, {
        identifier,
        password,
      }),
    );

    this.accept_session(response);

    return response.user;
  }

  accept_session(response: LoginResponse): void {
    this.set_tokens(response);
    this.set_user(response.user);
  }

  async load_me(): Promise<SessionUser> {
    const user = await firstValueFrom(
      this.http.get<SessionUser>(`${environment.api_url}/api/auth/me`),
    );

    this.set_user(user);

    return user;
  }

  refresh_tokens(): Observable<AuthTokens> {
    const refresh_token = this.get_refresh_token();

    if (!refresh_token) {
      return throwError(() => new Error('No hay refresh token.'));
    }

    return this.http
      .post<AuthTokens>(`${environment.api_url}/api/auth/refresh`, {
        refresh_token,
      })
      .pipe(tap((tokens) => this.set_tokens(tokens)));
  }

  clear(): void {
    this.user.set(null);
    this.access_token.set(null);
    this.refresh_token_value.set(null);
    write_storage(ACCESS_TOKEN_KEY, null);
    write_storage(REFRESH_TOKEN_KEY, null);
  }

  async logout(): Promise<void> {
    const refresh_token = this.get_refresh_token();

    try {
      await firstValueFrom(
        this.http.post(`${environment.api_url}/api/auth/logout`, {
          ...(refresh_token && { refresh_token }),
        }),
      );
    } catch {
      this.clear();
    }

    this.clear();
    await this.router.navigate(['/auth/login']);
  }

  private async refresh_with_retry(): Promise<boolean> {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        await firstValueFrom(this.refresh_tokens());

        return true;
      } catch (error) {
        if (!is_auth_error(error)) return false;

        await new Promise((resolve) => setTimeout(resolve, 400));
      }
    }

    this.clear();

    return false;
  }

  private set_tokens(tokens: AuthTokens): void {
    this.access_token.set(tokens.access_token || null);
    this.refresh_token_value.set(tokens.refresh_token || null);
    write_storage(ACCESS_TOKEN_KEY, tokens.access_token || null);
    write_storage(REFRESH_TOKEN_KEY, tokens.refresh_token || null);
  }

  private set_user(user: SessionUser): void {
    this.user.set(user);
  }
}
