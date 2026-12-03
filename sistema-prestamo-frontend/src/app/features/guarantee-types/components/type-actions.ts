import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import type { guarantee_type } from '../services/guarantee-types.service';

@Component({
  selector: 'type-actions',
  imports: [UiButton],
  template: `
    @if (can_write()) {
      <div class="flex flex-wrap gap-1">
        <ui-button size="sm" variant="ghost" icon="edit" label="Editar" (click)="edit()" />
        <ui-button size="sm" variant="ghost" icon="layers" label="Tramo" (click)="add_rate()" />
        <ui-button
          size="sm"
          variant="ghost"
          [icon]="type().status === 'active' ? 'power' : 'check'"
          [label]="type().status === 'active' ? 'Deshabilitar' : 'Habilitar'"
          (click)="toggle()"
        />
        <ui-button size="sm" variant="ghost" icon="trash" label="Baja" (click)="remove()" />
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypeActions {
  type = input.required<guarantee_type>();
  can_write = input<boolean>(false);
  on_edit = input.required<(type: guarantee_type) => void>();
  on_add_rate = input.required<(type: guarantee_type) => void>();
  on_toggle = input.required<(type: guarantee_type) => void>();
  on_remove = input.required<(type: guarantee_type) => void>();

  protected edit(): void {
    this.on_edit()(this.type());
  }

  protected add_rate(): void {
    this.on_add_rate()(this.type());
  }

  protected toggle(): void {
    this.on_toggle()(this.type());
  }

  protected remove(): void {
    this.on_remove()(this.type());
  }
}
