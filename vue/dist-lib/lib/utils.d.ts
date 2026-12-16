/**
 * GridUI Vue — shared types & helpers, ported from the React primitives
 * (formatting, CSV, phone/money helpers, status meta, demo data).
 * Arabic-first: lang="ar" is the default everywhere.
 */
import { type Ref } from "vue";
export type Lang = "ar" | "en";
export type Dir = "rtl" | "ltr";
export type AsyncState = "ready" | "loading" | "empty" | "error";
export interface GuiCommonProps {
    lang?: Lang;
    /** Alias for `lang` (matches the React extras convention). */
    locale?: Lang;
    dir?: Dir;
}
/** Resolve lang/dir from common props inside a component. */
export declare function useLang(props: GuiCommonProps): {
    lang: import("vue").ComputedRef<Lang>;
    dir: import("vue").ComputedRef<Dir>;
    tr: (en: string, ar: string) => string;
};
export declare const dirFor: (lang: Lang, dir?: Dir) => Dir;
export declare const t: (lang: Lang, en: string, ar: string) => string;
export declare const cn: (...parts: Array<string | false | null | undefined>) => string;
export declare const uid: () => string;
export declare const fmtNum: (v: number, lang?: Lang) => string;
export declare const fmtMoney: (v: number, lang?: Lang, currency?: string, digits?: number) => string;
export declare const fmtDate: (d: Date | string, lang?: Lang, opts?: Intl.DateTimeFormatOptions) => string;
export declare function relTime(d: Date | string, lang?: Lang): string;
export declare const initials: (name: string) => string;
export declare const hueFrom: (seed: string) => number;
export declare const soft: (color: string, pct?: number) => string;
export declare function download(filename: string, content: string, mime?: string): void;
export declare const toCsv: (rows: Array<Record<string, unknown>>) => string;
/** Small RFC-4180-ish CSV parser: quoted cells, embedded commas/newlines. */
export declare function parseCsv(text: string): string[][];
/** Debounced copy of a ref (async-select search). */
export declare function useDebounced<T>(source: Ref<T>, ms?: number): Ref<T, T>;
/** Close on outside click / Escape. Attach the returned ref to the wrapper. */
export declare function useOutsideClose(open: Ref<boolean>, close: () => void): Ref<HTMLElement | null, HTMLElement | null>;
export interface GuiToast {
    id: string;
    title: string;
    hint?: string;
    tone?: "success" | "danger" | "info";
    action?: {
        label: string;
        onClick: () => void;
    };
}
/** Per-component toast stack state (React useToasts equivalent). */
export declare function useToasts(durationMs?: number): {
    toasts: Ref<{
        id: string;
        title: string;
        hint?: string | undefined;
        tone?: "success" | "danger" | "info" | undefined;
        action?: {
            label: string;
            onClick: () => void;
        } | undefined;
    }[], GuiToast[] | {
        id: string;
        title: string;
        hint?: string | undefined;
        tone?: "success" | "danger" | "info" | undefined;
        action?: {
            label: string;
            onClick: () => void;
        } | undefined;
    }[]>;
    push: (toast: Omit<GuiToast, "id">) => string;
    dismiss: (id: string) => {
        id: string;
        title: string;
        hint?: string | undefined;
        tone?: "success" | "danger" | "info" | undefined;
        action?: {
            label: string;
            onClick: () => void;
        } | undefined;
    }[];
};
export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral" | "brand";
export type StatusKey = "active" | "paid" | "approved" | "delivered" | "completed" | "pending" | "processing" | "in-review" | "partial" | "overdue" | "rejected" | "failed" | "cancelled" | "draft" | "archived" | "new" | "shipped";
export declare const STATUS_META: Record<StatusKey, {
    en: string;
    ar: string;
    tone: StatusTone;
}>;
export type EgyptianOperator = "Vodafone" | "Etisalat" | "Orange" | "WE";
export declare const OPERATORS: Record<string, {
    name: EgyptianOperator;
    ar: string;
    color: string;
}>;
export declare function normalizeEgyptianPhone(raw: string): string;
export declare const isValidEgyptianPhone: (raw: string) => boolean;
export declare const operatorOf: (raw: string) => {
    name: EgyptianOperator;
    ar: string;
    color: string;
};
export declare const formatEgyptianPhone: (raw: string) => string;
export declare const toInternational: (raw: string) => string;
export declare const CURRENCIES: readonly [{
    readonly code: "EGP";
    readonly en: "Egyptian pound";
    readonly ar: "جنيه مصري";
    readonly symbol: "ج.م";
}, {
    readonly code: "SAR";
    readonly en: "Saudi riyal";
    readonly ar: "ريال سعودي";
    readonly symbol: "ر.س";
}, {
    readonly code: "AED";
    readonly en: "UAE dirham";
    readonly ar: "درهم إماراتي";
    readonly symbol: "د.إ";
}, {
    readonly code: "KWD";
    readonly en: "Kuwaiti dinar";
    readonly ar: "دينار كويتي";
    readonly symbol: "د.ك";
}, {
    readonly code: "USD";
    readonly en: "US dollar";
    readonly ar: "دولار أمريكي";
    readonly symbol: "$";
}];
export type CurrencyCode = (typeof CURRENCIES)[number]["code"];
/** Arabic amount-in-words for the integer part (0 … 999,999,999) — invoice style. */
export declare function amountInWordsAr(n: number): string;
export declare const parseAmount: (raw: string) => number | null;
export interface OrderRow {
    id: string;
    customer: string;
    phone: string;
    city: string;
    total: number;
    status: StatusKey;
    date: string;
    items: number;
    channel: string;
}
export declare const DEMO_ORDERS: OrderRow[];
/** Localised percent: ١٢٪ in Arabic, 12% in English. */
export declare const fmtPct: (v: number, lang?: Lang) => string;
/**
 * Modal/drawer/palette behaviour: lock body scroll (counted, so stacked
 * overlays don't unlock each other), move focus inside, trap Tab, close on
 * Escape, and restore focus to the opener on close.
 */
export declare function useOverlay(open: Ref<boolean> | (() => boolean), close: () => void, root: Ref<HTMLElement | null>, opts?: {
    initialFocus?: string;
}): void;
/** Open a popover upward when there isn't room below (menus, calendars). */
export declare function popoverOpensUp(el: HTMLElement | null, needed?: number): boolean;
