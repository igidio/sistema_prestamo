import type { Routes } from '@angular/router';

export const auth_routes: Routes = [
  {
    path: 'login',
    title: 'Iniciar sesión',
    loadComponent: () => import('./pages/login-page/login-page'),
  },
  {
    path: 'forgot',
    title: 'Recuperar contraseña',
    loadComponent: () => import('./pages/forgot-page/forgot-page'),
  },
  {
    path: 'reset/:token',
    title: 'Restablecer contraseña',
    loadComponent: () => import('./pages/reset-page/reset-page'),
  },
  {
    path: 'signup/:token',
    title: 'Completar registro',
    loadComponent: () => import('./pages/signup-page/signup-page'),
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];

export default auth_routes;
