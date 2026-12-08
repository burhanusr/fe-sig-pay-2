import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  title?: string;
  message: string;
  duration: number;
  paused: boolean;
  remainingTime: number;
  timeoutId?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastrService {
  private _id = 0;
  private _toasts = signal<Toast[]>([]);

  toasts = this._toasts.asReadonly();

  show(message: string, type: ToastType = 'info', duration = 3000, title?: string): void {
    const toast: Toast = {
      id: ++this._id,
      title,
      message,
      type,
      duration,
      paused: false,
      remainingTime: duration,
    };

    this._toasts.update((t) => [...t, toast]);
    this.startTimer(toast.id, duration);
  }

  success(message: string, duration = 3000, title?: string): void {
    this.show(message, 'success', duration, title);
  }

  error(message: string, duration = 4000, title?: string): void {
    this.show(message, 'error', duration, title);
  }

  warning(message: string, duration = 3500, title?: string): void {
    this.show(message, 'warning', duration, title);
  }

  info(message: string, duration = 3000, title?: string): void {
    this.show(message, 'info', duration, title);
  }

  pause(id: number): void {
    const toast = this._toasts().find((t) => t.id === id);
    if (!toast || toast.paused) return;

    // Clear existing timeout
    if (toast.timeoutId) {
      clearTimeout(toast.timeoutId);
    }

    this._toasts.update((toasts) =>
      toasts.map((t) =>
        t.id === id
          ? {
              ...t,
              paused: true,
              timeoutId: undefined,
            }
          : t
      )
    );
  }

  resume(id: number): void {
    const toast = this._toasts().find((t) => t.id === id);
    if (!toast || !toast.paused) return;

    this._toasts.update((toasts) =>
      toasts.map((t) =>
        t.id === id
          ? {
              ...t,
              paused: false,
            }
          : t
      )
    );

    // Restart timer with remaining time
    this.startTimer(id, toast.remainingTime);
  }

  remove(id: number): void {
    const toast = this._toasts().find((t) => t.id === id);
    if (toast?.timeoutId) {
      clearTimeout(toast.timeoutId);
    }

    this._toasts.update((t) => t.filter((toast) => toast.id !== id));
  }

  finalRemove(id: number): void {
    // Called after animation completes
    this._toasts.update((t) => t.filter((toast) => toast.id !== id));
  }

  private startTimer(id: number, duration: number): void {
    const startTime = Date.now();

    // Auto-remove after duration
    const timeoutId = window.setTimeout(() => {
      const toast = this._toasts().find((t) => t.id === id);
      if (!toast) return;

      this.remove(id);
    }, duration);

    // Calculate remaining time as timer runs
    const updateRemaining = () => {
      const toast = this._toasts().find((t) => t.id === id);
      if (!toast || toast.paused) return;

      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, duration - elapsed);

      this._toasts.update((toasts) =>
        toasts.map((t) => (t.id === id ? { ...t, remainingTime: remaining } : t))
      );

      if (remaining > 0 && !toast.paused) {
        requestAnimationFrame(updateRemaining);
      }
    };

    requestAnimationFrame(updateRemaining);

    // Store timer ID
    this._toasts.update((toasts) => toasts.map((t) => (t.id === id ? { ...t, timeoutId } : t)));
  }
}
