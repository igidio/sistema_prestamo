import { Injectable, signal } from '@angular/core';
import type { UiToastItem, ToastOptions } from '../ui/ui-toast/ui-toast-properties';
import { default_toast_position } from '../ui/ui-toast/ui-toast-properties';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  toasts = signal<UiToastItem[]>([]);
  error_count = signal(0);
  private next_id = 0;

  show(options: ToastOptions): void {
    const id = this.next_id++;
    const { message, type = 'info', duration = 3000, position = default_toast_position } = options;

    if (type === 'error') {
      this.error_count.update((count) => count + 1);
    }

    this.toasts.update((items) => [...items, { id, message, type, duration, position }]);
    if (duration > 0) {
      setTimeout(() => this.remove(id), duration);
    }
  }

  remove(id: number): void {
    this.toasts.update((items) => items.filter((item) => item.id !== id));
  }
}
