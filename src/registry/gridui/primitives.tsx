/**
 * @gridui
 * name: primitives
 * title: Primitives & design tokens
 * titleAr: الأساسيات ومتغيرات التصميم
 * description: Shared foundation for every GridUI block: --gui-* theme tokens (bridged to host --paper/--surface/--primary/--action themes), Button/Card/Field/Input/Checkbox/Switch/Avatar, Dropdown, Modal, Drawer, toasts, loading/empty/error states, formatting and CSV helpers. Arabic RTL and English.
 * type: registry:ui
 * dependencies: lucide-react
 * registryDependencies:
 * categories: foundation
 */
import {
  cloneElement, isValidElement, useCallback, useEffect, useId, useRef, useState,
  type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes,
  type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from "react";
import { AlertTriangle, Check, ChevronDown, Inbox, Loader2, RotateCcw, X } from "lucide-react";

/* ------------------------------------------------------------------ types */
export type Lang = "ar" | "en";
export type Dir = "rtl" | "ltr";
export type AsyncState = "ready" | "loading" | "empty" | "error";
export interface GuiCommonProps {
  /** UI language. Arabic is the default — this library is Arabic-first. */
  lang?: Lang;
  /** Alias for `lang` (matches extras/pages convention). */
  locale?: Lang;
  /** Override text direction. Defaults to rtl for ar, ltr for en. */
  dir?: Dir;
  className?: string;
}
export const dirFor = (lang: Lang, dir?: Dir): Dir => dir ?? (lang === "ar" ? "rtl" : "ltr");
export const t = (lang: Lang, en: string, ar: string) => (lang === "ar" ? ar : en);
export const cn = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(" ");
export const uid = () => Math.random().toString(36).slice(2, 9);

/* --------------------------------------------------------------- formatting */
/**
 * Numeral policy (one system everywhere): Arabic text, Western digits
 * (0-9) — the digits Egyptian users type, read on phones, and see in
 * prices. `ar-EG-u-nu-latn` keeps Arabic month/currency/relative words
 * while forcing Latin digits, so 980 ج.م. never mixes with ٩٨٠ in the
 * same screen. Parsers still accept Eastern digits on input.
 */
export const fmtNum = (v: number, lang: Lang = "ar") =>
  new Intl.NumberFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(v);
export const fmtMoney = (v: number, lang: Lang = "ar", currency = "EGP", digits = 0) =>
  new Intl.NumberFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(v);
export const fmtDate = (d: Date | string, lang: Lang = "ar", opts?: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB",
    opts ?? { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));
export function relTime(d: Date | string, lang: Lang = "ar") {
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en", { numeric: "auto" });
  if (Math.abs(s) < 60) return rtf.format(-s, "second");
  if (Math.abs(s) < 3600) return rtf.format(-Math.round(s / 60), "minute");
  if (Math.abs(s) < 86400) return rtf.format(-Math.round(s / 3600), "hour");
  if (Math.abs(s) < 86400 * 30) return rtf.format(-Math.round(s / 86400), "day");
  return fmtDate(d, lang);
}
export const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export const hueFrom = (seed: string) => {
  let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 360; return h;
};

/* ------------------------------------------------------------------- files */
export function download(filename: string, content: string, mime = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob(["\uFEFF" + content], { type: mime }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 800);
}
export const toCsv = (rows: Array<Record<string, unknown>>) => {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  // Neutralise spreadsheet formula injection (=, +, -, @, tab/CR prefixes).
  const esc = (v: unknown) => {
    const raw = String(v ?? "");
    const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return [keys.map(esc).join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\r\n");
};
/** Small RFC-4180-ish CSV parser: quoted cells, embedded commas/newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = "", quoted = false;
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

/* ------------------------------------------------------------------- hooks */
export function useControllable<T>(value: T | undefined, fallback: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState(fallback);
  const current = value !== undefined ? value : inner;
  const set = useCallback((v: T | ((p: T) => T)) => {
    const next = typeof v === "function" ? (v as (p: T) => T)(current) : v;
    if (value === undefined) setInner(next);
    onChange?.(next);
  }, [current, value, onChange]);
  return [current, set] as const;
}
export function useDebounce<T>(value: T, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => { const id = setTimeout(() => setV(value), ms); return () => clearTimeout(id); }, [value, ms]);
  return v;
}
export function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const onFocus = (e: FocusEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open, close]);
  return ref;
}

/* ------------------------------------------------------------- design CSS */
/**
 * GridUI design tokens. Every colour/radius/shadow is a --gui-* variable so a
 * host app can re-theme by setting them on :root or any ancestor. Defaults are
 * declared with :where() (zero specificity) so host definitions always win.
 * Themes: pure («الأبيض النقي») is the default identity. Set data-theme="pure|figma-kit|figma-karoon|figma-counter|warm|dark" on <html> (Figma designs, CC BY 4.0, see README), or data-gui-theme on any ancestor.
 */
export const GUI_CSS = `
:where(:root){
  --gui-bg:var(--paper,#f8fafc); --gui-surface:var(--surface,#ffffff); --gui-surface-2:var(--surface-2,#eef2f7); --gui-ink:var(--ink,#0f172a);
  --gui-muted:var(--muted,#475569); --gui-faint:#52637a; --gui-line:var(--line,#d7e0ec); --gui-line-strong:#a8bcd4;
  --gui-brand:var(--primary,#2563eb); --gui-brand-strong:#1d4ed8; --gui-brand-ink:var(--primary-ink,#ffffff);
  --gui-brand-soft:var(--primary-soft,#eff6ff); --gui-accent:var(--action,#2563eb); --gui-accent-soft:var(--gold-soft,#eff6ff); --gui-accent-ink:var(--action-ink,#ffffff);
  --gui-accent-strong:color-mix(in srgb,var(--gui-accent) 68%,black); --gui-control-line:color-mix(in srgb,var(--gui-line-strong) 72%,var(--gui-muted));
  --gui-danger:#c62828; --gui-danger-soft:#fdecec; --gui-success:#136c36; --gui-success-soft:#e4f5e9;
  --gui-warning:#a34d08; --gui-warning-soft:#fdf0dc; --gui-info:#0369a1; --gui-info-soft:#e3f1f9;
  --gui-radius:min(var(--radius-lg,1rem),1.25rem); --gui-radius-sm:min(var(--radius-md,.65rem),1rem); --gui-radius-menu:min(var(--radius-lg,1rem),1rem); --gui-radius-modal:min(var(--radius-xl,1.25rem),1.5rem); --gui-radius-input:min(var(--radius-md,.65rem),.875rem); --gui-radius-item:min(var(--radius-sm,.5rem),.625rem); --gui-btn-radius:var(--btn-radius,999px);
  --gui-shadow:var(--shadow-card,0 1px 2px rgb(23 53 44/.05),0 10px 30px -12px rgb(23 53 44/.16));
  --gui-shadow-lg:var(--shadow-lift,0 24px 60px -16px rgb(23 53 44/.32));
  --gui-ring:0 0 0 3px color-mix(in srgb,var(--gui-brand) 30%,transparent);
  --gui-font:inherit;
}
:where([data-gui-theme="dark"]){
  --gui-bg:#101613; --gui-surface:#1a211d; --gui-surface-2:#212a25; --gui-ink:#eef5ef;
  --gui-muted:#9db3a8; --gui-faint:#8aa294; --gui-line:#2b3831; --gui-line-strong:#3a4a41;
  --gui-brand:#2fbf8f; --gui-brand-strong:#34d399; --gui-brand-ink:#052e20; --gui-brand-soft:#173a2d;
  --gui-accent:#f5b544; --gui-accent-soft:#3a2c10; --gui-danger:#f87171; --gui-danger-soft:#3d1a1a;
  --gui-success:#4ade80; --gui-success-soft:#16301f; --gui-warning:#fbbf24; --gui-warning-soft:#3a2c10;
  --gui-info:#38bdf8; --gui-info-soft:#12303f;
  --gui-shadow:0 1px 2px rgb(0 0 0/.4),0 12px 32px -12px rgb(0 0 0/.55);
  --gui-shadow-lg:0 28px 64px -16px rgb(0 0 0/.7);
}
:where([data-gui-theme="violet"]){
  --gui-bg:#f4f1ff; --gui-surface:#ffffff; --gui-surface-2:#f7f4ff; --gui-ink:#2a2145;
  --gui-muted:#5d5680; --gui-faint:#6f6890; --gui-line:#e3dcff; --gui-line-strong:#cfc2f7;
  --gui-brand:#6d28d9; --gui-brand-strong:#5b21b6; --gui-brand-soft:#ede9fe;
  --gui-accent:#db2777; --gui-accent-soft:#fce7f3;
}
:where([data-gui-theme="ocean"]){
  --gui-bg:#eef7fb; --gui-surface:#ffffff; --gui-surface-2:#f2f9fc; --gui-ink:#0c2d3d;
  --gui-muted:#4a6878; --gui-faint:#5d7c8c; --gui-line:#d3e7f2; --gui-line-strong:#b3d4e8;
  --gui-brand:#0369a1; --gui-brand-strong:#075985; --gui-brand-soft:#e0f2fe;
  --gui-accent:#ea580c; --gui-accent-soft:#ffedd5;
}
.gui-root{min-width:0;max-width:100%;color:var(--gui-ink);font-family:var(--gui-font);font-size:.9375rem;line-height:1.55;-webkit-font-smoothing:antialiased}
.gui-root *,.gui-root *::before,.gui-root *::after{box-sizing:border-box}
.gui-root :focus-visible{outline:2px solid var(--gui-brand);outline-offset:2px}
.gui-root .gui-input:focus-visible{outline:none}
.gui-root .gui-input :focus-visible{outline:none;box-shadow:none}
.gui-bidi{unicode-bidi:plaintext}
.gui-num{font-variant-numeric:tabular-nums;letter-spacing:-.01em;unicode-bidi:isolate;white-space:nowrap}
.gui-ltr{direction:ltr;unicode-bidi:isolate}
.gui-muted{color:var(--gui-muted)} .gui-faint{color:var(--gui-faint)}
.gui-card{min-width:0;max-width:100%;background:var(--gui-surface);border:1px solid var(--gui-line);border-radius:var(--gui-radius);box-shadow:var(--gui-shadow)}
.gui-inset{background:var(--gui-surface-2);border:1px solid var(--gui-line);border-radius:var(--gui-radius-sm)}
.gui-divider{height:1px;background:var(--gui-line);border:0;margin:0}
.gui-eyebrow{font-size:.75rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--gui-muted);line-height:1.5}
[dir="rtl"] .gui-eyebrow{letter-spacing:0}
.gui-btn{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;border:1px solid transparent;
  border-radius:var(--gui-btn-radius,999px);padding:.55rem 1.1rem;font:inherit;font-weight:700;font-size:.875rem;line-height:1.35;
  cursor:pointer;white-space:nowrap;min-height:2.75rem;transition:box-shadow .15s ease,background .15s ease,border-color .15s ease,opacity .15s ease}
.gui-btn:active:not(:disabled){transform:scale(.98)}
.gui-btn:disabled{opacity:.55;cursor:not-allowed;filter:saturate(.3);box-shadow:none}
.gui-btn[data-loading="true"]{opacity:.75;cursor:progress}
.gui-btn-sm{padding:.4rem .85rem;font-size:.8125rem;min-height:2.5rem} .gui-btn-lg{padding:.8rem 1.6rem;font-size:.95rem;min-height:3.25rem}
.gui-btn-primary{background:var(--gui-brand);color:var(--gui-brand-ink);
  box-shadow:0 1px 2px rgb(15 23 42/.08),0 6px 16px -8px color-mix(in srgb,var(--gui-brand) 65%,transparent)}
.gui-btn-primary:hover:not(:disabled){background:var(--gui-brand-strong)}
.gui-btn-accent{background:color-mix(in srgb,var(--gui-accent) 76%,black);color:var(--gui-accent-ink);
  box-shadow:0 1px 2px rgb(15 23 42/.08),0 6px 16px -8px color-mix(in srgb,var(--gui-accent) 70%,transparent)}
.gui-btn-accent:hover:not(:disabled){background:color-mix(in srgb,var(--gui-accent) 66%,black)}
.gui-btn-ghost{background:var(--gui-surface);color:var(--gui-ink);border-color:var(--gui-line-strong)}
.gui-btn-ghost:hover:not(:disabled){border-color:var(--gui-line-strong);background:var(--gui-surface-2)}
.gui-btn-soft{background:var(--gui-brand-soft);color:var(--gui-brand-strong)}
.gui-btn-soft:hover:not(:disabled){background:color-mix(in srgb,var(--gui-brand-soft) 70%,var(--gui-brand) 14%)}
.gui-btn-danger{background:var(--gui-danger);color:#fff;box-shadow:0 1px 2px rgb(15 23 42/.08),0 6px 16px -8px color-mix(in srgb,var(--gui-danger) 65%,transparent)}
.gui-btn-danger:hover:not(:disabled){background:color-mix(in srgb,var(--gui-danger) 86%,black)}
.gui-btn-danger-soft{background:var(--gui-danger-soft);color:var(--gui-danger)}
.gui-btn-quiet{background:transparent;color:var(--gui-muted);padding-inline:.6rem}
.gui-btn-quiet:hover:not(:disabled){color:var(--gui-ink);background:var(--gui-surface-2)}
.gui-icon-btn{display:inline-grid;place-items:center;width:2.75rem;height:2.75rem;border-radius:min(var(--gui-btn-radius,.7rem),.8rem);flex:none;border:1px solid transparent;
  background:transparent;color:var(--gui-muted);cursor:pointer;transition:all .15s ease;flex:none}
.gui-icon-btn:hover:not(:disabled){background:var(--gui-surface-2);color:var(--gui-ink);border-color:var(--gui-line)}
.gui-icon-btn:disabled{opacity:.4;cursor:not-allowed}
.gui-input{width:100%;border:1.5px solid var(--gui-control-line,var(--gui-line-strong));background:var(--gui-surface);color:var(--gui-ink);
  border-radius:var(--gui-radius-input,.875rem);padding:.58rem .9rem;font:inherit;font-size:1rem;line-height:1.45;min-height:2.875rem;max-width:100%;transition:border-color .15s ease,box-shadow .15s ease}
.gui-input::placeholder{color:var(--gui-faint)}
.gui-input:hover:not(:disabled):not(:focus){border-color:var(--gui-muted)}
.gui-input:focus{outline:none;border-color:var(--gui-brand);box-shadow:0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)}
.gui-input:disabled{opacity:.55;cursor:not-allowed;background:var(--gui-surface-2)}
input.gui-input:read-only:not(:disabled),textarea.gui-input:read-only:not(:disabled){background:var(--gui-surface-2)}
.gui-input[aria-invalid="true"]{border-color:var(--gui-danger)}
.gui-input[aria-invalid="true"]:focus{box-shadow:0 0 0 3px color-mix(in srgb,var(--gui-danger) 28%,transparent)}
.gui-root select.gui-input{appearance:none;padding-inline-end:2.2rem;cursor:pointer;background-color:var(--gui-surface);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236b7a72' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right .7rem center}
[dir="rtl"] .gui-root select.gui-input{background-position:left .7rem center}
textarea.gui-input{resize:vertical;min-height:5.5rem;border-radius:var(--gui-radius-input,.875rem)}
.gui-chip{display:inline-flex;align-items:center;gap:.45rem;border-radius:999px;padding:.42rem .85rem;font:inherit;
  font-size:.8125rem;font-weight:700;border:1.5px solid var(--gui-line-strong);background:var(--gui-surface);color:var(--gui-muted);
  cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease;white-space:nowrap;min-height:2.5rem;line-height:1.4}
.gui-chip:hover{border-color:var(--gui-muted);color:var(--gui-ink)}
.gui-chip:active{transform:scale(.98)}
.gui-chip[data-active="true"]{background:var(--gui-brand);border-color:var(--gui-brand);color:var(--gui-brand-ink);
  box-shadow:0 4px 12px -6px color-mix(in srgb,var(--gui-brand) 70%,transparent)}
.gui-chip .gui-count{background:color-mix(in srgb,currentColor 16%,transparent);border-radius:999px;padding:.05rem .5rem;font-size:.75rem;font-weight:800}
.gui-tag{display:inline-flex;align-items:center;gap:.35rem;border-radius:999px;padding:.22rem .6rem;font-size:.75rem;line-height:1.45;
  font-weight:700;background:var(--gui-surface-2);border:1px solid var(--gui-line);color:var(--gui-muted);white-space:nowrap}
.gui-check{appearance:none;width:1.375rem;height:1.375rem;flex:none;border:1.5px solid var(--gui-control-line,var(--gui-line-strong));border-radius:.4rem;
  background:var(--gui-surface);cursor:pointer;display:inline-grid;place-items:center;transition:all .15s ease;margin:0}
.gui-check:hover:not(:disabled){border-color:var(--gui-brand)}
.gui-check:checked,.gui-check:indeterminate{background:var(--gui-brand);border-color:var(--gui-brand)}
.gui-check:checked::after{content:"";width:.7rem;height:.7rem;background:var(--gui-brand-ink);
  clip-path:polygon(14% 44%,0 65%,50% 100%,100% 16%,80% 0%,43% 62%)}
.gui-check:indeterminate::after{content:"";width:.6rem;height:.14rem;border-radius:2px;background:var(--gui-brand-ink)}
.gui-switch{position:relative;display:inline-block;width:3rem;height:1.75rem;flex:none;border-radius:999px;border:0;cursor:pointer;
  background:color-mix(in srgb,var(--gui-line-strong) 55%,var(--gui-muted));box-shadow:inset 0 1px 3px rgb(0 0 0/.18);transition:background .2s ease;padding:0}
.gui-switch::after{content:"";position:absolute;top:.2rem;inset-inline-start:.2rem;width:1.15rem;height:1.15rem;border-radius:50%;
  background:#fff;box-shadow:0 2px 6px rgb(0 0 0/.25);transition:transform .22s cubic-bezier(.34,1.56,.64,1)}
.gui-switch::after{width:1.35rem;height:1.35rem}
.gui-switch[aria-checked="true"],.gui-switch[data-checked="true"]{background:var(--gui-brand)}
.gui-switch[aria-checked="true"]::after,.gui-switch[data-checked="true"]::after{transform:translateX(1.25rem)}
[dir="rtl"] .gui-switch[aria-checked="true"]::after,[dir="rtl"] .gui-switch[data-checked="true"]::after{transform:translateX(-1.25rem)}
.gui-switch:disabled{opacity:.5;cursor:not-allowed}
.gui-check:disabled{opacity:.5;cursor:not-allowed}
.gui-check:focus-visible{outline:2px solid var(--gui-brand);outline-offset:2px}
.gui-avatar{display:inline-grid;place-items:center;border-radius:50%;font-weight:800;flex:none;color:#fff;
  box-shadow:inset 0 0 0 2px rgb(255 255 255/.35)}
.gui-avatar-stack .gui-avatar{box-shadow:0 0 0 2px var(--gui-surface)}
.gui-progress{height:.5rem;border-radius:999px;background:color-mix(in srgb,var(--gui-line-strong) 45%,var(--gui-surface-2));overflow:hidden}
.gui-progress>i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--gui-brand),color-mix(in srgb,var(--gui-brand) 55%,var(--gui-accent)));
  transition:width .6s cubic-bezier(.22,1,.36,1)}
.gui-table{width:100%;border-collapse:separate;border-spacing:0;font-size:.9375rem}
.gui-table th{text-align:start;font-size:.75rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;
  color:var(--gui-muted);padding:.4rem 1rem;border-bottom:1.5px solid var(--gui-line-strong);background:var(--gui-surface-2);white-space:nowrap}
[dir="rtl"] .gui-table th{letter-spacing:0}
.gui-table thead th{position:sticky;top:0;z-index:2}
.gui-table td{padding:.9rem 1rem;border-bottom:1px solid var(--gui-line);vertical-align:middle;line-height:1.55}
.gui-table tbody tr{transition:background .13s ease}
.gui-table tbody tr:hover{background:color-mix(in srgb,var(--gui-brand) 5%,var(--gui-surface))}
.gui-table tbody tr:focus-visible{outline:2px solid var(--gui-brand);outline-offset:-2px}
.gui-table tbody tr[data-selected="true"]{background:var(--gui-brand-soft);box-shadow:inset .25rem 0 0 var(--gui-brand)}
[dir="rtl"] .gui-table tbody tr[data-selected="true"]{box-shadow:inset -.25rem 0 0 var(--gui-brand)}
.gui-table tbody tr:last-child td{border-bottom:0}
.gui-menu{position:absolute;z-index:60;min-width:14rem;max-width:calc(100vw - 2rem);background:var(--gui-surface);border:1px solid var(--gui-line);
  border-radius:var(--gui-radius-menu,1rem);box-shadow:var(--gui-shadow-lg);padding:.35rem;animation:gui-pop .18s cubic-bezier(.22,1,.36,1) both}
.gui-menu-item{display:flex;align-items:center;gap:.6rem;width:100%;text-align:start;border:0;background:transparent;
  font:inherit;font-size:.9375rem;font-weight:600;color:var(--gui-ink);padding:.55rem .7rem;border-radius:.6rem;cursor:pointer;min-height:2.75rem;line-height:1.45}
.gui-menu-item:hover:not(:disabled),.gui-menu-item[data-highlighted="true"]{background:color-mix(in srgb,var(--gui-brand) 9%,var(--gui-surface))}
.gui-menu-item:disabled{opacity:.45;cursor:not-allowed}
.gui-menu-item[data-danger="true"]{color:var(--gui-danger)}
.gui-menu-item[data-danger="true"]:hover{background:var(--gui-danger-soft)}
.gui-overlay{position:fixed;inset:0;z-index:80;background:rgb(18 32 26/.48);backdrop-filter:blur(3px);
  display:grid;place-items:center;padding:1rem;animation:gui-fade .2s ease both}
.gui-modal{background:var(--gui-surface);border:1px solid var(--gui-line);border-radius:var(--gui-radius-modal,1.25rem);box-shadow:var(--gui-shadow-lg);
  width:100%;max-height:calc(100dvh - 2rem);overflow:auto;animation:gui-rise .32s cubic-bezier(.22,1,.36,1) both}
.gui-drawer-wrap{position:fixed;inset:0;z-index:80;background:rgb(18 32 26/.48);backdrop-filter:blur(3px);animation:gui-fade .2s ease both}
.gui-drawer{position:absolute;top:0;bottom:0;inset-inline-end:0;width:min(30rem,94vw);background:var(--gui-surface);
  border-inline-start:1px solid var(--gui-line);box-shadow:var(--gui-shadow-lg);overflow:auto;
  animation:gui-slide-in .34s cubic-bezier(.22,1,.36,1) both}
@keyframes gui-slide-in{from{transform:translateX(2.5rem);opacity:0}to{transform:none;opacity:1}}
[dir="rtl"] .gui-drawer{animation-name:gui-slide-in-rtl}
@keyframes gui-slide-in-rtl{from{transform:translateX(-2.5rem);opacity:0}to{transform:none;opacity:1}}
.gui-day:hover:not(:disabled){background:var(--gui-surface-2)}
.gui-skeleton{border-radius:.6rem;background:linear-gradient(100deg,color-mix(in srgb,var(--gui-line) 55%,var(--gui-surface-2)) 40%,var(--gui-surface-2) 50%,color-mix(in srgb,var(--gui-line) 55%,var(--gui-surface-2)) 60%);
  background-size:200% 100%;animation:gui-shimmer 1.35s infinite}
.gui-kbd{font-family:ui-monospace,monospace;font-size:.75rem;font-weight:700;background:var(--gui-surface-2);
  border:1px solid var(--gui-line);border-bottom-width:2px;border-radius:.35rem;padding:.08rem .38rem;color:var(--gui-muted)}
.gui-dot{width:.55rem;height:.55rem;border-radius:50%;flex:none}
.gui-dot-pulse{animation:gui-pulse 1.8s ease-in-out infinite}
.gui-scroll{overflow:auto;scrollbar-width:thin;scrollbar-color:var(--gui-line-strong) transparent}
.gui-scroll::-webkit-scrollbar{width:8px;height:8px}
.gui-scroll::-webkit-scrollbar-thumb{background:var(--gui-line-strong);border-radius:99px}
@keyframes gui-rise{from{opacity:0;transform:translateY(14px) scale(.99)}to{opacity:1;transform:none}}
@keyframes gui-pop{from{opacity:0;transform:translateY(-4px) scale(.97)}to{opacity:1;transform:none}}
@keyframes gui-fade{from{opacity:0}to{opacity:1}}
@keyframes gui-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
@keyframes gui-pulse{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,currentColor 45%,transparent)}55%{box-shadow:0 0 0 6px transparent}}
@keyframes gui-shake{10%,90%{transform:translateX(-1px)}20%,80%{transform:translateX(2px)}30%,50%,70%{transform:translateX(-4px)}40%,60%{transform:translateX(4px)}}
.gui-rise{animation:gui-rise .45s cubic-bezier(.22,1,.36,1) both}
.gui-pop{animation:gui-pop .3s cubic-bezier(.22,1,.36,1) both}
.gui-shake{animation:gui-shake .45s ease both}
.gui-spin{animation:gui-rotate .8s linear infinite}
@keyframes gui-rotate{to{transform:rotate(360deg)}}
@media (max-width:640px){.gui-overlay{place-items:end stretch;padding:0}.gui-modal{border-radius:1.25rem 1.25rem 0 0;max-height:92dvh}}
@media (pointer:coarse){.gui-btn-sm,.gui-chip,.gui-menu-item{min-height:2.75rem}}
@media (prefers-reduced-motion:reduce){.gui-root *,.gui-root *::before,.gui-root *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
.gui-root *:hover{transform:none!important}}
@media (forced-colors:active){.gui-root :focus-visible{outline:2px solid Highlight;box-shadow:none}
.gui-btn,.gui-chip,.gui-input,.gui-card{border:1px solid ButtonText}}

/* ============================================================
   Figma designs — STRUCTURAL differentiation (not a colour swap)
   Each design keeps its own geometry, density, borders, type and
   component treatment. Values are faithful reconstructions from
   each file's published modes/fonts/description (and Counter's
   public live preview); Figma token values are not public, so
   nothing here claims literal token extraction. CC BY 4.0,
   credited in README/footer.
   - figma-kit: border-first, flat, Manrope; its signature modes
     are real: data-brand = blue|indigo|violet|green|teal|orange|
     rose (7 brands) and data-shape = rounded|sharp|pill.
   - figma-karoon: RTL-native, Noto Sans Arabic, deep AA blue on a
     blue-tinted ground, compact radius, strong borders/focus,
     filled checkbox/radio/pagination/badge, LTR email/phone.
   - figma-counter: warm calm neutrals, ink primary, ONE orange
     accent used sparingly, soft large cards, mono numerals.
   ============================================================ */
[data-theme="figma-kit"]{--gui-line-strong:#b3c2d6;--gui-brand-strong:#1d4ed8;--gui-faint:#5b6b80;--chip-radius:8px;--gui-ring:0 0 0 3px color-mix(in srgb,var(--primary) 22%,transparent)}
[data-theme="figma-kit"][data-brand="indigo"]{--primary:#4f46e5;--action:#4f46e5;--gold:#4f46e5;--primary-soft:#eef2ff;--gold-soft:#eef2ff;--gui-brand-strong:#4338ca;--dot:rgb(79 70 229/.14)}
[data-theme="figma-kit"][data-brand="violet"]{--primary:#7c3aed;--action:#7c3aed;--gold:#7c3aed;--primary-soft:#f5f3ff;--gold-soft:#f5f3ff;--gui-brand-strong:#6d28d9;--dot:rgb(124 58 237/.14)}
[data-theme="figma-kit"][data-brand="green"]{--primary:#15803d;--action:#15803d;--gold:#15803d;--primary-soft:#f0fdf4;--gold-soft:#f0fdf4;--gui-brand-strong:#166534;--dot:rgb(21 128 61/.14)}
[data-theme="figma-kit"][data-brand="teal"]{--primary:#0f766e;--action:#0f766e;--gold:#0f766e;--primary-soft:#f0fdfa;--gold-soft:#f0fdfa;--gui-brand-strong:#115e59;--dot:rgb(15 118 110/.14)}
[data-theme="figma-kit"][data-brand="orange"]{--primary:#c2410c;--action:#c2410c;--gold:#c2410c;--primary-soft:#fff7ed;--gold-soft:#fff7ed;--gui-brand-strong:#9a3412;--dot:rgb(194 65 12/.14)}
[data-theme="figma-kit"][data-brand="rose"]{--primary:#be123c;--action:#be123c;--gold:#be123c;--primary-soft:#fff1f2;--gold-soft:#fff1f2;--gui-brand-strong:#9f1239;--dot:rgb(190 18 60/.14)}
[data-theme="figma-kit"][data-shape="sharp"]{--radius-sm:2px;--radius-md:3px;--radius-lg:4px;--radius-xl:6px;--btn-radius:3px;--chip-radius:3px}
[data-theme="figma-kit"][data-shape="pill"]{--radius-sm:10px;--radius-md:14px;--radius-lg:18px;--radius-xl:24px;--btn-radius:999px;--chip-radius:999px}
[data-theme="figma-karoon"]{--gui-line-strong:#7ea3d4;--gui-brand-strong:#1e3a8a;--gui-faint:#4a648c;--chip-radius:6px;--gui-ring:0 0 0 3px rgb(30 64 175/.28)}
[data-theme="figma-counter"]{--gui-line-strong:#cfc2a8;--gui-brand-strong:#292524;--gui-faint:#78716c;--chip-radius:999px;--gui-ring:0 0 0 3px rgb(194 65 12/.22)}

/* «الأبيض النقي» (pure) — default identity: white ground, ink,
   violet primary, pink only as a small gradient touch, soft
   surfaces, 20px cards, pill buttons, ink-active chips/tabs. */
[data-theme="pure"]{--gui-bg:#FFFFFF;--gui-surface:#FFFFFF;--gui-surface-2:#F6F6FA;--gui-ink:#16161D;--gui-muted:#6E6E7E;--gui-faint:#8A8A99;--gui-line:#E9E9F0;--gui-line-strong:#D8D8E4;--gui-brand:#5B4BDB;--gui-brand-strong:#4A3BC4;--gui-brand-ink:#FFFFFF;--gui-brand-soft:#ECE9FF;--gui-accent:#5B4BDB;--gui-accent-soft:#FAE7F2;--gui-accent-ink:#FFFFFF;--gui-radius:20px;--gui-radius-sm:14px;--gui-radius-menu:16px;--gui-radius-modal:20px;--gui-radius-input:12px;--gui-radius-item:11px;--gui-btn-radius:999px;--chip-radius:999px;--gui-shadow:0 1px 2px rgb(22 22 29/.04),0 16px 40px -24px rgb(60 50 140/.18);--gui-shadow-lg:0 24px 70px rgb(60 50 140/.13);--gui-ring:0 0 0 3px rgb(91 75 219/.22)}
[data-theme="pure"] .gui-root{font-size:.96875rem;line-height:1.65}
[data-theme="pure"] .gui-btn{border-radius:999px;padding:.65rem 1.35rem;box-shadow:none}
[data-theme="pure"] .gui-btn-primary,[data-theme="pure"] .gui-btn-accent{background:var(--gui-brand);color:#FFFFFF;box-shadow:0 10px 24px -12px rgb(91 75 219/.55)}
[data-theme="pure"] .gui-btn-primary:hover:not(:disabled),[data-theme="pure"] .gui-btn-accent:hover:not(:disabled){background:var(--gui-brand-strong)}
[data-theme="pure"] .gui-btn-ghost{background:transparent;border-color:var(--gui-line);color:var(--gui-ink)}
[data-theme="pure"] .gui-btn-ghost:hover:not(:disabled){border-color:var(--gui-brand);color:var(--gui-brand);background:transparent}
[data-theme="pure"] .gui-btn-soft{background:var(--gui-brand-soft);color:var(--gui-brand)}
[data-theme="pure"] .gui-card{border-radius:20px;border-color:var(--gui-line);box-shadow:var(--gui-shadow)}
[data-theme="pure"] .gui-inset{background:var(--gui-surface-2);border-color:transparent;border-radius:14px}
[data-theme="pure"] .gui-menu{border-radius:16px}
[data-theme="pure"] .gui-modal{border-radius:20px}
[data-theme="pure"] .gui-input{border-width:1px;border-color:var(--gui-line);background:#FFFFFF;border-radius:12px;padding:.65rem .95rem}
[data-theme="pure"] .gui-input:focus{border-color:var(--gui-brand);box-shadow:0 0 0 3px rgb(91 75 219/.18)}
[data-theme="pure"] .gui-chip{border-radius:999px;border-width:1px;border-color:var(--gui-line);background:#FFFFFF;color:var(--gui-muted);padding:.5rem 1rem}
[data-theme="pure"] .gui-chip[data-active="true"]{background:var(--gui-ink);border-color:var(--gui-ink);color:#FFFFFF;box-shadow:none}
[data-theme="pure"] .gui-tag{background:var(--gui-surface-2);border-color:transparent;color:var(--gui-muted)}
[data-theme="pure"] .gui-badge{border-radius:999px}
[data-theme="pure"] .gui-check{border-radius:6px;border-color:var(--gui-line-strong)}
[data-theme="pure"] .gui-check:checked,[data-theme="pure"] .gui-check:indeterminate{background:var(--gui-brand);border-color:var(--gui-brand)}
[data-theme="pure"] .gui-table th{background:var(--gui-surface-2);color:var(--gui-muted);border-bottom:1px solid var(--gui-line);padding:.75rem 1.1rem}
[data-theme="pure"] .gui-table td{padding:.95rem 1.1rem;border-bottom-color:var(--gui-line)}
[data-theme="pure"] .gui-table tbody tr:hover{background:#FAFAFC}
[data-theme="pure"] .gui-page-btn{border-radius:10px;border:1px solid var(--gui-line);background:#FFFFFF}
[data-theme="pure"] .gui-page-btn[aria-current="page"]{background:var(--gui-brand);border-color:var(--gui-brand);color:#FFFFFF}
[data-theme="pure"] .gui-progress>i{background:linear-gradient(90deg,#5B4BDB,#D64BA0)}

/* Type + density */
[data-theme="figma-kit"] .gui-root{font-size:.9375rem;line-height:1.55}
[data-theme="figma-karoon"] .gui-root{font-size:.9rem;line-height:1.65}
[data-theme="figma-counter"] .gui-root{font-size:.95rem;line-height:1.6}
html[lang="en"][data-theme="figma-kit"] h1,html[lang="en"][data-theme="figma-kit"] h2{letter-spacing:-.025em}
html[lang="en"][data-theme="figma-counter"] h1,html[lang="en"][data-theme="figma-counter"] h2{letter-spacing:-.015em}
[data-theme="figma-counter"] .gui-num,[data-theme="figma-counter"] .gui-stat-value{font-family:"Geist Mono","JetBrains Mono",ui-monospace,SFMono-Regular,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.02em}

/* Buttons: kit flat border-first · karoon filled compact · counter ink pill */
[data-theme="figma-kit"] .gui-btn{box-shadow:none;border-width:1px}
[data-theme="figma-kit"] .gui-btn-primary,[data-theme="figma-kit"] .gui-btn-accent{background:var(--primary)}
[data-theme="figma-kit"] .gui-btn-primary:hover:not(:disabled),[data-theme="figma-kit"] .gui-btn-accent:hover:not(:disabled){background:var(--gui-brand-strong)}
[data-theme="figma-kit"] .gui-btn-ghost{border-color:var(--gui-line-strong)}
[data-theme="figma-karoon"] .gui-btn{border-width:1.5px;padding:.5rem .95rem;box-shadow:none}
[data-theme="figma-karoon"] .gui-btn-primary,[data-theme="figma-karoon"] .gui-btn-accent{background:var(--primary);border-color:var(--gui-brand-strong)}
[data-theme="figma-karoon"] .gui-btn-ghost{border-color:var(--gui-line-strong);color:var(--gui-brand-strong)}
[data-theme="figma-karoon"] .gui-btn-soft{background:var(--primary-soft);border-color:#b9cfee;color:var(--gui-brand-strong)}
[data-theme="figma-counter"] .gui-btn{box-shadow:none;padding:.6rem 1.2rem}
[data-theme="figma-counter"] .gui-btn-primary,[data-theme="figma-counter"] .gui-btn-accent{background:var(--ink);color:#fffdf8}
[data-theme="figma-counter"] .gui-btn-primary:hover:not(:disabled),[data-theme="figma-counter"] .gui-btn-accent:hover:not(:disabled){background:#292524}
[data-theme="figma-counter"] .gui-btn-ghost{border-color:var(--gui-line-strong);background:var(--surface)}
[data-theme="figma-counter"] .gui-btn-soft{background:var(--primary-soft);color:var(--ink)}

/* Cards / insets / menus / modals */
[data-theme="figma-kit"] .gui-card,[data-theme="figma-kit"] .gui-menu,[data-theme="figma-kit"] .gui-modal{box-shadow:none;border-color:var(--line)}
[data-theme="figma-kit"] .gui-inset{background:var(--surface);border-color:var(--line)}
[data-theme="figma-karoon"] .gui-card{border:1.5px solid #c3d5ef;box-shadow:0 1px 2px rgb(10 30 60/.06)}
[data-theme="figma-karoon"] .gui-inset{background:#f2f7fe;border-color:#c3d5ef}
[data-theme="figma-karoon"] .gui-menu,[data-theme="figma-karoon"] .gui-modal{border:1.5px solid #c3d5ef;border-radius:12px}
[data-theme="figma-counter"] .gui-card{border-color:var(--line);border-radius:min(var(--radius-lg,20px),20px);box-shadow:0 1px 2px rgb(28 25 23/.04),0 18px 38px -24px rgb(87 64 35/.35)}
[data-theme="figma-counter"] .gui-inset{background:var(--surface-2);border-color:transparent;border-radius:14px}
[data-theme="figma-counter"] .gui-menu{border-radius:min(var(--radius-lg,16px),16px)}
[data-theme="figma-counter"] .gui-modal{border-radius:min(var(--radius-xl,24px),24px)}

/* Fields: karoon stronger + denser, email/phone stay LTR inside RTL */
[data-theme="figma-kit"] .gui-input{border-width:1px;border-color:var(--gui-line-strong);background:var(--surface)}
[data-theme="figma-karoon"] .gui-input{border-width:1.5px;border-color:#93b2dc;padding:.5rem .8rem;background:#fff}
[data-theme="figma-karoon"] .gui-input:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgb(30 64 175/.25)}
[data-theme="figma-counter"] .gui-input{border-color:var(--gui-line-strong);background:#fffdf8;border-radius:14px;padding:.65rem .95rem}
[data-theme="figma-counter"] .gui-input:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgb(194 65 12/.18)}
[dir="rtl"] input[type="email"],[dir="rtl"] input[type="tel"],[dir="rtl"] input[type="url"]{direction:ltr;text-align:left;unicode-bidi:isolate}
[data-theme="figma-karoon"] :focus-visible{outline:3px solid rgb(30 64 175/.55);outline-offset:2px}
[data-theme="figma-counter"] :focus-visible{outline:2px solid var(--gold);outline-offset:2px}

/* Chips / tags / badges: kit squared outline · karoon filled · counter sand pill */
[data-theme="figma-kit"] .gui-chip{border-radius:var(--chip-radius);border-width:1px;box-shadow:none}
[data-theme="figma-kit"] .gui-chip[data-active="true"]{background:var(--primary);box-shadow:none}
[data-theme="figma-kit"] .gui-tag,[data-theme="figma-kit"] .gui-badge{border-radius:var(--chip-radius)}
[data-theme="figma-karoon"] .gui-chip{border-radius:6px;border-width:1.5px;border-color:#93b2dc;color:var(--gui-brand-strong);background:#fff;padding:.38rem .75rem}
[data-theme="figma-karoon"] .gui-chip[data-active="true"]{background:var(--primary);border-color:var(--gui-brand-strong);color:#fff;box-shadow:none}
[data-theme="figma-karoon"] .gui-tag{background:var(--primary-soft);border:1.5px solid #93b2dc;color:var(--gui-brand-strong);border-radius:6px}
[data-theme="figma-karoon"] .gui-badge{border-radius:6px;box-shadow:inset 0 0 0 1.5px rgb(30 64 175/.35)}
[data-theme="figma-counter"] .gui-chip{border-radius:999px;border-color:var(--gui-line-strong);background:var(--surface);color:var(--ink)}
[data-theme="figma-counter"] .gui-chip[data-active="true"]{background:var(--ink);color:#fffdf8;box-shadow:none}
[data-theme="figma-counter"] .gui-tag{background:var(--surface-2);border-color:transparent;color:var(--ink)}
[data-theme="figma-counter"] .gui-badge{border-radius:999px}

/* Checkbox / radio / switch: karoon filled and unmistakable */
[data-theme="figma-kit"] .gui-check{border-radius:min(var(--chip-radius),6px);border-width:1.5px}
[data-theme="figma-karoon"] .gui-check{width:1.35rem;height:1.35rem;border:2px solid #5b84c4;border-radius:5px;background:#fff}
[data-theme="figma-karoon"] .gui-check:checked,[data-theme="figma-karoon"] .gui-check:indeterminate{background:var(--primary);border-color:var(--gui-brand-strong)}
[data-theme="figma-karoon"] .gui-check:checked::after{width:.72rem;height:.72rem}
[data-theme="figma-counter"] .gui-check{border-radius:6px;border-color:var(--gui-line-strong)}
[data-theme="figma-counter"] .gui-check:checked{background:var(--ink);border-color:var(--ink)}
.gui-check[type="radio"]{border-radius:50%}
.gui-check[type="radio"]:checked::after{clip-path:none;width:.55rem;height:.55rem;border-radius:50%}
[data-theme="figma-karoon"] .gui-check[type="radio"]:checked{background:#fff;border-color:var(--primary)}
[data-theme="figma-karoon"] .gui-check[type="radio"]:checked::after{background:var(--primary);width:.65rem;height:.65rem}
[data-theme="figma-counter"] .gui-switch[aria-checked="true"],[data-theme="figma-counter"] .gui-switch[data-checked="true"]{background:var(--ink)}
[data-theme="figma-kit"] .gui-progress>i,[data-theme="figma-karoon"] .gui-progress>i{background:var(--primary)}
[data-theme="figma-counter"] .gui-progress>i{background:var(--gold)}

/* Tables + pagination */
[data-theme="figma-kit"] .gui-table th{background:var(--surface-2);border-bottom:1px solid var(--gui-line-strong);font-size:.7rem}
[data-theme="figma-kit"] .gui-table td{padding:.7rem .9rem}
[data-theme="figma-karoon"] .gui-table th{background:var(--primary-soft);color:var(--gui-brand-strong);border-bottom:2px solid #93b2dc;padding:.55rem .8rem}
[data-theme="figma-karoon"] .gui-table td{padding:.55rem .8rem;border-bottom-color:#d7e4f5}
[data-theme="figma-karoon"] .gui-table tbody tr:hover{background:#eef4fd}
[data-theme="figma-counter"] .gui-table th{background:transparent;color:var(--muted);border-bottom:1px solid var(--gui-line-strong)}
[data-theme="figma-counter"] .gui-table td{padding:.85rem .95rem}
[data-theme="figma-counter"] .gui-table tbody tr:hover{background:#faf5ea}
.gui-page-btn{min-width:2.75rem;min-height:2.75rem}
[data-theme="figma-kit"] .gui-page-btn{border-radius:var(--chip-radius);border:1px solid var(--line);background:var(--surface)}
[data-theme="figma-kit"] .gui-page-btn[aria-current="page"]{border-color:var(--primary)}
[data-theme="figma-karoon"] .gui-page-btn{border-radius:6px;border:1.5px solid #93b2dc;background:#fff;color:var(--gui-brand-strong)}
[data-theme="figma-karoon"] .gui-page-btn[aria-current="page"]{background:var(--primary);border-color:var(--gui-brand-strong);color:#fff;box-shadow:0 0 0 2px #fff,0 0 0 4px rgb(30 64 175/.45)}
[data-theme="figma-counter"] .gui-page-btn{border-radius:999px;border:1px solid var(--gui-line-strong);background:var(--surface)}
[data-theme="figma-counter"] .gui-page-btn[aria-current="page"]{background:var(--ink);color:#fffdf8;border-color:var(--ink)}

/* Demo shell: each design gets its own hero, not a recolour */
[data-theme="figma-kit"] .gui-shell-header{background:color-mix(in srgb,var(--surface) 92%,transparent);border-bottom:1px solid var(--gui-line-strong);backdrop-filter:none}
[data-theme="figma-kit"] .gui-hero{background-color:var(--surface);background-image:linear-gradient(color-mix(in srgb,var(--line) 55%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--line) 55%,transparent) 1px,transparent 1px);background-size:56px 56px;border-bottom:1px solid var(--line)}
[data-theme="figma-kit"] .gui-hero-badge{border:1.5px solid var(--gui-line-strong);background:var(--surface);color:var(--ink);border-radius:var(--chip-radius)}
[data-theme="figma-kit"] .gui-hero-accent{color:var(--primary);box-shadow:inset 0 -.16em 0 var(--primary-soft)}
[data-theme="figma-kit"] .gui-hero-cta{box-shadow:none;border-radius:var(--btn-radius)}
[data-theme="figma-kit"] .gui-hero-preview{border:1.5px solid var(--gui-line-strong);border-radius:var(--radius-xl);box-shadow:none}
[data-theme="figma-kit"] .gui-preview-tile{background:var(--surface);border:1px solid var(--line);border-radius:min(var(--radius-md),14px)}
[data-theme="figma-kit"] .gui-catalog-card{border-radius:var(--radius-lg);box-shadow:none}
[data-theme="figma-karoon"] .gui-shell-header{background:#fff;border-bottom:2px solid #aec6e6;backdrop-filter:none}
[data-theme="figma-karoon"] .gui-hero{background:linear-gradient(180deg,#cfe1f8 0%,#eaf1fb 72%);border-bottom:2px solid #aec6e6}
[data-theme="figma-karoon"] .gui-hero-badge{background:var(--primary);border:1.5px solid var(--gui-brand-strong);color:#fff;border-radius:6px}
[data-theme="figma-karoon"] .gui-hero-badge svg{color:#fff}
[data-theme="figma-karoon"] .gui-hero-accent{color:var(--primary);box-shadow:inset 0 -.22em 0 #bfd6f6}
[data-theme="figma-karoon"] .gui-hero-cta{border-radius:8px;border:1.5px solid var(--gui-brand-strong);box-shadow:0 8px 18px -10px rgb(30 64 175/.65)}
[data-theme="figma-karoon"] .gui-hero-preview{border:1.5px solid #93b2dc;border-top:5px solid var(--primary);border-radius:14px;box-shadow:0 14px 30px -18px rgb(30 64 175/.45)}
[data-theme="figma-karoon"] .gui-preview-tile{background:#eef4fd;border:1.5px solid #c3d5ef;border-radius:8px}
[data-theme="figma-karoon"] .gui-catalog-card{border:1.5px solid #c3d5ef;border-radius:12px;box-shadow:none}
[data-theme="figma-counter"] .gui-shell-header{background:color-mix(in srgb,var(--paper) 88%,transparent);border-bottom:1px solid var(--line)}
[data-theme="figma-counter"] .gui-hero{background:radial-gradient(720px 360px at 85% -10%,rgb(194 65 12/.09),transparent 65%),var(--paper)}
[data-theme="figma-counter"] .gui-hero-badge{background:var(--surface-2);border:1px solid var(--gui-line-strong);color:var(--ink);border-radius:999px}
[data-theme="figma-counter"] .gui-hero-badge svg{color:var(--gold)}
[data-theme="figma-counter"] .gui-hero-accent{color:var(--ink);text-decoration:underline;text-decoration-color:var(--gold);text-decoration-thickness:.09em;text-underline-offset:.14em}
[data-theme="figma-counter"] .gui-hero-cta{background:var(--ink);color:#fffdf8;border-radius:999px;box-shadow:none}
[data-theme="figma-counter"] .gui-hero-preview{border:1px solid var(--line);border-radius:24px;box-shadow:0 24px 48px -24px rgb(87 64 35/.35)}
[data-theme="figma-counter"] .gui-preview-tile{background:var(--surface-2);border:1px solid transparent;border-radius:16px}
[data-theme="figma-counter"] .gui-catalog-card{border-radius:24px}
[data-theme^="figma-"] .gui-hero-dots{display:none}
.gui-kit-bar{border-bottom:1px solid var(--line);background:var(--surface)}
.gui-kit-bar button{min-height:2.75rem}
@media (prefers-reduced-motion:reduce){.gui-kit-bar *{transition:none!important}}

/* ============================================================
   Arabic typography & spacing (all themes, React + Vue)
   Arabic needs taller line boxes than Latin: ascenders,
   descenders and diacritics clip at Latin leading (1.2-1.55),
   and letter-spacing breaks joined letterforms.
   ============================================================ */
html[lang="ar"] body{line-height:1.8}
html[dir="rtl"] body,html[dir="rtl"] h1,html[dir="rtl"] h2,html[dir="rtl"] h3,
html[dir="rtl"] h4,html[dir="rtl"] p,html[dir="rtl"] li,html[dir="rtl"] button,
html[dir="rtl"] input,html[dir="rtl"] select,html[dir="rtl"] textarea,
html[dir="rtl"] label,html[dir="rtl"] td,html[dir="rtl"] th,html[dir="rtl"] span,
html[dir="rtl"] a,html[dir="rtl"] small{letter-spacing:0}
[dir="rtl"] h1,[dir="rtl"] h2,[dir="rtl"] h3,[dir="rtl"] h4{line-height:1.42;text-wrap:balance}
html[lang="ar"] .gui-hero-title{line-height:1.34;padding-block:.06em}
[dir="rtl"] p,[dir="rtl"] li{text-wrap:pretty}
[dir="rtl"] .gui-root{line-height:1.78}
[dir="rtl"] .gui-btn{line-height:1.55;padding-block:.62rem}
[dir="rtl"] .gui-btn-sm{padding-block:.48rem}
[dir="rtl"] .gui-btn-lg{padding-block:.8rem}
[dir="rtl"] .gui-chip{line-height:1.55;padding-block:.5rem}
[dir="rtl"] .gui-tag,[dir="rtl"] .gui-badge{line-height:1.55;padding-block:.35rem}
[dir="rtl"] .gui-input{line-height:1.7;padding-block:.68rem}
[dir="rtl"] textarea.gui-input{line-height:1.85}
[dir="rtl"] .gui-table th{line-height:1.6;padding:.5rem 1rem}
[dir="rtl"] .gui-table td{line-height:1.65;padding:.95rem 1rem}
[dir="rtl"] .gui-menu-item{line-height:1.65;padding-block:.65rem}
[dir="rtl"] .gui-eyebrow{line-height:1.7}
[dir="rtl"] label{line-height:1.65}
[dir="rtl"] .gui-page-btn{line-height:1.55;padding-block:.45rem}
[dir="rtl"] .gui-stat-value{line-height:1.3}
@media (max-width:640px){
  html[lang="ar"] .gui-hero-title{line-height:1.42}
  [dir="rtl"] .gui-table td{padding:.85rem .8rem}
  [dir="rtl"] .gui-table th{padding:.5rem .8rem}
}
`;

let stylesInjected = false;
export function ensureGuiStyles() {
  if (stylesInjected || typeof document === "undefined") return;
  stylesInjected = true;
  if (!document.getElementById("gridui-styles")) {
    const el = document.createElement("style");
    el.id = "gridui-styles"; el.textContent = GUI_CSS;
    document.head.appendChild(el);
  }
}

/** Root wrapper every GridUI block renders: sets lang/dir and injects tokens once. */
export function GuiRoot({ locale, lang = locale ?? "ar", dir, className, style, children }: GuiCommonProps & { style?: CSSProperties; children: ReactNode }) {
  ensureGuiStyles(); // idempotent; sync so first paint is already themed
  return (
    <div className={cn("gui-root", className)} lang={lang} dir={dirFor(lang, dir)} style={style}>
      {children}
    </div>
  );
}

/* --------------------------------------------------------------- primitives */
export type ButtonVariant = "primary" | "accent" | "ghost" | "soft" | "danger" | "danger-soft" | "quiet";
export function Button({ variant = "primary", size, loading, className, children, disabled, onClick, ref, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant; size?: "sm" | "lg"; loading?: boolean;
    ref?: React.Ref<HTMLButtonElement>;
  }) {
  return (
    // Loading uses aria-disabled (not disabled) so focus is not lost mid-submit.
    <button ref={ref} type="button" disabled={disabled} aria-disabled={loading || undefined}
      aria-busy={loading || undefined} data-loading={loading || undefined}
      onClick={(e) => { if (loading) { e.preventDefault(); return; } onClick?.(e); }}
      className={cn("gui-btn", `gui-btn-${variant}`, size && `gui-btn-${size}`, className)} {...props}>
      {loading && <Loader2 className="gui-spin" size={16} aria-hidden />}{children}
    </button>
  );
}
export function IconButton({ label, className, children, ref, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { label: string; ref?: React.Ref<HTMLButtonElement> }) {
  return <button ref={ref} type="button" aria-label={label} title={label} className={cn("gui-icon-btn", className)} {...props}>{children}</button>;
}
export function Card({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return <section className={cn("gui-card gui-rise", className)} style={style}>{children}</section>;
}
export function Field({ label, hint, error, required, htmlFor, className, children }: {
  label: ReactNode; hint?: ReactNode; error?: string; required?: boolean;
  htmlFor?: string; className?: string; children: ReactNode;
}) {
  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fieldId = htmlFor ?? `gui-field-${autoId}`;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;
  // Wire the single child control to label/error/hint. When the caller passes
  // htmlFor they own the matching id (it may live on a nested input), so only
  // inject an id for the auto-generated case.
  const child = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        ...(htmlFor ? {} : { id: (children.props as Record<string, unknown>).id ?? fieldId }),
        "aria-describedby": [(children.props as Record<string, unknown>)["aria-describedby"], describedBy]
          .filter(Boolean).join(" ") || undefined,
        "aria-invalid": error ? true : (children.props as Record<string, unknown>)["aria-invalid"],
        "aria-required": required || undefined,
      })
    : children;
  return (
    <div className={cn("grid min-w-0 content-start gap-1.5 [&>*]:min-w-0", className)}>
      <label htmlFor={fieldId} className="text-sm font-bold leading-snug">
        {label}{required && <span style={{ color: "var(--gui-danger)" }} aria-hidden> *</span>}
      </label>
      {child}
      {error
        ? <p id={errorId} role="alert" className="flex items-start gap-1.5 text-[13px] font-semibold leading-relaxed" style={{ color: "var(--gui-danger)" }}>
            <AlertTriangle size={15} aria-hidden className="mt-0.5 flex-none" />{error}</p>
        : hint && <p id={hintId} className="text-[13px] leading-relaxed gui-muted">{hint}</p>}
    </div>
  );
}
export const Input = (props: InputHTMLAttributes<HTMLInputElement>) =>
  <input {...props} className={cn("gui-input", props.className)} />;
export const Textarea = (props: TextareaHTMLAttributes<HTMLTextAreaElement>) =>
  <textarea {...props} className={cn("gui-input", props.className)} />;
export function Select({ children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn("gui-input", props.className)}>{children}</select>;
}
export function Checkbox({ label, indeterminate, className, ...props }:
  Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label?: ReactNode; indeterminate?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  const box = <input ref={ref} type="checkbox" className="gui-check" {...props} />;
  if (!label) return box;
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[.65rem] px-1.5 text-sm font-semibold transition-colors", props.disabled ? "cursor-not-allowed opacity-55" : "hover:bg-[var(--gui-surface-2)]", className)}>
      {box}<span>{label}</span>
    </label>
  );
}
export function Switch({ checked, onChange, label, disabled }: {
  checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; disabled?: boolean;
}) {
  const track = <span aria-hidden className="gui-switch" data-checked={checked || undefined}
    style={checked ? { background: "var(--gui-brand)" } : undefined} />;
  if (!label) {
    return (
      <button type="button" role="switch" aria-checked={checked} disabled={disabled}
        className="inline-flex min-h-11 items-center" onClick={() => onChange(!checked)}>
        {track}
      </button>
    );
  }
  // Whole row is the switch: label text is clickable and announced once.
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-11 w-full items-center justify-between gap-3 text-start disabled:cursor-not-allowed disabled:opacity-55">
      <span className="text-sm font-semibold leading-snug">{label}</span>{track}
    </button>
  );
}
export function Avatar({ name, size = 36, className }: { name: string; size?: number; className?: string }) {
  const h = hueFrom(name);
  return (
    <span aria-hidden className={cn("gui-avatar", className)}
      style={{ width: size, height: size, fontSize: size * 0.32, letterSpacing: 0,
        background: `linear-gradient(135deg,hsl(${h} 58% 33%),hsl(${(h + 45) % 360} 62% 26%))` }}>
      {initials(name)}
    </span>
  );
}
export function AvatarStack({ names, size = 30, max = 4 }: { names: string[]; size?: number; max?: number }) {
  const shown = names.slice(0, max), extra = names.length - shown.length;
  return (
    <span className="gui-avatar-stack inline-flex items-center" role="img" aria-label={names.join("، ")} title={names.join("، ")}>
      {shown.map((n, i) => (
        <span key={n + i} style={{ marginInlineStart: i ? -size * 0.32 : 0, zIndex: shown.length - i, position: "relative" }}>
          <Avatar name={n} size={size} />
        </span>
      ))}
      {extra > 0 && (
        <span aria-hidden className="gui-avatar" style={{ width: size, height: size, fontSize: size * 0.32,
          marginInlineStart: -size * 0.32, position: "relative", zIndex: 0,
          background: "var(--gui-surface-2)", color: "var(--gui-muted)",
          border: "1.5px solid var(--gui-line)" }}><span dir="ltr">+{extra}</span></span>
      )}
    </span>
  );
}
export function ProgressBar({ value, label, tone }: { value: number; label?: string; tone?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="gui-progress" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0}
      aria-valuemax={100} aria-valuetext={`${Math.round(pct)}%`} aria-label={label}>
      <i style={{ width: `${pct}%`, background: tone }} />
    </div>
  );
}
export const Spinner = ({ size = 16, label }: { size?: number; label?: string }) =>
  label
    ? <span role="status" aria-label={label} className="inline-flex"><Loader2 className="gui-spin" size={size} aria-hidden /></span>
    : <Loader2 className="gui-spin" size={size} aria-hidden />;

/* ------------------------------------------------------------ async states */
export function LoadingState({ lang = "ar", rows = 4, label }: { lang?: Lang; rows?: number; label?: string }) {
  return (
    <div aria-busy="true" role="status" aria-label={label ?? t(lang, "Loading…", "جاري التحميل…")} className="grid gap-2.5 p-1">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3" style={{ opacity: 1 - i * 0.16 }}>
          <div className="gui-skeleton" style={{ width: 36, height: 36, borderRadius: "50%" }} />
          <div className="grid flex-1 gap-1.5">
            <div className="gui-skeleton" style={{ height: 13, width: `${62 - i * 7}%` }} />
            <div className="gui-skeleton" style={{ height: 11, width: `${38 - i * 4}%` }} />
          </div>
          <div className="gui-skeleton hidden sm:block" style={{ height: 22, width: 64, borderRadius: 999 }} />
        </div>
      ))}
    </div>
  );
}
export function EmptyState({ lang = "ar", title, hint, action, icon }: {
  lang?: Lang; title?: string; hint?: string; action?: ReactNode; icon?: ReactNode;
}) {
  return (
    <div className="grid place-items-center gap-2 px-4 py-9 text-center">
      <span className="gui-pop grid place-items-center rounded-full"
        style={{ width: 56, height: 56, background: "var(--gui-accent-soft)", color: "var(--gui-accent-strong)" }}>
        {icon ?? <Inbox size={28} aria-hidden />}
      </span>
      <p className="text-base font-extrabold">{title ?? t(lang, "Nothing here yet", "لسه مفيش حاجة هنا")}</p>
      {hint && <p className="max-w-sm text-sm leading-relaxed gui-muted">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
export function ErrorState({ lang = "ar", title, message, onRetry }: {
  lang?: Lang; title?: string; message?: string; onRetry?: () => void;
}) {
  return (
    <div role="alert" className="grid place-items-center gap-2 px-4 py-9 text-center">
      <span className="gui-pop grid place-items-center rounded-full"
        style={{ width: 56, height: 56, background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
        <AlertTriangle size={28} aria-hidden />
      </span>
      <p className="text-base font-extrabold">{title ?? t(lang, "Something went wrong", "حصلت مشكلة")}</p>
      <p className="max-w-sm text-sm leading-relaxed gui-muted">
        {message ?? t(lang, "We couldn't load this. Check your connection and try again.",
          "معرفناش نحمّل البيانات. اتأكد من الاتصال وحاول تاني.")}
      </p>
      {onRetry && (
        <Button variant="ghost" size="sm" className="mt-2" onClick={onRetry}>
          <RotateCcw size={15} aria-hidden />{t(lang, "Try again", "حاول تاني")}
        </Button>
      )}
    </div>
  );
}
/** Renders loading / empty / error / content from one `state` prop. */
export function AsyncBoundary({ state, lang = "ar", onRetry, emptyTitle, emptyHint, emptyAction, children }: {
  state: AsyncState; lang?: Lang; onRetry?: () => void;
  emptyTitle?: string; emptyHint?: string; emptyAction?: ReactNode; children: ReactNode;
}) {
  if (state === "loading") return <LoadingState lang={lang} />;
  if (state === "error") return <ErrorState lang={lang} onRetry={onRetry} />;
  if (state === "empty") return <EmptyState lang={lang} title={emptyTitle} hint={emptyHint} action={emptyAction} />;
  return <>{children}</>;
}

/* ---------------------------------------------------------------- dropdown */
export function Dropdown({ trigger, children, align = "end", label }: {
  trigger: ReactNode | ((open: boolean) => ReactNode);
  children: ReactNode | ((close: () => void) => ReactNode);
  align?: "start" | "end"; label?: string;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);
  const ref = useOutsideClose(open, () => close(false));

  const items = () => Array.from(
    menuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? []);
  useEffect(() => {
    if (!open) return;
    const list = items();
    (list.find((el) => el.getAttribute("aria-checked") === "true") ?? list[0])?.focus();
  }, [open]);

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") { e.preventDefault(); list[(i + 1) % list.length]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); list[(i - 1 + list.length) % list.length]?.focus(); }
    else if (e.key === "Home") { e.preventDefault(); list[0]?.focus(); }
    else if (e.key === "End") { e.preventDefault(); list[list.length - 1]?.focus(); }
    else if (e.key === "Tab") close(false);
  };

  const triggerNode = typeof trigger === "function" ? trigger(open) : trigger;
  const enhanced = isValidElement(triggerNode)
    ? cloneElement(triggerNode as ReactElement<Record<string, unknown>>, {
        ref: (el: HTMLElement | null) => { triggerRef.current = el; },
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-label": label ?? (triggerNode.props as Record<string, unknown>)["aria-label"],
        onClick: (e: React.MouseEvent) => {
          (triggerNode.props as Record<string, unknown>).onClick &&
            ((triggerNode.props as { onClick: (ev: React.MouseEvent) => void }).onClick)(e);
          if (!e.defaultPrevented) setOpen((o) => !o);
        },
        onKeyDown: (e: React.KeyboardEvent) => {
          const prev = (triggerNode.props as { onKeyDown?: (ev: React.KeyboardEvent) => void }).onKeyDown;
          prev?.(e);
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); }
          // Non-button triggers (e.g. a span) need button keyboard behaviour.
          if (typeof triggerNode.type === "string" && triggerNode.type !== "button" && triggerNode.type !== "a"
            && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); setOpen((o) => !o); }
        },
        ...(typeof triggerNode.type === "string" && triggerNode.type !== "button" && triggerNode.type !== "a"
          ? { role: "button", tabIndex: 0 } : {}),
      })
    : triggerNode;

  return (
    <div ref={ref} className="relative inline-block"
      onKeyDownCapture={(e) => { if (open && e.key === "Escape") { e.stopPropagation(); close(true); } }}>
      {enhanced}
      {open && (
        <div ref={menuRef} role="menu" aria-label={label} onKeyDown={onMenuKeyDown}
          className="gui-menu gui-scroll"
          style={{ top: "calc(100% + .45rem)", [align === "end" ? "insetInlineEnd" : "insetInlineStart"]: 0, maxHeight: "20rem" }}>
          {typeof children === "function" ? children(() => close(true)) : children}
        </div>
      )}
    </div>
  );
}
export function MenuItem({ icon, danger, checked, hint, children, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ReactNode; danger?: boolean; checked?: boolean; hint?: string }) {
  const checkable = checked !== undefined;
  return (
    <button type="button" role={checkable ? "menuitemcheckbox" : "menuitem"}
      aria-checked={checkable ? checked : undefined}
      data-danger={danger || undefined} className="gui-menu-item" {...props}>
      {icon}<span className="flex-1">{children}</span>
      {hint && <span className="text-[13px] gui-faint">{hint}</span>}
      {checked && <Check size={16} style={{ color: "var(--gui-brand)" }} aria-hidden />}
    </button>
  );
}
export const MenuSeparator = () => <hr className="gui-divider" role="separator" style={{ margin: ".35rem .4rem" }} />;
export const MenuLabel = ({ children }: { children: ReactNode }) =>
  <p className="gui-eyebrow px-3 pb-1 pt-2" role="presentation">{children}</p>;

/* ------------------------------------------------------------- modal/drawer */
const FOCUSABLE = 'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),'
  + 'textarea:not(:disabled),[tabindex]:not([tabindex="-1"])';
let scrollLocks = 0;
let savedOverflow = "";
/** Focus trap + initial focus + focus restore + scroll lock for dialogs. */
function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const restore = document.activeElement as HTMLElement | null;
    if (scrollLocks === 0) savedOverflow = document.body.style.overflow;
    scrollLocks += 1;
    document.body.style.overflow = "hidden";
    const box = ref.current;
    const initial = box?.querySelector<HTMLElement>("[data-autofocus]")
      ?? box?.querySelector<HTMLElement>(FOCUSABLE) ?? box;
    initial?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== "Tab" || !box) return;
      const list = Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE))
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!list.length) { e.preventDefault(); box.focus(); return; }
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      scrollLocks -= 1;
      if (scrollLocks === 0) document.body.style.overflow = savedOverflow;
      if (restore && document.contains(restore)) restore.focus();
    };
  }, [open ]);
  return ref;
}

export function Modal({ open, onClose, lang = "ar", title, description, width = 480, label, children }: {
  open: boolean; onClose: () => void; lang?: Lang; title?: ReactNode;
  description?: ReactNode; width?: number;
  /** Accessible name when there is no visible `title`. */
  label?: string; children: ReactNode;
}) {
  const id = useId();
  const descId = useId();
  const ref = useDialog(open, onClose);
  if (!open) return null;
  return (
    <GuiRoot lang={lang}>
      <div className="gui-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true"
          aria-labelledby={title ? id : undefined} aria-label={!title ? label : undefined}
          aria-describedby={description ? descId : undefined}
          className="gui-modal gui-scroll" style={{ maxWidth: width, outline: "none" }}>
          {(title || description) && (
            <header className="flex items-start gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
              <div className="flex-1">
                {title && <h2 id={id} className="text-lg font-extrabold">{title}</h2>}
                {description && <p id={descId} className="mt-1 text-sm gui-muted">{description}</p>}
              </div>
              <IconButton label={t(lang, "Close", "إغلاق")} onClick={onClose}><X size={18} aria-hidden /></IconButton>
            </header>
          )}
          <div className="px-5 py-5 sm:px-6">{children}</div>
        </div>
      </div>
    </GuiRoot>
  );
}
export function Drawer({ open, onClose, lang = "ar", label, children }: {
  open: boolean; onClose: () => void; lang?: Lang; label?: string; children: ReactNode;
}) {
  const ref = useDialog(open, onClose);
  if (!open) return null;
  return (
    <GuiRoot lang={lang}>
      <div className="gui-drawer-wrap" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <aside ref={ref as React.RefObject<HTMLElement>} tabIndex={-1} role="dialog" aria-modal="true"
          aria-label={label} className="gui-drawer gui-scroll" style={{ outline: "none" }}>{children}</aside>
      </div>
    </GuiRoot>
  );
}

/* ------------------------------------------------------------------- toast */
export interface GuiToast { id: string; title: string; hint?: string; tone?: "success" | "danger" | "info"; action?: { label: string; onClick: () => void } }
export function ToastStack({ toasts, onDismiss, onPause, onResume, lang = "ar" }: {
  toasts: GuiToast[]; onDismiss: (id: string) => void;
  onPause?: (id: string) => void; onResume?: (id: string) => void; lang?: Lang;
}) {
  if (!toasts.length) return null;
  return (
    <div className="pointer-events-none fixed z-[90] grid w-[min(24rem,calc(100vw-2rem))] gap-2" style={{ insetInlineStart: "1rem", bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} role={toast.tone === "danger" ? "alert" : undefined}
          onMouseEnter={() => onPause?.(toast.id)} onMouseLeave={() => onResume?.(toast.id)}
          onFocus={() => onPause?.(toast.id)} onBlur={() => onResume?.(toast.id)}
          className="gui-card gui-pop pointer-events-auto flex items-center gap-3 px-4 py-3"
          style={{ boxShadow: "var(--gui-shadow-lg)", borderInlineStart: `4px solid var(--gui-${toast.tone === "danger" ? "danger" : toast.tone === "info" ? "info" : "success"})` }}>
          <span className="grid size-9 flex-none place-items-center rounded-full"
            style={{ background: `var(--gui-${toast.tone === "danger" ? "danger" : toast.tone === "info" ? "info" : "success"}-soft)`,
              color: `var(--gui-${toast.tone === "danger" ? "danger" : toast.tone === "info" ? "info" : "success"})` }}>
            {toast.tone === "danger" ? <AlertTriangle size={16} aria-hidden /> : <Check size={16} aria-hidden />}
          </span>
          <span className="grid">
            <strong className="text-sm">{toast.title}</strong>
            {toast.hint && <span className="text-[13px] leading-relaxed gui-muted">{toast.hint}</span>}
          </span>
          {toast.action && (
            <button type="button" className="min-h-10 px-2 text-sm font-extrabold" style={{ color: "var(--gui-brand)" }}
              onClick={() => { toast.action!.onClick(); onDismiss(toast.id); }}>{toast.action.label}</button>
          )}
          <IconButton label={t(lang, "Dismiss", "إغلاق")} onClick={() => onDismiss(toast.id)}>
            <X size={15} aria-hidden />
          </IconButton>
        </div>
      ))}
    </div>
  );
}
export function useToasts() {
  const [toasts, setToasts] = useState<GuiToast[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const remaining = useRef(new Map<string, { left: number; since: number }>());
  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id); remaining.current.delete(id);
    setToasts((p) => p.filter((x) => x.id !== id));
  }, []);
  const arm = useCallback((id: string, ms: number) => {
    remaining.current.set(id, { left: ms, since: Date.now() });
    timers.current.set(id, setTimeout(() => dismiss(id), ms));
  }, [dismiss]);
  const push = useCallback((toast: Omit<GuiToast, "id">, ms?: number) => {
    const id = uid();
    // Undo/action toasts need time to read and reach — 10s, pausable on hover/focus.
    arm(id, ms ?? (toast.action ? 10_000 : 6_000));
    setToasts((p) => [...p.slice(-2), { ...toast, id }]);
    return id;
  }, [arm]);
  const pause = useCallback((id: string) => {
    const timer = timers.current.get(id), info = remaining.current.get(id);
    if (!timer || !info) return;
    clearTimeout(timer); timers.current.delete(id);
    remaining.current.set(id, { left: Math.max(0, info.left - (Date.now() - info.since)), since: Date.now() });
  }, []);
  const resume = useCallback((id: string) => {
    const info = remaining.current.get(id);
    if (!info || timers.current.has(id)) return;
    arm(id, Math.max(info.left, 1500));
  }, [arm]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  return { toasts, push, dismiss, pause, resume };
}

/* ------------------------------------------------------------------- misc */
export function SegmentedControl<T extends string>({ value, onChange, options, label, className }: {
  value: T; onChange: (v: T) => void; label?: string; className?: string;
  options: Array<{ value: T; label: ReactNode; icon?: ReactNode }>;
}) {
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    const rtl = e.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
    const delta = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
    const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1
      : (i + delta + buttons.length) % buttons.length;
    buttons[next]?.focus();
    onChange(options[next].value);
  };
  return (
    <div role="group" aria-label={label} onKeyDown={onKeyDown}
      className={cn("inline-flex flex-wrap gap-1 rounded-[14px] p-1", className)}
      style={{ background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)" }}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-3.5 py-1.5 text-sm font-bold transition-all"
          style={value === o.value
            ? { background: "var(--gui-surface)", color: "var(--gui-ink)", boxShadow: "var(--gui-shadow)" }
            : { color: "var(--gui-muted)" }}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  );
}
export const Chevron = ({ open }: { open?: boolean }) => (
  <ChevronDown size={16} aria-hidden style={{ transition: "transform .2s ease", transform: open ? "rotate(180deg)" : undefined }} />
);
