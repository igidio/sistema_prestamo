import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UiBadge } from '../../../shared/ui/ui-badge/ui-badge';

@Component({
  selector: 'catalog-status-badge',
  imports: [UiBadge],
  template: `<ui-badge [label]="label()" [variant]="active() ? 'success' : 'error'" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogStatusBadge {
  active = input.required<boolean>();
  protected readonly label = computed(() => (this.active() ? 'Habilitado' : 'Deshabilitado'));
}
