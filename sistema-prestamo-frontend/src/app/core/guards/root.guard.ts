import { inject } from '@angular/core';
import { type CanMatchFn, Router } from '@angular/router';
import { SessionService } from '../services/session.service';

export const RootGuard: CanMatchFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);
  const is_logged_in = !!session.get_access_token() || !!session.get_refresh_token();

  return router.parseUrl(is_logged_in ? '/dashboard' : '/auth/login');
};
