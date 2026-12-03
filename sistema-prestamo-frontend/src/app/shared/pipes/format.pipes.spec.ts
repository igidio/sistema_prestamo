import { CurrencyBsPipe } from './currency-bs.pipe';
import { DateDdMmYyyyPipe } from './date-dd-mm-yyyy.pipe';

describe('format pipes', () => {
  it('formatea bolivianos con dos decimales', () => {
    expect(new CurrencyBsPipe().transform(1234.5)).toBe('Bs. 1.234,50');
  });

  it('formatea una fecha ISO como dd/mm/aaaa', () => {
    expect(new DateDdMmYyyyPipe().transform('2026-12-03')).toBe('03/12/2026');
  });
});
