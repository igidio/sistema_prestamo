import { TestBed } from '@angular/core/testing';
import { UiDropdown } from './ui-dropdown';

describe('UiDropdown', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('mantiene sincronizados el botón y el popover al cambiar el identificador', () => {
    const fixture = TestBed.createComponent(UiDropdown);
    fixture.componentRef.setInput('idbutton', 'fila-13');
    fixture.detectChanges();

    fixture.componentRef.setInput('idbutton', 'fila-4');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const trigger = element.querySelector<HTMLElement>('[popovertarget]');
    const popover = element.querySelector<HTMLElement>('[popover]');

    expect(trigger?.getAttribute('popovertarget')).toBe('popover-fila-4');
    expect(popover?.id).toBe('popover-fila-4');
  });
});
