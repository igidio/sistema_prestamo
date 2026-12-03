import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';
import { available_icons, IconValue } from './icons';
import { NgClass } from '@angular/common';

@Component({
  selector: 'ui-icon',
  templateUrl: './ui-icon.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgClass],
})
export class UiIcon {
  icon = input.required<IconValue>();
  available_icons = available_icons;

}
