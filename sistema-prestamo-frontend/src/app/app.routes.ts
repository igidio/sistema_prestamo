import type { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { RootGuard } from './core/guards/root.guard';
import AdminLayout from './layout/AdminLayout/AdminLayout';
import AuthLayout from './layout/AuthLayout/AuthLayout';

const placeholder = () => import('./features/placeholder/placeholder-page');
const error_page = () => import('./features/errors/error-page');

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canMatch: [RootGuard],
    children: [],
  },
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
        loadComponent: () => import('./features/loans/pages/loans-page/loans-page'),
      },
      {
        path: 'loans/new',
        title: 'Nuevo préstamo',
        canMatch: [RoleGuard(['admin', 'advisor'])],
        loadComponent: () => import('./features/loans/pages/loan-new-page/loan-new-page'),
      },
      {
        path: 'loans/:id',
        title: 'Detalle del préstamo',
        loadComponent: () => import('./features/loans/pages/loan-detail-page/loan-detail-page'),
      },
      {
        path: 'customers',
        title: 'Clientes',
        loadComponent: () => import('./features/customers/pages/customers-page/customers-page'),
      },
      {
        path: 'customers/:id',
        title: 'Ficha del cliente',
        loadComponent: () =>
          import('./features/customers/pages/customer-detail-page/customer-detail-page'),
      },
      {
        path: 'payments',
        title: 'Pagos',
        loadComponent: () => import('./features/payments/pages/payments-page/payments-page'),
      },
      {
        path: 'payments/:id',
        title: 'Recibo de pago',
        loadComponent: () =>
          import('./features/payments/pages/payment-detail-page/payment-detail-page'),
      },
      {
        path: 'collaterals',
        title: 'Garantías',
        loadComponent: () =>
          import('./features/collaterals/pages/collaterals-page/collaterals-page'),
      },
      {
        path: 'guarantee-types',
        title: 'Tipos y tasas',
        loadComponent: () =>
          import('./features/guarantee-types/pages/guarantee-types-page/guarantee-types-page'),
      },
      {
        path: 'w-notifications',
        title: 'Notificaciones WhatsApp',
        loadComponent: () =>
          import('./features/w-notifications/pages/w-notifications-page/w-notifications-page'),
      },
      {
        path: 'reports',
        title: 'Reportes',
        loadComponent: () => import('./features/reports/pages/reports-page/reports-page'),
      },
      {
        path: 'users',
        title: 'Usuarios',
        canMatch: [RoleGuard(['admin'])],
        loadComponent: () => import('./features/users/pages/users-page/users-page'),
      },
      {
        path: 'account',
        title: 'Mi cuenta',
        loadComponent: () => import('./features/account/pages/account-page/account-page'),
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: '404' },
];
