import { Component, inject, input } from '@angular/core';
import type { UiThemeControllerType } from './ui-themecontroller-properties';
import { UiIcon } from '../ui-icon/ui-icon';
import { ToggleThemeService } from '../../services/toggle-theme.service';

@Component({
  selector: 'ui-themecontroller',
  templateUrl: './ui-themecontroller.html',
  imports: [UiIcon],
})
export class UiThemeController {
  theme_service = inject(ToggleThemeService);

  type = input<UiThemeControllerType>('toggle');

  protected get checked(): boolean {
    return this.theme_service.mode() === 'dark';
  }

  protected on_change(): void {
    this.theme_service.toggle();
  }
}
