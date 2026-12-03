import { type HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../../shared/services/toast.service';
import { SessionService } from '../services/session.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const router = inject(Router);
  const session = inject(SessionService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const is_auth_request =
        req.url.includes('/api/auth/login') ||
        req.url.includes('/api/auth/refresh') ||
        req.url.includes('/api/auth/forgot') ||
        req.url.includes('/api/auth/reset');

      if (is_auth_request) {
        return throwError(() => error);
      }

      if (error.status === 401) {
        session.clear();
        void router.navigate(['/auth/login']);

        return throwError(() => error);
      }

      if (error.status === 403) {
        toast.show({
          message: error.error?.message ?? 'No tienes permiso para esta acción.',
          type: 'warning',
          duration: 5000,
        });
        void router.navigate(['/403']);

        return throwError(() => error);
      }

      const message =
        error.status === undefined || error.status >= 500
          ? 'No se pudo completar la operación. Intenta nuevamente.'
          : (error.error?.message ?? `Error ${error.status}`);

      toast.show({ message, type: 'error', duration: 5000 });

      return throwError(() => error);
    }),
  );
};
