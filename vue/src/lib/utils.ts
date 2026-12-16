/**
 * GridUI Vue — shared types & helpers, ported from the React primitives
 * (formatting, CSV, phone/money helpers, status meta, demo data).
 * Arabic-first: lang="ar" is the default everywhere.
 */
import { computed, onBeforeUnmount, ref, watch, type Ref } from "vue";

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
export function useLang(props: GuiCommonProps) {
  const lang = computed<Lang>(() => props.lang ?? props.locale ?? "ar");
  const dir = computed<Dir>(() => props.dir ?? (lang.value === "ar" ? "rtl" : "ltr"));
  const tr = (en: string, ar: string) => (lang.value === "ar" ? ar : en);
  return { lang, dir, tr };
}

export const dirFor = (lang: Lang, dir?: Dir): Dir => dir ?? (lang === "ar" ? "rtl" : "ltr");
export const t = (lang: Lang, en: string, ar: string) => (lang === "ar" ? ar : en);
export const cn = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");
export const uid = () => Math.random().toString(36).slice(2, 9);

/* --------------------------------------------------------------- formatting */
export const fmtNum = (v: number, lang: Lang = "ar") =>
  new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-US").format(v);
export const fmtMoney = (v: number, lang: Lang = "ar", currency = "EGP", digits = 0) =>
  new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(v);
export const fmtDate = (d: Date | string, lang: Lang = "ar", opts?: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(
    lang === "ar" ? "ar-EG" : "en-GB",
    opts ?? { day: "numeric", month: "short", year: "numeric" },
  ).format(new Date(d));
export function relTime(d: Date | string, lang: Lang = "ar") {
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(lang === "ar" ? "ar-EG" : "en", { numeric: "auto" });
  if (Math.abs(s) < 60) return rtf.format(-s, "second");
  if (Math.abs(s) < 3600) return rtf.format(-Math.round(s / 60), "minute");
  if (Math.abs(s) < 86400) return rtf.format(-Math.round(s / 3600), "hour");
  if (Math.abs(s) < 86400 * 30) return rtf.format(-Math.round(s / 86400), "day");
  return fmtDate(d, lang);
}
export const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export const hueFrom = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 360;
  return h;
};
export const soft = (color: string, pct = 12) =>
  `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/* ------------------------------------------------------------------- files */
export function download(filename: string, content: string, mime = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob(["\uFEFF" + content], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 800);
}
export const toCsv = (rows: Array<Record<string, unknown>>) => {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
};
/** Small RFC-4180-ish CSV parser: quoted cells, embedded commas/newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === "," || c === ";") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

/* -------------------------------------------------------------- composables */
/** Debounced copy of a ref (async-select search). */
export function useDebounced<T>(source: Ref<T>, ms = 250) {
  const out = ref(source.value) as Ref<T>;
  let id: ReturnType<typeof setTimeout> | undefined;
  watch(source, (v) => {
    clearTimeout(id);
    id = setTimeout(() => (out.value = v), ms);
  });
  onBeforeUnmount(() => clearTimeout(id));
  return out;
}

/** Close on outside click / Escape. Attach the returned ref to the wrapper. */
export function useOutsideClose(open: Ref<boolean>, close: () => void) {
  const el = ref<HTMLElement | null>(null);
  const onDown = (e: MouseEvent) => {
    if (el.value && !el.value.contains(e.target as Node)) close();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") close();
  };
  watch(open, (o) => {
    if (o) {
      document.addEventListener("mousedown", onDown);
      document.addEventListener("keydown", onKey);
    } else {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    }
  });
  onBeforeUnmount(() => {
    document.removeEventListener("mousedown", onDown);
    document.removeEventListener("keydown", onKey);
  });
  return el;
}

export interface GuiToast {
  id: string;
  title: string;
  hint?: string;
  tone?: "success" | "danger" | "info";
  action?: { label: string; onClick: () => void };
}
/** Per-component toast stack state (React useToasts equivalent). */
export function useToasts(durationMs = 4200) {
  const toasts = ref<GuiToast[]>([]);
  const dismiss = (id: string) => (toasts.value = toasts.value.filter((x) => x.id !== id));
  const push = (toast: Omit<GuiToast, "id">) => {
    const id = uid();
    toasts.value = [...toasts.value.slice(-3), { ...toast, id }];
    setTimeout(() => dismiss(id), durationMs);
    return id;
  };
  return { toasts, push, dismiss };
}

/* ------------------------------------------------------------------- status */
export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral" | "brand";
export type StatusKey =
  | "active" | "paid" | "approved" | "delivered" | "completed"
  | "pending" | "processing" | "in-review" | "partial"
  | "overdue" | "rejected" | "failed" | "cancelled"
  | "draft" | "archived" | "new" | "shipped";

export const STATUS_META: Record<StatusKey, { en: string; ar: string; tone: StatusTone }> = {
  active: { en: "Active", ar: "نشط", tone: "success" },
  paid: { en: "Paid", ar: "مدفوع", tone: "success" },
  approved: { en: "Approved", ar: "معتمد", tone: "success" },
  delivered: { en: "Delivered", ar: "تم التوصيل", tone: "success" },
  completed: { en: "Completed", ar: "مكتمل", tone: "success" },
  pending: { en: "Pending", ar: "قيد الانتظار", tone: "warning" },
  processing: { en: "Processing", ar: "قيد التنفيذ", tone: "info" },
  "in-review": { en: "In review", ar: "قيد المراجعة", tone: "warning" },
  partial: { en: "Partially paid", ar: "مدفوع جزئيًا", tone: "warning" },
  overdue: { en: "Overdue", ar: "متأخر", tone: "danger" },
  rejected: { en: "Rejected", ar: "مرفوض", tone: "danger" },
  failed: { en: "Failed", ar: "فشل", tone: "danger" },
  cancelled: { en: "Cancelled", ar: "ملغي", tone: "neutral" },
  draft: { en: "Draft", ar: "مسودة", tone: "neutral" },
  archived: { en: "Archived", ar: "مؤرشف", tone: "neutral" },
  new: { en: "New", ar: "جديد", tone: "brand" },
  shipped: { en: "Shipped", ar: "تم الشحن", tone: "info" },
};

/* -------------------------------------------------------------------- phone */
export type EgyptianOperator = "Vodafone" | "Etisalat" | "Orange" | "WE";
export const OPERATORS: Record<string, { name: EgyptianOperator; ar: string; color: string }> = {
  "010": { name: "Vodafone", ar: "فودافون", color: "#e60000" },
  "011": { name: "Etisalat", ar: "اتصالات", color: "#719500" },
  "012": { name: "Orange", ar: "أورانج", color: "#ff7900" },
  "015": { name: "WE", ar: "وي", color: "#5c2d91" },
};
export function normalizeEgyptianPhone(raw: string): string {
  let d = raw.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, "");
  if (d.startsWith("0020")) d = d.slice(4);
  else if (d.startsWith("20") && d.length > 11) d = d.slice(2);
  if (d.length === 10 && d.startsWith("1")) d = `0${d}`;
  return d.slice(0, 11);
}
export const isValidEgyptianPhone = (raw: string) =>
  /^01[0125]\d{8}$/.test(normalizeEgyptianPhone(raw));
export const operatorOf = (raw: string) => OPERATORS[normalizeEgyptianPhone(raw).slice(0, 3)] ?? null;
export const formatEgyptianPhone = (raw: string) => {
  const d = normalizeEgyptianPhone(raw);
  return [d.slice(0, 4), d.slice(4, 7), d.slice(7)].filter(Boolean).join(" ");
};
export const toInternational = (raw: string) => `+20${normalizeEgyptianPhone(raw).slice(1)}`;

/* -------------------------------------------------------------------- money */
export const CURRENCIES = [
  { code: "EGP", en: "Egyptian pound", ar: "جنيه مصري", symbol: "ج.م" },
  { code: "SAR", en: "Saudi riyal", ar: "ريال سعودي", symbol: "ر.س" },
  { code: "AED", en: "UAE dirham", ar: "درهم إماراتي", symbol: "د.إ" },
  { code: "KWD", en: "Kuwaiti dinar", ar: "دينار كويتي", symbol: "د.ك" },
  { code: "USD", en: "US dollar", ar: "دولار أمريكي", symbol: "$" },
] as const;
export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

/** Arabic amount-in-words for the integer part (0 … 999,999,999) — invoice style. */
export function amountInWordsAr(n: number): string {
  const ones = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة",
    "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر",
    "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
  const tens = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
  const hundreds = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];
  const under1000 = (x: number): string => {
    const parts: string[] = [];
    if (x >= 100) parts.push(hundreds[Math.floor(x / 100)]);
    const rest = x % 100;
    if (rest >= 20) {
      const o = rest % 10;
      parts.push(o ? `${ones[o]} و${tens[Math.floor(rest / 10)]}` : tens[Math.floor(rest / 10)]);
    } else if (rest > 0) parts.push(ones[rest]);
    return parts.join(" و");
  };
  const scale = (x: number, one: string, two: string, few: string, many: string) => {
    if (x === 1) return one;
    if (x === 2) return two;
    if (x >= 3 && x <= 10) return `${under1000(x)} ${few}`;
    return `${under1000(x)} ${many}`;
  };
  const int = Math.floor(Math.abs(n));
  if (int === 0) return "صفر";
  const parts: string[] = [];
  const millions = Math.floor(int / 1_000_000);
  const thousands = Math.floor((int % 1_000_000) / 1000);
  const rest = int % 1000;
  if (millions) parts.push(scale(millions, "مليون", "مليونان", "ملايين", "مليونًا"));
  if (thousands) parts.push(scale(thousands, "ألف", "ألفان", "آلاف", "ألفًا"));
  if (rest) parts.push(under1000(rest));
  return parts.join(" و");
}
export const parseAmount = (raw: string): number | null => {
  const cleaned = raw
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[٬,]/g, "").replace("٫", ".").replace(/[^\d.-]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === ".") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
};

/* ---------------------------------------------------------------- demo data */
export interface OrderRow {
  id: string; customer: string; phone: string; city: string;
  total: number; status: StatusKey; date: string; items: number; channel: string;
}
export const DEMO_ORDERS: OrderRow[] = [
  { id: "ORD-1042", customer: "أحمد الشاذلي", phone: "0100 123 4567", city: "القاهرة", total: 4850, status: "paid", date: "2026-12-15", items: 3, channel: "المتجر" },
  { id: "ORD-1041", customer: "سارة محمود", phone: "0111 987 6543", city: "الجيزة", total: 1290, status: "pending", date: "2026-12-15", items: 1, channel: "واتساب" },
  { id: "ORD-1040", customer: "محمود عبد الرحمن", phone: "0122 555 0184", city: "الإسكندرية", total: 12750, status: "processing", date: "2026-12-14", items: 8, channel: "المتجر" },
  { id: "ORD-1039", customer: "نورهان خالد", phone: "0155 321 7788", city: "المنصورة", total: 640, status: "overdue", date: "2026-12-12", items: 2, channel: "انستجرام" },
  { id: "ORD-1038", customer: "كريم سامي", phone: "0109 876 1122", city: "طنطا", total: 3320, status: "shipped", date: "2026-12-13", items: 4, channel: "المتجر" },
  { id: "ORD-1037", customer: "هبة الله مصطفى", phone: "0114 222 9900", city: "أسيوط", total: 2100, status: "partial", date: "2026-12-11", items: 2, channel: "واتساب" },
  { id: "ORD-1036", customer: "عمر فاروق", phone: "0127 654 3321", city: "القاهرة", total: 899, status: "delivered", date: "2026-12-10", items: 1, channel: "المتجر" },
  { id: "ORD-1035", customer: "ريم أشرف", phone: "0106 111 4455", city: "الزقازيق", total: 5640, status: "paid", date: "2026-12-10", items: 5, channel: "انستجرام" },
  { id: "ORD-1034", customer: "يوسف ناصر", phone: "0150 999 8877", city: "الإسماعيلية", total: 1750, status: "cancelled", date: "2026-12-09", items: 2, channel: "المتجر" },
  { id: "ORD-1033", customer: "منى حسان", phone: "0112 333 2211", city: "بنها", total: 980, status: "new", date: "2026-12-16", items: 1, channel: "واتساب" },
  { id: "ORD-1032", customer: "طارق عزيز", phone: "0103 777 6655", city: "الفيوم", total: 7410, status: "processing", date: "2026-12-14", items: 6, channel: "المتجر" },
  { id: "ORD-1031", customer: "دينا وليد", phone: "0128 444 1100", city: "بورسعيد", total: 2600, status: "paid", date: "2026-12-08", items: 3, channel: "انستجرام" },
];

/* ------------------------------------------------------------ a11y helpers */
/** Localised percent: ١٢٪ in Arabic, 12% in English. */
export const fmtPct = (v: number, lang: Lang = "ar") =>
  lang === "ar" ? `${fmtNum(v, lang)}٪` : `${fmtNum(v, lang)}%`;

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
let scrollLocks = 0;
/**
 * Modal/drawer/palette behaviour: lock body scroll (counted, so stacked
 * overlays don't unlock each other), move focus inside, trap Tab, close on
 * Escape, and restore focus to the opener on close.
 */
export function useOverlay(
  open: Ref<boolean> | (() => boolean),
  close: () => void,
  root: Ref<HTMLElement | null>,
  opts: { initialFocus?: string } = {},
) {
  let opener: HTMLElement | null = null;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    if (e.key !== "Tab" || !root.value) return;
    const items = [...root.value.querySelectorAll<HTMLElement>(FOCUSABLE)]
      .filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  watch(open, (o) => {
    if (o) {
      opener = document.activeElement as HTMLElement | null;
      scrollLocks++;
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", onKey, true);
      requestAnimationFrame(() => {
        const target = (opts.initialFocus
          ? root.value?.querySelector<HTMLElement>(opts.initialFocus)
          : null) ?? root.value?.querySelector<HTMLElement>(FOCUSABLE) ?? root.value;
        target?.focus();
      });
    } else {
      scrollLocks = Math.max(0, scrollLocks - 1);
      if (!scrollLocks) document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey, true);
      opener?.focus?.();
      opener = null;
    }
  });
  onBeforeUnmount(() => {
    document.removeEventListener("keydown", onKey, true);
    if (typeof open === "function" ? open() : open.value) {
      scrollLocks = Math.max(0, scrollLocks - 1);
      if (!scrollLocks) document.body.style.overflow = "";
    }
  });
}

/** Open a popover upward when there isn't room below (menus, calendars). */
export function popoverOpensUp(el: HTMLElement | null, needed = 300): boolean {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return window.innerHeight - r.bottom < needed && r.top > needed;
}
