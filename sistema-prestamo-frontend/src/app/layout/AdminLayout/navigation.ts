import type { feature } from '../../core/interfaces/session.interface';
import type { IconValue } from '../../shared/ui/ui-icon/icons';

export type nav_section = 'operacion' | 'administracion';

export interface nav_item {
  feature: feature;
  label: string;
  path: string;
  icon: IconValue;
  section: nav_section;
}

export const navigation_items: nav_item[] = [
  {
    feature: 'dashboard',
    label: 'Panel',
    path: '/dashboard',
    icon: 'dashboard',
    section: 'operacion',
  },
  {
    feature: 'loans',
    label: 'Préstamos',
    path: '/loans',
    icon: 'loans',
    section: 'operacion',
  },
  {
    feature: 'customers',
    label: 'Clientes',
    path: '/customers',
    icon: 'customers',
    section: 'operacion',
  },
  {
    feature: 'payments',
    label: 'Pagos',
    path: '/payments',
    icon: 'payments',
    section: 'operacion',
  },
  {
    feature: 'collaterals',
    label: 'Garantías',
    path: '/collaterals',
    icon: 'collaterals',
    section: 'operacion',
  },
  {
    feature: 'guarantee_types',
    label: 'Tipos y tasas',
    path: '/guarantee-types',
    icon: 'guarantee_types',
    section: 'administracion',
  },
  {
    feature: 'notifications',
    label: 'WhatsApp',
    path: '/w-notifications',
    icon: 'notifications',
    section: 'administracion',
  },
  {
    feature: 'reports',
    label: 'Reportes',
    path: '/reports',
    icon: 'reports',
    section: 'administracion',
  },
  {
    feature: 'users',
    label: 'Usuarios',
    path: '/users',
    icon: 'users',
    section: 'administracion',
  },
];
