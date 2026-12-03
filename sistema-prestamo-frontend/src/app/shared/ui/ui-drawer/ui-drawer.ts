import { Component, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { DrawerService } from '../../services/drawer.service';

@Component({
  selector: 'ui-drawer',
  templateUrl: './ui-drawer.html',
  imports: [NgTemplateOutlet],
})
export class UiDrawer {
  drawer_service = inject(DrawerService);

  protected get drawer_classes(): string {
    return this.drawer_service.side() === 'end' ? 'drawer drawer-end' : 'drawer';
  }

  protected on_toggle_change(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.drawer_service.open();
    } else {
      this.drawer_service.close();
    }
  }
}
