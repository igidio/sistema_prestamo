import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UiThemeController } from '../../ui/ui-themecontroller/ui-themecontroller';
import { NavigationOption } from '../../data/navigation-options';
import { Sidebar } from '../../components/sidebar/sidebar';

@Component({
  selector: 'main-layout',
  imports: [UiThemeController, Sidebar, RouterOutlet],
  templateUrl: './main-layout.html',
})
export class MainLayout {

  protected current_option = signal<NavigationOption | undefined>(undefined);

}
