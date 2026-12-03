import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import type { UiToastItem } from './ui-toast-properties';

@Component({
  selector: 'ui-toast',
  templateUrl: './ui-toast.html',
  styleUrl: './ui-toast.css',
})
export class UiToast {
  protected readonly toast_service = inject(ToastService);

  protected get toast_groups(): [string, UiToastItem[]][] {
    const groups = new Map<string, UiToastItem[]>();
    for (const item of this.toast_service.toasts()) {
      const pos = item.position;
      if (!groups.has(pos)) groups.set(pos, []);
      groups.get(pos)!.push(item);
    }
    return Array.from(groups.entries());
  }

  protected alert_class(type: string): string {
    const alert_type = `alert-${type}`;
    return ['alert', alert_type].join(' ');
  }
}
