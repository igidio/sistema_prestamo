import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiIcon } from '../ui-icon/ui-icon';
import type { UiBreadcrumbsItem } from './ui-breadcrumbs-properties';

@Component({
  selector: 'ui-breadcrumbs',
  imports: [RouterLink, UiIcon],
  templateUrl: './ui-breadcrumbs.html',
})
export class UiBreadcrumbs {
  data = input.required<UiBreadcrumbsItem[]>();
}
