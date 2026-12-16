import { ref } from "vue";

export type ToastKind = "success" | "error" | "info";
export interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Extras toast composable (React useToast equivalent). */
export function useToast(durationMs = 4200) {
  const toasts = ref<ToastItem[]>([]);
  let seq = 0;
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  const remaining = new Map<number, { left: number; since: number }>();
  const dismiss = (id: number) => {
    const timer = timers.get(id);
    if (timer) clearTimeout(timer);
    timers.delete(id);
    remaining.delete(id);
    toasts.value = toasts.value.filter((x) => x.id !== id);
  };
  const arm = (id: number, ms: number) => {
    remaining.set(id, { left: ms, since: Date.now() });
    timers.set(id, setTimeout(() => dismiss(id), ms));
  };
  const push = (toast: Omit<ToastItem, "id">) => {
    const id = ++seq;
    toasts.value = [...toasts.value.slice(-3), { ...toast, id }];
    // Action (undo) toasts stay longer; hover/focus pauses via pause()/resume().
    arm(id, toast.actionLabel ? Math.max(durationMs, 10_000) : durationMs);
    return id;
  };
  const pause = (id: number) => {
    const timer = timers.get(id), info = remaining.get(id);
    if (!timer || !info) return;
    clearTimeout(timer);
    timers.delete(id);
    remaining.set(id, { left: Math.max(0, info.left - (Date.now() - info.since)), since: Date.now() });
  };
  const resume = (id: number) => {
    const info = remaining.get(id);
    if (!info || timers.has(id)) return;
    arm(id, Math.max(info.left, 1500));
  };
  return { toasts, push, dismiss, pause, resume };
}
