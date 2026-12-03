import type { feature } from '../../core/interfaces/session.interface';
import type { IconValue } from '../../shared/ui/ui-icon/icons';

export interface nav_item {
  feature: feature;
  label: string;
  path: string;
  icon: IconValue;
}

export const navigation_items: nav_item[] = [
  { feature: 'dashboard', label: 'Panel', path: '/dashboard', icon: 'dashboard' },
  { feature: 'loans', label: 'Préstamos', path: '/loans', icon: 'loans' },
  {
    feature: 'customers',
    label: 'Clientes',
    path: '/customers',
    icon: 'customers',
  },
  { feature: 'payments', label: 'Pagos', path: '/payments', icon: 'payments' },
  {
    feature: 'collaterals',
    label: 'Garantías',
    path: '/collaterals',
    icon: 'collaterals',
  },
  {
    feature: 'guarantee_types',
    label: 'Tipos y tasas',
    path: '/guarantee-types',
    icon: 'guarantee_types',
  },
  {
    feature: 'notifications',
    label: 'WhatsApp',
    path: '/w-notifications',
    icon: 'notifications',
  },
  {
    feature: 'reports',
    label: 'Reportes',
    path: '/reports',
    icon: 'reports',
  },
  { feature: 'users', label: 'Usuarios', path: '/users', icon: 'users' },
  {
    feature: 'account',
    label: 'Mi cuenta',
    path: '/account',
    icon: 'account',
  },
];
