import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToggleThemeService } from './shared/services/toggle-theme.service';
import { UiDrawer } from './shared/ui/ui-drawer/ui-drawer';
import { UiModal } from './shared/ui/ui-modal/ui-modal';
import { UiToast } from './shared/ui/ui-toast/ui-toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, UiDrawer, UiModal, UiToast],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.css',
})
export class App {
  constructor() {
    inject(ToggleThemeService).initialize();
  }
}
