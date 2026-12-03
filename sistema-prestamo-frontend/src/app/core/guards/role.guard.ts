import { inject } from '@angular/core';
import { type CanMatchFn, Router, type UrlTree } from '@angular/router';
import type { user_role } from '../interfaces/session.interface';
import { SessionService } from '../services/session.service';

export const RoleGuard = (allowed_roles: user_role[]): CanMatchFn => {
  return (): boolean | UrlTree => {
    const session = inject(SessionService);
    const router = inject(Router);
    const user = session.user();

    if (!user) return router.parseUrl('/auth/login');

    return allowed_roles.includes(user.role) ? true : router.parseUrl('/403');
  };
};
