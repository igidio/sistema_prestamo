import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class TableParamsHelper {
    private router = inject(Router);

    set(key: string, value: unknown): void {
        this.router.navigate([], {
            queryParams: { [key]: value ?? null },
            queryParamsHandling: 'merge',
            replaceUrl: true,
        });
    }

    remove(key: string): void {
        this.router.navigate([], {
            queryParams: { [key]: null },
            queryParamsHandling: 'merge',
            replaceUrl: true,
        });
    }

    set_many(params: Record<string, unknown>): void {
        this.router.navigate([], {
            queryParams: params,
            queryParamsHandling: 'merge',
            replaceUrl: true,
        });
    }
}
