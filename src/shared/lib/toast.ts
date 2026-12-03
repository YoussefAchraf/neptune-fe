/**
 * LAYER    shared/lib
 * ROLE     Tiny toast store (UI-DESIGN 5 Toast, 6.13 stack rules): any layer calls toast.success(...); the
 *          <Toaster /> mounted once by app/App.tsx subscribes. Max 3 visible, newest first, duplicates merged.
 *          Messages are already translated text (callers own their i18n).
 */
export type ToastTone = 'success' | 'error' | 'info';

export interface IToast {
  id: number;
  tone: ToastTone;
  message: string;
}

type Listener = (toasts: readonly IToast[]) => void;

const MAX_VISIBLE = 3;
let toasts: readonly IToast[] = [];
let nextId = 1;
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) listener(toasts);
}

function push(tone: ToastTone, message: string): void {
  const rest = toasts.filter((item) => !(item.tone === tone && item.message === message));
  toasts = [{ id: nextId++, tone, message }, ...rest].slice(0, MAX_VISIBLE);
  emit();
}

export const toast = {
  success: (message: string): void => push('success', message),
  error: (message: string): void => push('error', message),
  info: (message: string): void => push('info', message),
  dismiss: (id: number): void => {
    toasts = toasts.filter((item) => item.id !== id);
    emit();
  },
  clear: (): void => {
    toasts = [];
    emit();
  },
  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener);
    listener(toasts);
    return () => {
      listeners.delete(listener);
    };
  },
  current: (): readonly IToast[] => toasts,
};
