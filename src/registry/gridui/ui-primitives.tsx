/**
 * @gridui
 * name: ui-primitives
 * title: UI primitives — the everyday building blocks
 * titleAr: العناصر الأساسية — لبنات كل يوم
 * description: Badge, Alert, Label, Separator, RadioGroup, Slider, Toggle, ToggleGroup, Breadcrumb, Pagination, Tooltip, Popover, Collapsible, Table primitives, AspectRatio, ScrollArea, InputOTP and Carousel, plus familiar Dialog / Sheet / DropdownMenu names with GridUI overlay and menu rules. Keyboard, focus and ARIA handled; Arabic RTL and English LTR; controlled and uncontrolled where it matters. شارات وتنبيهات وراديو وسلايدر وتبديل ومسار تنقل وصفحات وتلميحات وبوب أوفر وطيّ وجدول أساسي ونسبة أبعاد ومنطقة تمرير ورمز تحقق وكاروسيل — بالكيبورد والتركيز وARIA، عربي RTL وإنجليزي LTR.
 * type: registry:ui
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: primitives
 * variants: actions, forms, feedback, overlays, navigation, data
 */
import {
  cloneElement, createContext, isValidElement, useContext, useEffect, useId,
  useRef, useState,
  type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes,
  type LabelHTMLAttributes, type ReactElement, type ReactNode,
} from "react";
import {
  AlertTriangle, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Info,
  MoreHorizontal, X, XCircle,
} from "lucide-react";
import {
  GuiRoot, IconButton, MenuItem, MenuLabel, MenuSeparator,
  Modal, ProgressBar, cn, dirFor, fmtNum, t, useControllable, useOutsideClose,
  type Lang,
} from "./primitives";

/**
 * GridUI UI primitives — the small, everyday pieces you reach for before
 * the connected blocks. They sit on the same --gui-* tokens as every
 * block (see primitives.tsx), so a theme change restyles them together
 * with tables, forms and pages. Copy this file plus primitives.tsx and
 * you own both; there is no runtime library to keep installed.
 *
 * Radius rule, everywhere in GridUI: pill (rounded-full) is for buttons,
 * badges, chips, toggles and dots only. Menus, popovers, tooltips,
 * alerts, tables and cards keep moderate corners capped by the
 * --gui-radius-* tokens, even in the pill shape mode.
 *
 * Familiar names, honest APIs: Dialog / Sheet / DropdownMenu are real
 * GridUI components with the names developers already know. Their props
 * are documented per component — they are not a drop-in clone of any
 * other library's API, so check the props when migrating.
 */

export const UI_PRIMITIVE_NAMES = [
  "Badge", "Alert", "Label", "Separator", "RadioGroup", "Slider", "Toggle",
  "ToggleGroup", "Breadcrumb", "Pagination", "Tooltip", "Popover",
  "Collapsible", "Table", "AspectRatio", "ScrollArea", "InputOTP",
  "Carousel", "Dialog", "Sheet", "DropdownMenu",
] as const;

/* ------------------------------------------------------------- helpers */
const isRtl = (el: Element | null) =>
  el?.closest("[dir]")?.getAttribute("dir") === "rtl";

/** Arrow/Home/End roving focus inside a container. Returns true if handled. */
function rovingKey(
  e: React.KeyboardEvent, selector: string, orientation: "horizontal" | "vertical" | "both" = "both",
) {
  const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"];
  if (!keys.includes(e.key)) return false;
  const items = Array.from(
    e.currentTarget.querySelectorAll<HTMLElement>(selector),
  ).filter((el) => !el.hasAttribute("disabled") && el.getAttribute("aria-disabled") !== "true");
  const i = items.indexOf(document.activeElement as HTMLElement);
  if (i < 0 || items.length === 0) return false;
  const rtl = isRtl(e.currentTarget);
  let delta = 0;
  if (e.key === "ArrowRight" && orientation !== "vertical") delta = rtl ? -1 : 1;
  else if (e.key === "ArrowLeft" && orientation !== "vertical") delta = rtl ? 1 : -1;
  else if (e.key === "ArrowDown" && orientation !== "horizontal") delta = 1;
  else if (e.key === "ArrowUp" && orientation !== "horizontal") delta = -1;
  else if (e.key !== "Home" && e.key !== "End") return false;
  e.preventDefault();
  const next = e.key === "Home" ? 0
    : e.key === "End" ? items.length - 1
    : (i + delta + items.length) % items.length;
  items[next]?.focus();
  return true;
}

type Tone = "default" | "success" | "warning" | "danger" | "info";
const TONE: Record<Tone, { bg: string; ink: string; line: string }> = {
  default: { bg: "var(--gui-surface-2)", ink: "var(--gui-ink)", line: "var(--gui-line)" },
  success: { bg: "var(--gui-success-soft)", ink: "var(--gui-success)", line: "var(--gui-success)" },
  warning: { bg: "var(--gui-warning-soft)", ink: "var(--gui-warning)", line: "var(--gui-warning)" },
  danger: { bg: "var(--gui-danger-soft)", ink: "var(--gui-danger)", line: "var(--gui-danger)" },
  info: { bg: "var(--gui-info-soft)", ink: "var(--gui-info)", line: "var(--gui-info)" },
};

/* ---------------------------------------------------------------- Badge */
export type BadgeVariant = "default" | "secondary" | "outline" | "destructive" | Tone;
export function Badge({ variant = "default", dot, className, style, children, ...props }:
  HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant; dot?: boolean }) {
  const tone = variant === "destructive" ? TONE.danger
    : variant === "default" || variant === "secondary" || variant === "outline"
      ? TONE.default : TONE[variant];
  const filled = variant === "default";
  return (
    <span
      className={cn("gui-badge inline-flex items-center gap-1.5 whitespace-nowrap", className)}
      style={{
        borderRadius: 999, padding: ".22rem .65rem", fontSize: ".75rem",
        fontWeight: 700, lineHeight: 1.5,
        background: filled ? "var(--gui-brand)" : variant === "outline" ? "transparent" : tone.bg,
        color: filled ? "var(--gui-brand-ink)" : tone.ink,
        border: `1px solid ${filled ? "transparent" : `color-mix(in srgb, ${tone.line} 45%, transparent)`}`,
        ...style,
      }}
      {...props}
    >
      {dot && <span aria-hidden className="gui-dot" style={{ background: "currentColor" }} />}
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------- Alert */
export function Alert({ variant = "default", icon, onClose, lang = "ar", className, children, ...props }:
  HTMLAttributes<HTMLDivElement> & {
    variant?: Tone; icon?: ReactNode; lang?: Lang;
    /** Shows a dismiss button; you own removing the alert. */
    onClose?: () => void;
  }) {
  const tone = TONE[variant];
  const defaultIcon = variant === "success" ? <CheckCircle2 size={18} aria-hidden />
    : variant === "danger" ? <XCircle size={18} aria-hidden />
    : variant === "warning" ? <AlertTriangle size={18} aria-hidden />
    : <Info size={18} aria-hidden />;
  return (
    <div
      role={variant === "danger" ? "alert" : "status"}
      className={cn("flex items-start gap-3 px-4 py-3", className)}
      style={{
        background: tone.bg, color: "var(--gui-ink)",
        border: `1px solid color-mix(in srgb, ${tone.line} 40%, transparent)`,
        borderInlineStart: `4px solid ${tone.line}`,
        borderRadius: "var(--gui-radius-sm, .65rem)",
      }}
      {...props}
    >
      <span aria-hidden className="mt-0.5 flex-none" style={{ color: tone.ink }}>
        {icon ?? defaultIcon}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
      {onClose && (
        <IconButton label={t(lang, "Dismiss", "إغلاق")} onClick={onClose}>
          <X size={15} aria-hidden />
        </IconButton>
      )}
    </div>
  );
}
export const AlertTitle = ({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-sm font-extrabold leading-snug", className)} {...props} />
);
export const AlertDescription = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mt-0.5 text-sm leading-relaxed gui-muted", className)} {...props} />
);

/* ---------------------------------------------------------------- Label */
export function Label({ required, className, children, ...props }:
  LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
  return (
    <label className={cn("text-sm font-bold leading-snug", className)} {...props}>
      {children}
      {required && <span aria-hidden style={{ color: "var(--gui-danger)" }}> *</span>}
    </label>
  );
}

/* ------------------------------------------------------------ Separator */
export function Separator({ orientation = "horizontal", decorative = true, label, className, style }:
  {
    orientation?: "horizontal" | "vertical";
    /** Decorative separators are hidden from assistive tech. */
    decorative?: boolean; label?: string; className?: string; style?: CSSProperties;
  }) {
  if (label && orientation === "horizontal") {
    return (
      <div role={decorative ? undefined : "separator"} aria-label={decorative ? undefined : label}
        aria-hidden={decorative || undefined}
        className={cn("flex items-center gap-3", className)} style={style}>
        <hr className="gui-divider flex-1" aria-hidden />
        <span className="text-[13px] font-semibold gui-faint">{label}</span>
        <hr className="gui-divider flex-1" aria-hidden />
      </div>
    );
  }
  return orientation === "vertical" ? (
    <span role={decorative ? undefined : "separator"} aria-orientation="vertical"
      aria-hidden={decorative || undefined} className={className}
      style={{ display: "inline-block", width: 1, alignSelf: "stretch", minHeight: "1.25rem",
        background: "var(--gui-line)", ...style }} />
  ) : (
    <hr role={decorative ? undefined : "separator"} aria-hidden={decorative || undefined}
      className={cn("gui-divider", className)} style={style} />
  );
}

/* ------------------------------------------------------------ RadioGroup */
interface RadioCtx {
  value: string; name: string; disabled?: boolean;
  select: (v: string) => void;
}
const RadioContext = createContext<RadioCtx | null>(null);

export function RadioGroup({ value, defaultValue = "", onValueChange, name, label,
  orientation = "vertical", disabled, className, children }:
  {
    value?: string; defaultValue?: string; onValueChange?: (v: string) => void;
    name?: string; label?: string; orientation?: "vertical" | "horizontal";
    disabled?: boolean; className?: string; children: ReactNode;
  }) {
  const autoName = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  return (
    <RadioContext.Provider value={{ value: current, name: name ?? `gui-radio-${autoName}`, disabled, select: setCurrent }}>
      <div role="radiogroup" aria-label={label} aria-orientation={orientation}
        className={cn(orientation === "horizontal" ? "flex flex-wrap gap-2" : "grid gap-1", className)}
        onKeyDown={(e) => {
          if (rovingKey(e, '[role="radio"]', orientation)) {
            // Selection follows focus, like native radio groups.
            const el = document.activeElement as HTMLElement;
            const v = el?.dataset.value;
            if (v !== undefined) setCurrent(v);
          }
        }}>
        {children}
      </div>
    </RadioContext.Provider>
  );
}

export function RadioGroupItem({ value, label, hint, disabled, className }:
  { value: string; label: ReactNode; hint?: ReactNode; disabled?: boolean; className?: string }) {
  const ctx = useContext(RadioContext);
  if (!ctx) throw new Error("RadioGroupItem must be inside RadioGroup");
  const checked = ctx.value === value;
  const off = disabled || ctx.disabled;
  return (
    <button type="button" role="radio" aria-checked={checked} data-value={value}
      name={ctx.name} disabled={off}
      tabIndex={checked || (!ctx.value && value !== undefined) ? 0 : -1}
      onClick={() => ctx.select(value)}
      className={cn("flex min-h-11 items-center gap-2.5 px-2 py-1.5 text-start transition-colors",
        off && "cursor-not-allowed opacity-55", className)}
      style={{ borderRadius: "var(--gui-radius-item, .5rem)" }}>
      <span aria-hidden className="grid flex-none place-items-center rounded-full"
        style={{
          width: "1.375rem", height: "1.375rem",
          border: `1.5px solid ${checked ? "var(--gui-brand)" : "var(--gui-control-line, var(--gui-line-strong))"}`,
          background: "var(--gui-surface)",
        }}>
        {checked && <span className="rounded-full" style={{ width: ".65rem", height: ".65rem", background: "var(--gui-brand)" }} />}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold leading-snug">{label}</span>
        {hint && <span className="block text-[13px] leading-relaxed gui-muted">{hint}</span>}
      </span>
    </button>
  );
}

/* ---------------------------------------------------------------- Slider */
export function Slider({ value, defaultValue, onValueChange, min = 0, max = 100, step = 1,
  label, lang = "ar", disabled, showValue, formatValue, className }:
  {
    /** One number, or [low, high] for a range. */
    value?: number | number[]; defaultValue?: number | number[];
    onValueChange?: (values: number[]) => void;
    min?: number; max?: number; step?: number; label?: string; lang?: Lang;
    disabled?: boolean; showValue?: boolean;
    formatValue?: (v: number) => string; className?: string;
  }) {
  const toArr = (v: number | number[] | undefined, fallback: number[]) =>
    v === undefined ? fallback : Array.isArray(v) ? [...v] : [v];
  const [values, setValues] = useControllable<number[]>(
    value === undefined ? undefined : toArr(value, [min]),
    toArr(defaultValue, [min]),
    onValueChange,
  );
  const trackRef = useRef<HTMLDivElement>(null);
  const clampSnap = (raw: number) => {
    const snapped = Math.round((raw - min) / step) * step + min;
    return Math.min(max, Math.max(min, Number(snapped.toFixed(10))));
  };
  const setThumb = (i: number, raw: number) => {
    const next = [...values];
    next[i] = clampSnap(raw);
    // Thumbs may touch but never cross.
    if (i > 0) next[i] = Math.max(next[i], next[i - 1]);
    if (i < next.length - 1) next[i] = Math.min(next[i], next[i + 1]);
    setValues(next);
  };
  const pct = (v: number) => ((v - min) / (max - min || 1)) * 100;
  const fromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return min;
    let ratio = (clientX - rect.left) / rect.width;
    if (isRtl(trackRef.current)) ratio = 1 - ratio;
    return min + Math.min(1, Math.max(0, ratio)) * (max - min);
  };
  const onTrackPointer = (e: React.PointerEvent) => {
    if (disabled) return;
    const raw = fromPointer(e.clientX);
    let nearest = 0;
    values.forEach((v, i) => { if (Math.abs(v - raw) < Math.abs(values[nearest] - raw)) nearest = i; });
    setThumb(nearest, raw);
    const move = (ev: PointerEvent) => setThumb(nearest, fromPointer(ev.clientX));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const onThumbKey = (i: number) => (e: React.KeyboardEvent) => {
    const rtl = isRtl(e.currentTarget);
    const big = step * 10;
    const delta = e.key === "ArrowRight" ? (rtl ? -step : step)
      : e.key === "ArrowLeft" ? (rtl ? step : -step)
      : e.key === "ArrowUp" ? step
      : e.key === "ArrowDown" ? -step
      : e.key === "PageUp" ? big
      : e.key === "PageDown" ? -big : 0;
    if (delta !== 0) { e.preventDefault(); setThumb(i, values[i] + delta); }
    else if (e.key === "Home") { e.preventDefault(); setThumb(i, min); }
    else if (e.key === "End") { e.preventDefault(); setThumb(i, max); }
  };
  const fmt = formatValue ?? ((v: number) => fmtNum(v, lang));
  return (
    <div className={cn("min-w-0", className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          {label && <span className="text-sm font-bold">{label}</span>}
          {showValue && (
            <span className="gui-num text-sm font-extrabold" style={{ color: "var(--gui-brand-strong)" }}>
              {values.map(fmt).join(" – ")}
            </span>
          )}
        </div>
      )}
      <div ref={trackRef} role="presentation" onPointerDown={onTrackPointer}
        className={cn("relative flex h-11 items-center", disabled && "opacity-55")}
        style={{ touchAction: "none", cursor: disabled ? "not-allowed" : "pointer" }}>
        <span aria-hidden className="absolute inset-x-0 rounded-full"
          style={{ height: ".5rem", background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)" }} />
        <span aria-hidden className="absolute rounded-full"
          style={{
            height: ".5rem", background: "var(--gui-brand)",
            insetInlineStart: `${pct(values[0])}%`,
            width: `${pct(values[values.length - 1]) - pct(values[0])}%`,
            minWidth: values.length === 1 ? undefined : ".5rem",
          }} />
        {values.map((v, i) => (
          <button key={i} type="button" role="slider" disabled={disabled}
            aria-label={label ? `${label}${values.length > 1 ? ` ${i + 1}` : ""}` : undefined}
            aria-valuemin={min} aria-valuemax={max} aria-valuenow={v}
            aria-valuetext={fmt(v)} aria-orientation="horizontal"
            onKeyDown={onThumbKey(i)}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute grid place-items-center rounded-full"
            style={{
              width: "1.5rem", height: "1.5rem",
              insetInlineStart: `calc(${pct(v)}% - .75rem)`,
              background: "var(--gui-surface)", border: "2px solid var(--gui-brand)",
              boxShadow: "var(--gui-shadow)", cursor: disabled ? "not-allowed" : "grab",
            }}>
            <span aria-hidden className="rounded-full" style={{ width: ".5rem", height: ".5rem", background: "var(--gui-brand)" }} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Toggle */
export function Toggle({ pressed, defaultPressed = false, onPressedChange, variant = "default",
  size, className, children, ...props }:
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> & {
    pressed?: boolean; defaultPressed?: boolean;
    onPressedChange?: (pressed: boolean) => void;
    variant?: "default" | "outline"; size?: "sm" | "lg";
  }) {
  const [on, setOn] = useControllable(pressed, defaultPressed, onPressedChange);
  return (
    <button type="button" aria-pressed={on} data-state={on ? "on" : "off"}
      onClick={() => setOn(!on)}
      className={cn("inline-flex items-center justify-center gap-1.5 font-bold transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-55", className)}
      style={{
        borderRadius: 999, minHeight: size === "sm" ? "2.5rem" : size === "lg" ? "3.25rem" : "2.75rem",
        padding: size === "sm" ? ".4rem .85rem" : ".55rem 1.1rem",
        fontSize: size === "sm" ? ".8125rem" : ".875rem",
        background: on ? "var(--gui-brand)" : variant === "outline" ? "var(--gui-surface)" : "var(--gui-surface-2)",
        color: on ? "var(--gui-brand-ink)" : "var(--gui-ink)",
        border: `1.5px solid ${on ? "var(--gui-brand)" : "var(--gui-line-strong)"}`,
      }}
      {...props}>
      {children}
    </button>
  );
}

interface ToggleGroupCtx {
  type: "single" | "multiple"; values: string[]; disabled?: boolean;
  toggle: (v: string) => void;
}
const ToggleGroupContext = createContext<ToggleGroupCtx | null>(null);

export function ToggleGroup({ type = "single", value, defaultValue, onValueChange,
  label, disabled, className, children }:
  {
    type?: "single" | "multiple";
    value?: string | string[]; defaultValue?: string | string[];
    onValueChange?: (value: string | string[]) => void;
    label?: string; disabled?: boolean; className?: string; children: ReactNode;
  }) {
  const toArr = (v: string | string[] | undefined) =>
    v === undefined ? [] : Array.isArray(v) ? v : v ? [v] : [];
  const [values, setValues] = useControllable<string[]>(
    value === undefined ? undefined : toArr(value),
    toArr(defaultValue),
    (next) => onValueChange?.(type === "single" ? (next[0] ?? "") : next),
  );
  const toggle = (v: string) => {
    if (type === "single") setValues(values.includes(v) ? [] : [v]);
    else setValues(values.includes(v) ? values.filter((x) => x !== v) : [...values, v]);
  };
  return (
    <ToggleGroupContext.Provider value={{ type, values, disabled, toggle }}>
      <div role="group" aria-label={label}
        className={cn("inline-flex flex-wrap gap-1 p-1", className)}
        style={{ background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)",
          borderRadius: "var(--gui-radius-sm, .65rem)" }}
        onKeyDown={(e) => rovingKey(e, "button", "horizontal")}>
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
}

export function ToggleGroupItem({ value, disabled, className, children, ...props }:
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> & { value: string }) {
  const ctx = useContext(ToggleGroupContext);
  if (!ctx) throw new Error("ToggleGroupItem must be inside ToggleGroup");
  const on = ctx.values.includes(value);
  return (
    <button type="button" aria-pressed={on} data-state={on ? "on" : "off"}
      disabled={disabled || ctx.disabled} onClick={() => ctx.toggle(value)}
      className={cn("inline-flex min-h-10 items-center justify-center gap-1.5 px-3.5 py-1.5",
        "text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-55", className)}
      style={{
        borderRadius: 999,
        background: on ? "var(--gui-surface)" : "transparent",
        color: on ? "var(--gui-ink)" : "var(--gui-muted)",
        boxShadow: on ? "var(--gui-shadow)" : undefined,
        border: "1px solid transparent",
      }}
      {...props}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------ Breadcrumb */
export function Breadcrumb({ lang = "ar", label, className, children }:
  { lang?: Lang; label?: string; className?: string; children: ReactNode }) {
  return (
    <nav aria-label={label ?? t(lang, "Breadcrumb", "مسار التنقل")} className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">{children}</ol>
    </nav>
  );
}
export const BreadcrumbList = ({ className, ...props }: HTMLAttributes<HTMLOListElement>) => (
  <ol className={cn("flex flex-wrap items-center gap-1.5", className)} {...props} />
);
export const BreadcrumbItem = ({ className, ...props }: HTMLAttributes<HTMLLIElement>) => (
  <li className={cn("inline-flex items-center gap-1.5", className)} {...props} />
);
export function BreadcrumbLink({ className, style, ...props }:
  React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={cn("inline-flex min-h-9 items-center px-1 font-semibold gui-muted transition-colors hover:underline", className)}
      style={{ borderRadius: "var(--gui-radius-item, .5rem)", ...style }} {...props} />
  );
}
export const BreadcrumbPage = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
  <span aria-current="page" className={cn("inline-flex min-h-9 items-center px-1 font-extrabold", className)} {...props} />
);
export function BreadcrumbSeparator({ lang = "ar", children }:
  { lang?: Lang; children?: ReactNode }) {
  const rtl = dirFor(lang) === "rtl";
  return (
    <li aria-hidden className="inline-flex items-center gui-faint">
      {children ?? (
        <ChevronRight size={15} style={{ transform: rtl ? "scaleX(-1)" : undefined }} />
      )}
    </li>
  );
}
export function BreadcrumbEllipsis({ lang = "ar" }: { lang?: Lang }) {
  return (
    <span className="inline-flex h-9 w-9 items-center justify-center gui-faint" role="img"
      aria-label={t(lang, "More pages", "صفحات أخرى")}>
      <MoreHorizontal size={16} aria-hidden />
    </span>
  );
}

/* ------------------------------------------------------------ Pagination */
/** Page numbers with "ellipsis" gaps: 1 … 4 5 6 … 12. */
export function paginationRange(page: number, totalPages: number, siblings = 1):
  Array<number | "ellipsis"> {
  const total = Math.max(1, totalPages);
  const current = Math.min(total, Math.max(1, page));
  const wanted = new Set<number>([1, total]);
  for (let p = current - siblings; p <= current + siblings; p++) {
    if (p >= 1 && p <= total) wanted.add(p);
  }
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: Array<number | "ellipsis"> = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("ellipsis");
    out.push(p);
  });
  return out;
}

export function Pagination({ lang = "ar", label, className, children }:
  { lang?: Lang; label?: string; className?: string; children: ReactNode }) {
  return (
    <nav aria-label={label ?? t(lang, "Pagination", "التنقل بين الصفحات")} className={className}>
      <ul className="flex flex-wrap items-center gap-1.5">{children}</ul>
    </nav>
  );
}
export const PaginationContent = ({ className, ...props }: HTMLAttributes<HTMLUListElement>) => (
  <ul className={cn("flex flex-wrap items-center gap-1.5", className)} {...props} />
);
export const PaginationItem = ({ className, ...props }: HTMLAttributes<HTMLLIElement>) => (
  <li className={cn("inline-flex", className)} {...props} />
);
export function PaginationLink({ isActive, className, style, children, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { isActive?: boolean }) {
  return (
    <button type="button" aria-current={isActive ? "page" : undefined}
      className={cn("gui-page-btn inline-flex items-center justify-center px-2 text-sm font-bold",
        "transition-colors disabled:cursor-not-allowed disabled:opacity-45", className)}
      style={{
        borderRadius: 999, minWidth: "2.75rem", minHeight: "2.75rem",
        background: isActive ? "var(--gui-brand)" : "var(--gui-surface)",
        color: isActive ? "var(--gui-brand-ink)" : "var(--gui-ink)",
        border: `1.5px solid ${isActive ? "var(--gui-brand)" : "var(--gui-line-strong)"}`,
        ...style,
      }}
      {...props}>
      {children}
    </button>
  );
}
export function PaginationPrevious({ lang = "ar", label, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { lang?: Lang; label?: string }) {
  const rtl = dirFor(lang) === "rtl";
  const text = label ?? t(lang, "Previous", "السابق");
  return (
    <PaginationLink aria-label={text} {...props}>
      {rtl ? <ChevronRight size={16} aria-hidden /> : <ChevronLeft size={16} aria-hidden />}
      <span className="hidden px-1 sm:inline">{text}</span>
    </PaginationLink>
  );
}
export function PaginationNext({ lang = "ar", label, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { lang?: Lang; label?: string }) {
  const rtl = dirFor(lang) === "rtl";
  const text = label ?? t(lang, "Next", "التالي");
  return (
    <PaginationLink aria-label={text} {...props}>
      <span className="hidden px-1 sm:inline">{text}</span>
      {rtl ? <ChevronLeft size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />}
    </PaginationLink>
  );
}
export const PaginationEllipsis = ({ lang = "ar" }: { lang?: Lang }) => (
  <span className="inline-flex h-11 w-9 items-center justify-center gui-faint" role="img"
    aria-label={t(lang, "More pages", "صفحات أخرى")}>
    <MoreHorizontal size={16} aria-hidden />
  </span>
);

/** Ready-made pagination bar built from the primitives above. */
export function PaginationBar({ page, totalPages, onPageChange, lang = "ar",
  siblings = 1, summary, className }:
  {
    page: number; totalPages: number; onPageChange: (page: number) => void;
    lang?: Lang; siblings?: number;
    /** Optional text beside the bar, e.g. "1–20 of 340". */
    summary?: ReactNode; className?: string;
  }) {
  const total = Math.max(1, totalPages);
  const current = Math.min(total, Math.max(1, page));
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      {summary && <p className="text-sm gui-muted">{summary}</p>}
      <Pagination lang={lang}>
        <PaginationItem>
          <PaginationPrevious lang={lang} disabled={current <= 1}
            onClick={() => onPageChange(current - 1)} />
        </PaginationItem>
        {paginationRange(current, total, siblings).map((p, i) => (
          <PaginationItem key={p === "ellipsis" ? `gap-${i}` : p}>
            {p === "ellipsis" ? <PaginationEllipsis lang={lang} /> : (
              <PaginationLink isActive={p === current}
                aria-label={t(lang, `Page ${p}`, `صفحة ${fmtNum(p, lang)}`)}
                onClick={() => onPageChange(p)}>
                <span className="gui-num">{fmtNum(p, lang)}</span>
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext lang={lang} disabled={current >= total}
            onClick={() => onPageChange(current + 1)} />
        </PaginationItem>
      </Pagination>
    </div>
  );
}

/* --------------------------------------------------------------- Tooltip */
const TooltipDelayContext = createContext(300);
export function TooltipProvider({ delayDuration = 300, children }:
  { delayDuration?: number; children: ReactNode }) {
  return (
    <TooltipDelayContext.Provider value={delayDuration}>{children}</TooltipDelayContext.Provider>
  );
}

export function Tooltip({ content, side = "top", delayDuration, className, children }:
  {
    content: ReactNode; side?: "top" | "bottom" | "start" | "end";
    delayDuration?: number; className?: string;
    /** The trigger element; it receives aria-describedby + hover/focus handlers. */
    children: ReactNode;
  }) {
  const providerDelay = useContext(TooltipDelayContext);
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  const show = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), delayDuration ?? providerDelay);
  };
  const hide = () => { window.clearTimeout(timer.current); setOpen(false); };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const trigger = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        "aria-describedby": open ? id : undefined,
        onMouseEnter: (e: React.MouseEvent) => {
          (children.props as { onMouseEnter?: (ev: React.MouseEvent) => void }).onMouseEnter?.(e);
          show();
        },
        onMouseLeave: (e: React.MouseEvent) => {
          (children.props as { onMouseLeave?: (ev: React.MouseEvent) => void }).onMouseLeave?.(e);
          hide();
        },
        onFocus: (e: React.FocusEvent) => {
          (children.props as { onFocus?: (ev: React.FocusEvent) => void }).onFocus?.(e);
          window.clearTimeout(timer.current);
          setOpen(true);
        },
        onBlur: (e: React.FocusEvent) => {
          (children.props as { onBlur?: (ev: React.FocusEvent) => void }).onBlur?.(e);
          hide();
        },
        onKeyDown: (e: React.KeyboardEvent) => {
          (children.props as { onKeyDown?: (ev: React.KeyboardEvent) => void }).onKeyDown?.(e);
          if (e.key === "Escape") hide();
        },
      })
    : children;
  const pos: CSSProperties = side === "top"
    ? { bottom: "calc(100% + .5rem)", left: "50%", transform: "translateX(-50%)" }
    : side === "bottom"
      ? { top: "calc(100% + .5rem)", left: "50%", transform: "translateX(-50%)" }
      : side === "start"
        ? { insetInlineEnd: "calc(100% + .5rem)", top: "50%", transform: "translateY(-50%)" }
        : { insetInlineStart: "calc(100% + .5rem)", top: "50%", transform: "translateY(-50%)" };
  return (
    <span className={cn("relative inline-flex", className)} dir="inherit">
      {trigger}
      {open && (
        <span id={id} role="tooltip"
          className="gui-pop pointer-events-none absolute z-[70] w-max max-w-[min(16rem,calc(100vw-2rem))] px-3 py-2 text-[13px] font-semibold leading-relaxed"
          style={{
            ...pos,
            background: "var(--gui-ink)", color: "var(--gui-bg)",
            borderRadius: "var(--gui-radius-sm, .65rem)", boxShadow: "var(--gui-shadow-lg)",
          }}>
          {content}
        </span>
      )}
    </span>
  );
}

/* --------------------------------------------------------------- Popover */
interface PopoverCtx {
  open: boolean; setOpen: (open: boolean) => void; contentId: string;
  triggerRef: React.RefObject<HTMLElement | null>;
}
const PopoverContext = createContext<PopoverCtx | null>(null);

export function Popover({ open, defaultOpen = false, onOpenChange, className, children }:
  {
    open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void;
    className?: string; children: ReactNode;
  }) {
  const [isOpen, setIsOpen] = useControllable(open, defaultOpen, onOpenChange);
  const contentId = useId();
  const triggerRef = useRef<HTMLElement | null>(null);
  const wrapRef = useOutsideClose(isOpen, () => setIsOpen(false));
  return (
    <PopoverContext.Provider value={{ open: isOpen, setOpen: setIsOpen, contentId, triggerRef }}>
      <span ref={wrapRef as React.RefObject<HTMLSpanElement>}
        className={cn("relative inline-block", className)}
        onKeyDownCapture={(e) => {
          if (isOpen && e.key === "Escape") {
            e.stopPropagation();
            setIsOpen(false);
            triggerRef.current?.focus();
          }
        }}>
        {children}
      </span>
    </PopoverContext.Provider>
  );
}

export function PopoverTrigger({ children }: { children: ReactNode }) {
  const ctx = useContext(PopoverContext);
  if (!ctx) throw new Error("PopoverTrigger must be inside Popover");
  if (!isValidElement(children)) return <>{children}</>;
  return cloneElement(children as ReactElement<Record<string, unknown>>, {
    ref: (el: HTMLElement | null) => { ctx.triggerRef.current = el; },
    "aria-haspopup": "dialog",
    "aria-expanded": ctx.open,
    "aria-controls": ctx.contentId,
    onClick: (e: React.MouseEvent) => {
      (children.props as { onClick?: (ev: React.MouseEvent) => void }).onClick?.(e);
      if (!e.defaultPrevented) ctx.setOpen(!ctx.open);
    },
  });
}

export function PopoverContent({ align = "start", side = "bottom", label, autoFocus = true,
  className, style, children }:
  {
    align?: "start" | "center" | "end"; side?: "bottom" | "top";
    label?: string; autoFocus?: boolean;
    className?: string; style?: CSSProperties; children: ReactNode;
  }) {
  const ctx = useContext(PopoverContext);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ctx?.open && autoFocus) {
      const first = ref.current?.querySelector<HTMLElement>(
        'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])');
      (first ?? ref.current)?.focus();
    }
  }, [ctx?.open, autoFocus]);
  if (!ctx) throw new Error("PopoverContent must be inside Popover");
  if (!ctx.open) return null;
  return (
    <div ref={ref} id={ctx.contentId} role="dialog" aria-label={label} tabIndex={-1}
      className={cn("gui-menu gui-pop absolute z-[65] w-[min(20rem,calc(100vw-2rem))] p-4", className)}
      style={{
        ...(side === "bottom" ? { top: "calc(100% + .5rem)" } : { bottom: "calc(100% + .5rem)" }),
        ...(align === "start" ? { insetInlineStart: 0 }
          : align === "end" ? { insetInlineEnd: 0 }
          : { left: "50%", transform: "translateX(-50%)" }),
        borderRadius: "var(--gui-radius-menu, 1rem)",
        outline: "none",
        ...style,
      }}>
      {children}
    </div>
  );
}
export const PopoverClose = ({ children, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement>) => {
  const ctx = useContext(PopoverContext);
  return (
    <button type="button" {...props}
      onClick={(e) => { props.onClick?.(e); ctx?.setOpen(false); ctx?.triggerRef.current?.focus(); }}>
      {children}
    </button>
  );
};

/* ----------------------------------------------------------- Collapsible */
interface CollapsibleCtx { open: boolean; setOpen: (open: boolean) => void; contentId: string; triggerId: string }
const CollapsibleContext = createContext<CollapsibleCtx | null>(null);

export function Collapsible({ open, defaultOpen = false, onOpenChange, className, children }:
  {
    open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void;
    className?: string; children: ReactNode;
  }) {
  const [isOpen, setIsOpen] = useControllable(open, defaultOpen, onOpenChange);
  const contentId = useId();
  const triggerId = useId();
  return (
    <CollapsibleContext.Provider value={{ open: isOpen, setOpen: setIsOpen, contentId, triggerId }}>
      <div className={className}>{children}</div>
    </CollapsibleContext.Provider>
  );
}

export function CollapsibleTrigger({ children, showChevron = true, className, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { showChevron?: boolean }) {
  const ctx = useContext(CollapsibleContext);
  if (!ctx) throw new Error("CollapsibleTrigger must be inside Collapsible");
  return (
    <button type="button" id={ctx.triggerId} aria-expanded={ctx.open}
      aria-controls={ctx.contentId}
      onClick={(e) => { props.onClick?.(e); ctx.setOpen(!ctx.open); }}
      className={cn("flex min-h-11 w-full items-center justify-between gap-3 px-2 py-2",
        "text-start text-sm font-bold transition-colors", className)}
      style={{ borderRadius: "var(--gui-radius-item, .5rem)" }}
      {...props}>
      <span className="min-w-0 flex-1">{children}</span>
      {showChevron && (
        <ChevronDown size={17} aria-hidden className="flex-none gui-muted"
          style={{ transition: "transform .25s ease", transform: ctx.open ? "rotate(180deg)" : undefined }} />
      )}
    </button>
  );
}

export function CollapsibleContent({ className, children }:
  { className?: string; children: ReactNode }) {
  const ctx = useContext(CollapsibleContext);
  if (!ctx) throw new Error("CollapsibleContent must be inside Collapsible");
  return (
    <div id={ctx.contentId} role="region" aria-labelledby={ctx.triggerId}
      aria-hidden={!ctx.open}
      className="grid transition-[grid-template-rows] duration-300 ease-out"
      style={{
        gridTemplateRows: ctx.open ? "1fr" : "0fr",
        visibility: ctx.open ? "visible" : "hidden",
      }}>
      <div className={cn("min-h-0 overflow-hidden", className)}>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------- Table primitives */
/**
 * The plain table building blocks. For search, sorting, selection and
 * bulk actions reach for the connected tables (resource-table,
 * table-suite) — these primitives are for composing your own.
 */
export function Table({ caption, className, wrapperClassName, children, ...props }:
  HTMLAttributes<HTMLTableElement> & { caption?: ReactNode; wrapperClassName?: string }) {
  return (
    <div className={cn("gui-scroll min-w-0 overflow-auto", wrapperClassName)}
      style={{ border: "1px solid var(--gui-line)", borderRadius: "var(--gui-radius-sm, .65rem)",
        background: "var(--gui-surface)" }}>
      <table className={cn("gui-table", className)} {...props}>
        {caption && (
          <caption className="px-4 py-2.5 text-start text-sm gui-muted">{caption}</caption>
        )}
        {children}
      </table>
    </div>
  );
}
export const TableHeader = (props: HTMLAttributes<HTMLTableSectionElement>) => <thead {...props} />;
export const TableBody = (props: HTMLAttributes<HTMLTableSectionElement>) => <tbody {...props} />;
export const TableFooter = ({ style, ...props }: HTMLAttributes<HTMLTableSectionElement>) => (
  <tfoot style={{ background: "var(--gui-surface-2)", fontWeight: 700, ...style }} {...props} />
);
export function TableRow({ selected, ...props }:
  HTMLAttributes<HTMLTableRowElement> & { selected?: boolean }) {
  return <tr data-selected={selected || undefined} aria-selected={selected || undefined} {...props} />;
}
export function TableHead({ numeric, style, ...props }:
  HTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <th scope="col" style={{ textAlign: numeric ? "end" : undefined, ...style }} {...props} />
  );
}
export function TableCell({ numeric, className, style, ...props }:
  HTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <td className={cn(numeric && "gui-num", className)}
      style={{ textAlign: numeric ? "end" : undefined, ...style }} {...props} />
  );
}
export const TableCaption = ({ className, ...props }: HTMLAttributes<HTMLTableCaptionElement>) => (
  <caption className={cn("px-4 py-2.5 text-start text-sm gui-muted", className)} {...props} />
);

/* ----------------------------------------------------------- AspectRatio */
export function AspectRatio({ ratio = 16 / 9, className, style, children, ...props }:
  HTMLAttributes<HTMLDivElement> & { /** width / height, e.g. 16/9, 4/3, 1. */ ratio?: number }) {
  return (
    <div className={cn("relative w-full overflow-hidden", className)}
      style={{ aspectRatio: `${ratio}`, borderRadius: "var(--gui-radius-sm, .65rem)", ...style }}
      {...props}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------ ScrollArea */
export function ScrollArea({ maxHeight = "16rem", orientation = "vertical", label, lang = "ar",
  className, style, children }:
  {
    maxHeight?: string | number;
    orientation?: "vertical" | "horizontal" | "both";
    label?: string; lang?: Lang;
    className?: string; style?: CSSProperties; children: ReactNode;
  }) {
  return (
    <div role="region" tabIndex={0}
      aria-label={label ?? t(lang, "Scrollable area", "منطقة قابلة للتمرير")}
      className={cn("gui-scroll min-w-0", className)}
      style={{
        maxHeight: orientation === "horizontal" ? undefined : maxHeight,
        overflowY: orientation === "horizontal" ? "hidden" : "auto",
        overflowX: orientation === "vertical" ? "hidden" : "auto",
        borderRadius: "var(--gui-radius-sm, .65rem)",
        ...style,
      }}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------- InputOTP */
export function InputOTP({ length = 6, value, defaultValue = "", onChange, onComplete,
  lang = "ar", label, disabled, autoFocus, className }:
  {
    length?: number; value?: string; defaultValue?: string;
    onChange?: (value: string) => void;
    /** Fires once the last slot is filled. */
    onComplete?: (value: string) => void;
    lang?: Lang; label?: string; disabled?: boolean; autoFocus?: boolean;
    className?: string;
  }) {
  const [code, setCode] = useControllable(value, defaultValue, onChange);
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => code[i] ?? "");
  const commit = (next: string) => {
    const clean = next.replace(/[^0-9]/g, "").slice(0, length);
    setCode(clean);
    if (clean.length === length) onComplete?.(clean);
    return clean;
  };
  const focusSlot = (i: number) => {
    const el = refs.current[Math.min(length - 1, Math.max(0, i))];
    el?.focus();
    el?.select();
  };
  const onSlotChange = (i: number, raw: string) => {
    const clean = raw.replace(/[^0-9]/g, "");
    if (!clean) {
      commit(code.slice(0, i) + code.slice(i + 1));
      return;
    }
    // Typing or autofill can deliver several digits at once.
    const merged = (code.slice(0, i) + clean + code.slice(i + clean.length)).slice(0, length);
    commit(merged);
    focusSlot(Math.min(length - 1, i + clean.length));
  };
  const onSlotKey = (i: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      commit(code.slice(0, i - 1) + code.slice(i));
      focusSlot(i - 1);
    } else if (e.key === "ArrowLeft") { e.preventDefault(); focusSlot(i - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); focusSlot(i + 1); }
    else if (e.key === "Home") { e.preventDefault(); focusSlot(0); }
    else if (e.key === "End") { e.preventDefault(); focusSlot(length - 1); }
  };
  return (
    <div role="group" dir="ltr"
      aria-label={label ?? t(lang, "Verification code", "رمز التحقق")}
      className={cn("flex flex-wrap items-center gap-2", className)}>
      {digits.map((digit, i) => (
        <span key={i} className="contents">
          {length > 4 && i === Math.floor(length / 2) && (
            <span aria-hidden className="gui-faint font-extrabold">–</span>
          )}
          <input
            ref={(el) => { refs.current[i] = el; }}
            value={digit} disabled={disabled} autoFocus={autoFocus && i === 0}
            inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={t(lang, `Digit ${i + 1} of ${length}`, `الرقم ${fmtNum(i + 1, lang)} من ${fmtNum(length, lang)}`)}
            onChange={(e) => onSlotChange(i, e.target.value)}
            onKeyDown={onSlotKey(i)}
            onPaste={(e) => {
              e.preventDefault();
              const pasted = e.clipboardData.getData("text").replace(/[^0-9]/g, "");
              const merged = commit(
                (code.slice(0, i) + pasted + code.slice(i + pasted.length)).slice(0, length));
              focusSlot(Math.min(length - 1, i + pasted.length, merged.length));
            }}
            onFocus={(e) => e.target.select()}
            className="gui-input text-center font-extrabold"
            style={{
              width: "3rem", height: "3.5rem", padding: 0, fontSize: "1.25rem",
              borderRadius: "var(--gui-radius-input, .875rem)",
              borderColor: digit ? "var(--gui-brand)" : undefined,
            }}
          />
        </span>
      ))}
    </div>
  );
}
export const InputOTPGroup = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div dir="ltr" className={cn("flex items-center gap-2", className)} {...props} />
);

/* -------------------------------------------------------------- Carousel */
export function Carousel({ index, defaultIndex = 0, onIndexChange, loop = false,
  autoPlayMs, lang = "ar", label, showDots = true, showArrows = true,
  className, children }:
  {
    index?: number; defaultIndex?: number; onIndexChange?: (index: number) => void;
    loop?: boolean;
    /** Off by default. When set, pauses on hover/focus and respects reduced motion. */
    autoPlayMs?: number;
    lang?: Lang; label?: string; showDots?: boolean; showArrows?: boolean;
    className?: string; children: ReactNode;
  }) {
  const slides = Array.isArray(children) ? children : [children];
  const count = slides.length;
  const [current, setCurrent] = useControllable(index, defaultIndex, onIndexChange);
  const [paused, setPaused] = useState(false);
  const dir = dirFor(lang);
  const go = (next: number) => {
    if (count === 0) return;
    setCurrent(loop ? ((next % count) + count) % count
      : Math.min(count - 1, Math.max(0, next)));
  };
  useEffect(() => {
    if (!autoPlayMs || paused || count < 2) return;
    if (typeof window !== "undefined"
      && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setCurrent(loop ? (current + 1) % count : current >= count - 1 ? 0 : current + 1);
    }, autoPlayMs);
    return () => window.clearInterval(id);
  }, [autoPlayMs, paused, count, current, loop, setCurrent]);
  const touchX = useRef<number | null>(null);
  return (
    <section role="region" aria-roledescription="carousel" dir={dir}
      aria-label={label ?? t(lang, "Carousel", "عارض شرائح")}
      className={cn("min-w-0", className)}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        const rtl = dir === "rtl";
        if (e.key === "ArrowRight") { e.preventDefault(); go(current + (rtl ? -1 : 1)); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); go(current + (rtl ? 1 : -1)); }
        else if (e.key === "Home") { e.preventDefault(); go(0); }
        else if (e.key === "End") { e.preventDefault(); go(count - 1); }
      }}>
      <div className="relative overflow-hidden"
        style={{ borderRadius: "var(--gui-radius-sm, .65rem)" }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) < 40) return;
          const forward = dir === "rtl" ? dx > 0 : dx < 0;
          go(current + (forward ? 1 : -1));
        }}>
        <div className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(${dir === "rtl" ? current * 100 : current * -100}%)` }}>
          {slides.map((slide, i) => (
            <div key={i} role="group" aria-roledescription="slide"
              aria-label={t(lang, `${i + 1} of ${count}`, `${fmtNum(i + 1, lang)} من ${fmtNum(count, lang)}`)}
              aria-hidden={i !== current}
              className="w-full flex-none">
              {slide}
            </div>
          ))}
        </div>
        {showArrows && count > 1 && (
          <>
            <span className="absolute top-1/2 -translate-y-1/2" style={{ insetInlineStart: ".5rem" }}>
              <IconButton label={t(lang, "Previous slide", "الشريحة السابقة")}
                disabled={!loop && current === 0} onClick={() => go(current - 1)}
                style={{ background: "var(--gui-surface)", border: "1px solid var(--gui-line)",
                  borderRadius: 999, boxShadow: "var(--gui-shadow)" }}>
                {dir === "rtl" ? <ChevronRight size={18} aria-hidden /> : <ChevronLeft size={18} aria-hidden />}
              </IconButton>
            </span>
            <span className="absolute top-1/2 -translate-y-1/2" style={{ insetInlineEnd: ".5rem" }}>
              <IconButton label={t(lang, "Next slide", "الشريحة التالية")}
                disabled={!loop && current === count - 1} onClick={() => go(current + 1)}
                style={{ background: "var(--gui-surface)", border: "1px solid var(--gui-line)",
                  borderRadius: 999, boxShadow: "var(--gui-shadow)" }}>
                {dir === "rtl" ? <ChevronLeft size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
              </IconButton>
            </span>
          </>
        )}
      </div>
      {showDots && count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5" role="group"
          aria-label={t(lang, "Choose slide", "اختر شريحة")}>
          {slides.map((_, i) => (
            <button key={i} type="button" onClick={() => go(i)}
              aria-label={t(lang, `Slide ${i + 1}`, `شريحة ${fmtNum(i + 1, lang)}`)}
              aria-current={i === current || undefined}
              className="grid h-8 place-items-center px-1">
              <span aria-hidden className="rounded-full transition-all"
                style={{
                  width: i === current ? "1.5rem" : ".5rem", height: ".5rem",
                  background: i === current ? "var(--gui-brand)" : "var(--gui-line-strong)",
                }} />
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {t(lang, `Slide ${current + 1} of ${count}`, `شريحة ${fmtNum(current + 1, lang)} من ${fmtNum(count, lang)}`)}
      </p>
    </section>
  );
}
/** One slide. Slides are the direct children of Carousel. */
export const CarouselItem = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("w-full flex-none", className)} {...props} />
);

/* ------------------------------------------- Familiar names: Dialog etc. */
/**
 * Dialog — the familiar name over GridUI's Modal (focus trap, Escape,
 * scroll lock, focus restore, bottom-sheet on small screens).
 * API: <Dialog open onOpenChange><DialogTrigger>…</DialogTrigger>
 * <DialogContent title description>…</DialogContent></Dialog>
 */
interface OverlayCtx { open: boolean; setOpen: (open: boolean) => void }
const DialogContext = createContext<OverlayCtx | null>(null);

export function Dialog({ open, defaultOpen = false, onOpenChange, children }:
  {
    open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void;
    children: ReactNode;
  }) {
  const [isOpen, setIsOpen] = useControllable(open, defaultOpen, onOpenChange);
  return (
    <DialogContext.Provider value={{ open: isOpen, setOpen: setIsOpen }}>
      {children}
    </DialogContext.Provider>
  );
}
export function DialogTrigger({ children }: { children: ReactNode }) {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error("DialogTrigger must be inside Dialog");
  if (!isValidElement(children)) return <>{children}</>;
  return cloneElement(children as ReactElement<Record<string, unknown>>, {
    "aria-haspopup": "dialog",
    onClick: (e: React.MouseEvent) => {
      (children.props as { onClick?: (ev: React.MouseEvent) => void }).onClick?.(e);
      if (!e.defaultPrevented) ctx.setOpen(true);
    },
  });
}
export function DialogContent({ title, description, lang = "ar", width, label, children }:
  {
    title?: ReactNode; description?: ReactNode; lang?: Lang; width?: number;
    /** Accessible name when there is no visible title. */
    label?: string; children: ReactNode;
  }) {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error("DialogContent must be inside Dialog");
  return (
    <Modal open={ctx.open} onClose={() => ctx.setOpen(false)} lang={lang}
      title={title} description={description} width={width} label={label}>
      {children}
    </Modal>
  );
}
export function DialogClose({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = useContext(DialogContext);
  return (
    <button type="button" {...props}
      onClick={(e) => { props.onClick?.(e); ctx?.setOpen(false); }}>
      {children}
    </button>
  );
}
export const DialogTitle = ({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
  <h2 className={cn("text-lg font-extrabold leading-snug", className)} {...props} />
);
export const DialogDescription = ({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("mt-1 text-sm leading-relaxed gui-muted", className)} {...props} />
);

/**
 * Sheet — a side panel over the same overlay rules as Dialog.
 * `side` is logical: "end" is the inline-end edge (left in RTL, right
 * in LTR), "start" the opposite edge. Full-height, moderate corners.
 */
const SheetContext = createContext<OverlayCtx | null>(null);

export function Sheet({ open, defaultOpen = false, onOpenChange, children }:
  {
    open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void;
    children: ReactNode;
  }) {
  const [isOpen, setIsOpen] = useControllable(open, defaultOpen, onOpenChange);
  return (
    <SheetContext.Provider value={{ open: isOpen, setOpen: setIsOpen }}>
      {children}
    </SheetContext.Provider>
  );
}
export function SheetTrigger({ children }: { children: ReactNode }) {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error("SheetTrigger must be inside Sheet");
  if (!isValidElement(children)) return <>{children}</>;
  return cloneElement(children as ReactElement<Record<string, unknown>>, {
    "aria-haspopup": "dialog",
    onClick: (e: React.MouseEvent) => {
      (children.props as { onClick?: (ev: React.MouseEvent) => void }).onClick?.(e);
      if (!e.defaultPrevented) ctx.setOpen(true);
    },
  });
}
export function SheetContent({ side = "end", title, description, lang = "ar", label,
  className, children }:
  {
    side?: "start" | "end"; title?: ReactNode; description?: ReactNode;
    lang?: Lang; label?: string; className?: string; children: ReactNode;
  }) {
  const ctx = useContext(SheetContext);
  const ref = useRef<HTMLElement>(null);
  const open = ctx?.open ?? false;
  useEffect(() => {
    if (!open || !ctx) return;
    const restore = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const box = ref.current;
    const focusable = () => Array.from(box?.querySelectorAll<HTMLElement>(
      'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])') ?? []);
    (box?.querySelector<HTMLElement>("[data-autofocus]") ?? focusable()[0] ?? box)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); ctx.setOpen(false); return; }
      if (e.key !== "Tab" || !box) return;
      const list = focusable();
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
      document.body.style.overflow = prevOverflow;
      if (restore && document.contains(restore)) restore.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  if (!ctx) throw new Error("SheetContent must be inside Sheet");
  if (!open) return null;
  const titleId = title ? "gui-sheet-title" : undefined;
  return (
    <GuiRoot lang={lang}>
      <div className="gui-drawer-wrap"
        onMouseDown={(e) => { if (e.target === e.currentTarget) ctx.setOpen(false); }}>
        <aside ref={ref} tabIndex={-1} role="dialog" aria-modal="true"
          aria-labelledby={titleId} aria-label={!title ? label : undefined}
          className={cn("gui-drawer gui-scroll", className)}
          style={{
            outline: "none",
            ...(side === "start"
              ? { insetInlineEnd: "auto", insetInlineStart: 0,
                  borderInlineEnd: "1px solid var(--gui-line)", borderInlineStart: "none" }
              : {}),
          }}>
          {(title || description) && (
            <header className="flex items-start gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
              <div className="min-w-0 flex-1">
                {title && <h2 id={titleId} className="text-lg font-extrabold leading-snug">{title}</h2>}
                {description && <p className="mt-1 text-sm leading-relaxed gui-muted">{description}</p>}
              </div>
              <IconButton label={t(lang, "Close", "إغلاق")} onClick={() => ctx.setOpen(false)}>
                <X size={18} aria-hidden />
              </IconButton>
            </header>
          )}
          <div className="px-5 py-5 sm:px-6">{children}</div>
        </aside>
      </div>
    </GuiRoot>
  );
}
export function SheetClose({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = useContext(SheetContext);
  return (
    <button type="button" {...props}
      onClick={(e) => { props.onClick?.(e); ctx?.setOpen(false); }}>
      {children}
    </button>
  );
}
export const SheetTitle = DialogTitle;
export const SheetDescription = DialogDescription;

/**
 * DropdownMenu — the familiar name with GridUI's menu rules (arrow-key
 * menu, Escape, focus return, trigger keeps its visible name).
 * GridUI takes the trigger as a prop:
 * <DropdownMenu trigger={<Button>…</Button>} label="…">
 *   <DropdownMenuItem>…</DropdownMenuItem>
 * </DropdownMenu>
 */
export function DropdownMenu({ trigger, align = "end", label, children }:
  {
    trigger: ReactNode | ((open: boolean) => ReactNode);
    align?: "start" | "end";
    /** Accessible name for the menu itself; the trigger keeps its own name. */
    label?: string;
    children: ReactNode | ((close: () => void) => ReactNode);
  }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };
  const wrapRef = useOutsideClose(open, () => close(false));
  useEffect(() => {
    if (!open) return;
    const items = menuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)');
    (Array.from(items ?? []).find((el) => el.getAttribute("aria-checked") === "true")
      ?? items?.[0])?.focus();
  }, [open ]);
  const triggerNode = typeof trigger === "function" ? trigger(open) : trigger;
  const enhanced = isValidElement(triggerNode)
    ? cloneElement(triggerNode as ReactElement<Record<string, unknown>>, {
        ref: (el: HTMLElement | null) => { triggerRef.current = el; },
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": menuId,
        onClick: (e: React.MouseEvent) => {
          (triggerNode.props as { onClick?: (ev: React.MouseEvent) => void }).onClick?.(e);
          if (!e.defaultPrevented) setOpen((o) => !o);
        },
        onKeyDown: (e: React.KeyboardEvent) => {
          (triggerNode.props as { onKeyDown?: (ev: React.KeyboardEvent) => void }).onKeyDown?.(e);
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); }
        },
      })
    : triggerNode;
  return (
    <span ref={wrapRef as React.RefObject<HTMLSpanElement>} className="relative inline-block"
      onKeyDownCapture={(e) => {
        if (open && e.key === "Escape") { e.stopPropagation(); close(true); }
      }}>
      {enhanced}
      {open && (
        <div ref={menuRef} id={menuId} role="menu" aria-label={label}
          className="gui-menu gui-scroll"
          style={{
            top: "calc(100% + .45rem)", maxHeight: "20rem",
            borderRadius: "var(--gui-radius-menu, 1rem)",
            [align === "end" ? "insetInlineEnd" : "insetInlineStart"]: 0,
          }}
          onKeyDown={(e) => {
            if (e.key === "Tab") { close(false); return; }
            rovingKey(e, '[role^="menuitem"]', "vertical");
          }}>
          {typeof children === "function" ? children(() => close(true)) : children}
        </div>
      )}
    </span>
  );
}
export const DropdownMenuItem = MenuItem;
export const DropdownMenuLabel = MenuLabel;
export const DropdownMenuSeparator = MenuSeparator;
export function DropdownMenuCheckboxItem({ checked, ...props }:
  React.ComponentProps<typeof MenuItem> & { checked: boolean }) {
  return <MenuItem checked={checked} {...props} />;
}

/* ------------------------------------------------- Card parts + Progress */
/** Card itself lives in primitives.tsx; these are its familiar parts. */
export const CardHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("grid gap-1 px-5 pt-5 sm:px-6", className)} {...props} />
);
export const CardTitle = ({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("text-base font-extrabold leading-snug", className)} {...props} />
);
export const CardDescription = ({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-sm leading-relaxed gui-muted", className)} {...props} />
);
export const CardContent = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("px-5 py-4 sm:px-6", className)} {...props} />
);
export const CardFooter = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-wrap items-center gap-2 px-5 pb-5 sm:px-6", className)} {...props} />
);
/** Familiar alias for ProgressBar (primitives.tsx). */
export const Progress = ProgressBar;
