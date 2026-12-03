import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiButton } from '../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../shared/ui/ui-card/ui-card';
import { UiIcon } from '../../shared/ui/ui-icon/ui-icon';

@Component({
  selector: 'error-page',
  imports: [RouterLink, UiButton, UiCard, UiIcon],
  templateUrl: './error-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ErrorPage {
  code = input<string>('404');
  title = input<string>('Página no encontrada');
  message = input<string>('La ruta solicitada no existe.');
}
