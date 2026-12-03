import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { UiIcon } from '../../shared/ui/ui-icon/ui-icon';
import { UiThemeController } from '../../shared/ui/ui-themecontroller/ui-themecontroller';

@Component({
  selector: 'auth-layout',
  imports: [RouterOutlet, RouterLink, UiIcon, UiThemeController],
  templateUrl: './AuthLayout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AuthLayout {}
