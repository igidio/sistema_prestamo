import { Pipe, type PipeTransform } from '@angular/core';

const is_iso_date = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

@Pipe({ name: 'date_dd_mm_yyyy' })
export class DateDdMmYyyyPipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) return '—';

    if (typeof value === 'string' && is_iso_date(value)) {
      const [year, month, day] = value.split('-');

      return `${day}/${month}/${year}`;
    }

    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat('es-BO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'America/La_Paz',
    }).format(date);
  }
}
