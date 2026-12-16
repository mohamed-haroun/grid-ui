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
export declare function useToast(durationMs?: number): {
    toasts: import("vue").Ref<{
        id: number;
        kind: ToastKind;
        title: string;
        body?: string | undefined;
        actionLabel?: string | undefined;
        onAction?: (() => void) | undefined;
    }[], ToastItem[] | {
        id: number;
        kind: ToastKind;
        title: string;
        body?: string | undefined;
        actionLabel?: string | undefined;
        onAction?: (() => void) | undefined;
    }[]>;
    push: (toast: Omit<ToastItem, "id">) => number;
    dismiss: (id: number) => {
        id: number;
        kind: ToastKind;
        title: string;
        body?: string | undefined;
        actionLabel?: string | undefined;
        onAction?: (() => void) | undefined;
    }[];
};
