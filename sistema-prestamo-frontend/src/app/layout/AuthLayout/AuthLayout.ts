import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UiThemeController } from '../../shared/ui/ui-themecontroller/ui-themecontroller';

@Component({
  selector: 'auth-layout',
  imports: [RouterOutlet, UiThemeController],
  templateUrl: './AuthLayout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AuthLayout {}
