import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'currency_bs' })
export class CurrencyBsPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    if (value === null || value === undefined || value === '') return '—';

    const amount = typeof value === 'string' ? Number(value) : value;

    if (!Number.isFinite(amount)) return '—';

    const formatted = new Intl.NumberFormat('es-BO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

    return `Bs. ${formatted}`;
  }
}
