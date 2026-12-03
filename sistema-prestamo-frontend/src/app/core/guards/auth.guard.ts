import { inject } from '@angular/core';
import { type CanMatchFn, Router, type UrlTree } from '@angular/router';
import { SessionService } from '../services/session.service';

export const AuthGuard = (is_authenticated = true): CanMatchFn => {
  return (): boolean | UrlTree => {
    const session = inject(SessionService);
    const router = inject(Router);
    const is_logged_in = !!session.get_access_token() || !!session.get_refresh_token();

    if (is_authenticated) {
      return is_logged_in ? true : router.parseUrl('/auth/login');
    }

    return is_logged_in ? router.parseUrl('/dashboard') : true;
  };
};
