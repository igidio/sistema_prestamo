import { booleanAttribute, Directive, inject, input } from '@angular/core';
import { TableParamsHelper } from '../table-params.helper';

@Directive()
export class TableSlotDirective {
  private params_helper = inject(TableParamsHelper);

  use_params = input<boolean>(false, { transform: booleanAttribute });

  set_param(key: string, value: unknown): void {
    if (!this.use_params()) return;
    this.params_helper.set(key, value);
  }

  remove_param(key: string): void {
    if (!this.use_params()) return;
    this.params_helper.remove(key);
  }

  set_params(params: Record<string, unknown>): void {
    if (!this.use_params()) return;
    this.params_helper.set_many(params);
  }

  reset_page(): void {
    this.remove_param('page');
  }
}
