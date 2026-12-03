import { booleanAttribute, Component, ElementRef, inject, input } from '@angular/core';
import type { UiDropdownPosition, UiDropdownAlign } from './ui-dropdown-properties';

@Component({
  selector: 'ui-dropdown, [ui-dropdown]',
  templateUrl: './ui-dropdown.html',
})
export class UiDropdown {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  idbutton = input.required<string>();
  position = input<UiDropdownPosition>('bottom');
  align = input<UiDropdownAlign>('center');
  close_on_select = input(false, { transform: booleanAttribute });

  protected on_content_click(event: MouseEvent): void {
    if (!this.close_on_select()) return;

    const target = event.target;
    if (!(target instanceof Element) || !target.closest('ui-dropdown-item')) return;

    this.host.nativeElement.querySelector<HTMLElement>('[popover]')?.hidePopover();
  }

  protected get content_classes(): string {
    const classes: string[] = ['dropdown'];

    const positionClass = `dropdown-${this.position()}`;
    classes.push(positionClass);

    const align = this.align();
    if (align !== 'center') {
      classes.push(`dropdown-${align}`);
    }

    return classes.join(' ');
  }
}
