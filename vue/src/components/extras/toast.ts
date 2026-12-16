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
  const dismiss = (id: number) => (toasts.value = toasts.value.filter((x) => x.id !== id));
  const push = (toast: Omit<ToastItem, "id">) => {
    const id = ++seq;
    toasts.value = [...toasts.value.slice(-3), { ...toast, id }];
    setTimeout(() => dismiss(id), durationMs);
    return id;
  };
  return { toasts, push, dismiss };
}
