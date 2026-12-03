import { Component, input } from '@angular/core';
import type { UiHover3dcardShapes } from './ui-hover3dcard-properties';
import { ui_hover3dcard_shapes } from './ui-hover3dcard-properties';

@Component({
  selector: 'ui-hover3dcard',
  templateUrl: './ui-hover3dcard.html',
})
export class UiHover3dcard {
  image_url = input.required<string>();
  alt = input<string>('3D card image');
  shape = input<UiHover3dcardShapes>('soft');

  protected get shape_class(): string {
    return ui_hover3dcard_shapes[this.shape()].class;
  }
}
