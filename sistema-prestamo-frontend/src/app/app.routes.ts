import type { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RootGuard } from './core/guards/root.guard';
import AdminLayout from './layout/AdminLayout/AdminLayout';
import AuthLayout from './layout/AuthLayout/AuthLayout';

const placeholder = () => import('./features/placeholder/placeholder-page');
const error_page = () => import('./features/errors/error-page');

export const routes: Routes = [
  { path: '', pathMatch: 'full', canMatch: [RootGuard] },
  {
    path: 'auth',
    component: AuthLayout,
    canMatch: [AuthGuard(false)],
    loadChildren: () => import('./features/auth/auth.routes'),
  },
  {
    path: '401',
    title: 'Sesión expirada',
    data: {
      code: '401',
      title: 'Sesión expirada',
      message: 'Tu sesión expiró. Inicia sesión nuevamente.',
    },
    loadComponent: error_page,
  },
  {
    path: '403',
    title: 'Acceso denegado',
    data: {
      code: '403',
      title: 'Acceso denegado',
      message: 'No tienes permiso para ver esta página.',
    },
    loadComponent: error_page,
  },
  {
    path: '404',
    title: 'Página no encontrada',
    data: {
      code: '404',
      title: 'Página no encontrada',
      message: 'La ruta solicitada no existe.',
    },
    loadComponent: error_page,
  },
  {
    path: '',
    component: AdminLayout,
    canMatch: [AuthGuard(true)],
    children: [
      {
        path: 'dashboard',
        title: 'Panel',
        loadComponent: () => import('./features/dashboard/pages/dashboard-page/dashboard-page'),
      },
      {
        path: 'loans',
        title: 'Préstamos',
        data: { title: 'Préstamos' },
        loadComponent: placeholder,
      },
      {
        path: 'customers',
        title: 'Clientes',
        data: { title: 'Clientes' },
        loadComponent: placeholder,
      },
      {
        path: 'payments',
        title: 'Pagos',
        data: { title: 'Pagos' },
        loadComponent: placeholder,
      },
      {
        path: 'collaterals',
        title: 'Garantías',
        data: { title: 'Garantías' },
        loadComponent: placeholder,
      },
      {
        path: 'guarantee-types',
        title: 'Tipos y tasas',
        data: { title: 'Tipos y tasas' },
        loadComponent: placeholder,
      },
      {
        path: 'w-notifications',
        title: 'WhatsApp',
        data: { title: 'Notificaciones WhatsApp' },
        loadComponent: placeholder,
      },
      {
        path: 'reports',
        title: 'Reportes',
        data: { title: 'Reportes' },
        loadComponent: placeholder,
      },
      {
        path: 'users',
        title: 'Usuarios',
        data: { title: 'Usuarios' },
        loadComponent: placeholder,
      },
      {
        path: 'account',
        title: 'Mi cuenta',
        data: { title: 'Mi cuenta' },
        loadComponent: placeholder,
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: '404' },
];
