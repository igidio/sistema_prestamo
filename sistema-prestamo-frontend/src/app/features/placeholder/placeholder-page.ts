import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiCard } from '../../shared/ui/ui-card/ui-card';
import { UiIcon } from '../../shared/ui/ui-icon/ui-icon';

@Component({
  selector: 'placeholder-page',
  imports: [UiCard, UiIcon],
  templateUrl: './placeholder-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PlaceholderPage {
  title = input<string>('Módulo');
}
