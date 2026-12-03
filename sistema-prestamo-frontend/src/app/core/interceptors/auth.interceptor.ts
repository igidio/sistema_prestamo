import { type HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, shareReplay, switchMap, throwError, type Observable } from 'rxjs';
import type { AuthTokens } from '../interfaces/session.interface';
import { SessionService } from '../services/session.service';

let refresh_in_flight: Observable<AuthTokens> | null = null;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(SessionService);
  const token = session.get_access_token();
  const request = token
    ? req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`),
      })
    : req;

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      const skips_refresh =
        req.url.includes('/api/auth/refresh') || req.url.includes('/api/auth/login');

      if (error.status !== 401 || skips_refresh) {
        return throwError(() => error);
      }

      if (!refresh_in_flight) {
        refresh_in_flight = session.refresh_tokens().pipe(
          shareReplay(1),
          finalize(() => {
            refresh_in_flight = null;
          }),
        );
      }

      return refresh_in_flight.pipe(
        switchMap((tokens) =>
          next(
            req.clone({
              setHeaders: { Authorization: `Bearer ${tokens.access_token}` },
            }),
          ),
        ),
        catchError((refresh_error: HttpErrorResponse) => {
          if (refresh_error.status === 401 || refresh_error.status === 403) {
            session.clear();
          }

          return throwError(() => refresh_error);
        }),
      );
    }),
  );
};
