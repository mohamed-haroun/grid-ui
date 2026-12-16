/**
 * @gridui
 * name: extras
 * title: Extras — stats, charts, kanban, chat, command palette & more
 * titleAr: إضافات — إحصائيات ورسوم وكانبان ومحادثة ولوحة أوامر
 * description: Fifteen interactive blocks beyond the core set: stat cards (3 variants), SVG charts (bar/line/donut), calendar, tabs, accordion, avatar stack, progress ring, stepper, toasts, drag-and-drop kanban, chat, command palette, pricing, empty states and skeletons. Arabic RTL and English, themed by --gui-* CSS variables.
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies:
 * categories: data, feedback, navigation, commerce
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownRight, ArrowUpRight, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleAlert, CircleCheck, GripVertical, Inbox, Info, Loader2, Minus, Plus, Search, SearchX,
  Send, Sparkles, X, type LucideIcon,
} from "lucide-react";

export type Locale = "en" | "ar";
export const t = (locale: Locale, en: string, ar: string) => (locale === "ar" ? ar : en);
export const fmtNum = (value: number, locale: Locale = "en") =>
  new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(value);
export const fmtMoney = (value: number, locale: Locale = "en", currency = "EGP") =>
  new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);

/** Theme tokens. Resolution order: --gui-* (override per block/app), then the
 *  GridUI core theme variables (--paper/--surface/--primary/… from styles.css,
 *  so extras follow the warm/kit/violet/ocean/dark themes automatically),
 *  then a hard fallback so a copied block works with no CSS setup at all. */
export const gui = {
  bg: "var(--gui-bg,var(--paper,#f8fafc))", surface: "var(--gui-surface,var(--surface,#ffffff))",
  ink: "var(--gui-ink,var(--ink,#0f172a))", muted: "var(--gui-muted,var(--muted,#475569))",
  brand: "var(--gui-brand,var(--primary,#2563eb))", brandInk: "var(--gui-brand-ink,var(--primary-ink,#ffffff))",
  accent: "var(--gui-accent-strong,var(--gui-accent,#b45309))", line: "var(--gui-line,var(--line,#d7e0ec))",
  danger: "var(--gui-danger,#c62828)", success: "var(--gui-success,#136c36)",
  radius: "min(var(--gui-radius,1rem),1.25rem)",
} as const;
export const cardStyle = { background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius, color: gui.ink } as const;
export const soft = (color: string, pct = 12) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/** Keyframes the extras rely on. Rendered once per component that needs it;
 *  duplicate <style> tags are harmless and keep copied blocks self-contained. */
let keyframesInjected = false;
export function GuiKeyframes() {
  if (!keyframesInjected && typeof document !== "undefined"
    && !document.getElementById("gridui-extras-keyframes")) {
    keyframesInjected = true;
    const el = document.createElement("style");
    el.id = "gridui-extras-keyframes";
    el.textContent = `
      @keyframes gui-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
      @keyframes gui-pop{0%{transform:scale(.92)}60%{transform:scale(1.04)}100%{transform:scale(1)}}
      @keyframes gui-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
      @keyframes gui-toast-in{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}
      @keyframes gui-typing{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-4px);opacity:1}}
      .gui-anim:focus-visible,button.gui-anim:focus-visible,a.gui-anim:focus-visible{outline:2px solid var(--gui-brand,#2563eb);outline-offset:2px}
      input:focus-visible,textarea:focus-visible{outline:2px solid var(--gui-brand,#2563eb);outline-offset:1px}
      @media (prefers-reduced-motion: reduce){
        .gui-anim,.gui-anim *{animation:none!important;transition:none!important}
        .gui-anim:hover{transform:none!important}
      }
      @media (forced-colors: active){.gui-anim:focus-visible{outline:2px solid Highlight}}
    `;
    document.head.appendChild(el);
  }
  return null;
}
const rise = "gui-anim [animation:gui-rise_.45s_cubic-bezier(.22,1,.36,1)_both]";

/* ------------------------------------------------------------------ */
/* StatCard — plain | gradient | compact, optional sparkline + delta   */
/* ------------------------------------------------------------------ */
export function StatCard({ locale = "en", label, value, delta, hint, icon: Icon, spark, variant = "plain", onClick }: {
  locale?: Locale; label: string; value: string; delta?: number; hint?: string;
  icon?: LucideIcon; spark?: number[]; variant?: "plain" | "gradient" | "compact"; onClick?: () => void;
}) {
  const up = (delta ?? 0) >= 0;
  const DeltaIcon = up ? ArrowUpRight : ArrowDownRight;
  const deltaChip = delta !== undefined && (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold"
      aria-label={t(locale, `${up ? "Up" : "Down"} ${Math.abs(delta)}%`,
        `${up ? "زيادة" : "نقصان"} ${fmtNum(Math.abs(delta), locale)}٪`)}
      style={variant === "gradient"
        ? { background: "rgb(255 255 255/.22)", color: "#fff" }
        : { background: soft(up ? gui.success : gui.danger), color: up ? gui.success : gui.danger }}>
      <DeltaIcon className="size-3.5 rtl:-scale-x-100" aria-hidden />
      <span style={{ unicodeBidi: "isolate" }}>{fmtNum(Math.abs(delta), locale)}%</span>
    </span>
  );
  const sparkline = spark && spark.length > 1 && (() => {
    const max = Math.max(...spark), min = Math.min(...spark), span = max - min || 1;
    const pts = spark.map((v, i) => `${(i / (spark.length - 1)) * 96},${30 - ((v - min) / span) * 26}`).join(" ");
    return (
      <svg viewBox="0 0 96 32" className="h-7 w-16 shrink-0 sm:h-8 sm:w-20" aria-hidden>
        <polyline points={pts} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          stroke={variant === "gradient" ? "#fff" : gui.brand} />
      </svg>
    );
  })();
  if (variant === "compact") {
    const CompactTag = onClick ? "button" : "div";
    return (
      <CompactTag type={onClick ? "button" : undefined} onClick={onClick}
        className={`${rise} flex w-full items-center gap-3 p-4 text-start ${onClick ? "cursor-pointer transition hover:-translate-y-0.5" : ""}`}
        style={cardStyle}>
        {Icon && <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: soft(gui.brand), color: gui.brand }}><Icon className="size-5" aria-hidden /></span>}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-snug" style={{ color: gui.muted }}>{label}</p>
          <p className="break-words text-xl font-black leading-tight" style={{ fontVariantNumeric: "tabular-nums", unicodeBidi: "isolate" }}>{value}</p>
          {hint && <p className="mt-0.5 text-[13px] font-semibold leading-snug" style={{ color: gui.muted }}>{hint}</p>}
        </div>
        <span className="hidden shrink-0 sm:block">{sparkline}</span>
        {deltaChip}
      </CompactTag>
    );
  }
  const gradient = variant === "gradient";
  const Tag = onClick ? "button" : "div";
  return (
    <Tag type={onClick ? "button" : undefined}
      className={`${rise} relative block w-full overflow-hidden p-5 text-start ${onClick ? "cursor-pointer transition hover:-translate-y-0.5" : ""}`}
      style={gradient
        ? { background: `linear-gradient(135deg, ${gui.brand}, color-mix(in srgb, ${gui.brand} 55%, ${gui.accent}))`, borderRadius: gui.radius, color: "#fff" }
        : cardStyle}
      onClick={onClick}>
      <GuiKeyframes />
      {gradient && <Sparkles className="absolute -end-3 -top-3 size-24 opacity-15" aria-hidden />}
      <div className="relative flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-bold leading-snug" style={{ color: gradient ? "rgb(255 255 255/.85)" : gui.muted }}>{label}</p>
        {Icon && <span className="grid size-10 flex-none place-items-center rounded-xl" style={{ background: gradient ? "rgb(255 255 255/.2)" : soft(gui.accent, 16), color: gradient ? "#fff" : gui.accent }}><Icon className="size-4.5" aria-hidden /></span>}
      </div>
      <p className="relative mt-1 break-words text-2xl font-black xl:text-3xl" style={{ fontVariantNumeric: "tabular-nums", unicodeBidi: "isolate" }}>{value}</p>
      <div className="relative mt-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">{deltaChip}{hint && <span className="text-[13px] font-semibold leading-snug" style={{ color: gradient ? "rgb(255 255 255/.8)" : gui.muted }}>{hint}</span>}</div>
        {sparkline}
      </div>
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Chart — bar | line | donut, pure SVG, hover value, RTL-safe labels  */
/* ------------------------------------------------------------------ */
export type ChartPoint = { label: string; value: number; color?: string };
const palette = ["#0b6e4f", "#b45309", "#2563eb", "#be185d", "#7c3aed", "#0e7490", "#c2410c"];
export function Chart({ locale = "en", type = "bar", data, height = 180, format }: {
  locale?: Locale; type?: "bar" | "line" | "donut"; data: ChartPoint[]; height?: number;
  format?: (value: number) => string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const fmt = format ?? ((v: number) => fmtNum(v, locale));
  const max = Math.max(...data.map((d) => Math.max(d.value, 0)), 1);
  if (!data.length) return <EmptyState locale={locale} variant="search" />;
  if (type === "donut") {
    const total = data.reduce((s, d) => s + d.value, 0) || 1;
    const r = 62, c = 2 * Math.PI * r;
    let offset = 0;
    return (
      <div className="flex flex-wrap items-center gap-5">
        <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label={data.map((d) => `${d.label}: ${fmt(d.value)}`).join(", ")}>
          {data.map((d, i) => {
            const frac = d.value / total;
            const seg = (
              <circle key={d.label} cx="80" cy="80" r={r} fill="none" strokeWidth={hover === i ? 26 : 20}
                stroke={d.color ?? palette[i % palette.length]} strokeDasharray={`${Math.max(frac * c - 3, 0)} ${c}`}
                strokeDashoffset={-offset * c} transform="rotate(-90 80 80)"
                style={{ transition: "stroke-width .2s ease", cursor: "pointer" }}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <title>{d.label}: {fmt(d.value)}</title>
              </circle>
            );
            offset += frac;
            return seg;
          })}
          <text x="80" y="76" textAnchor="middle" fontSize="20" fontWeight="900" fill={gui.ink}>
            {fmt(hover !== null ? data[hover].value : total)}
          </text>
          <text x="80" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill={gui.muted}>
            {hover !== null ? (data[hover].label.length > 16 ? `${data[hover].label.slice(0, 15)}…` : data[hover].label) : t(locale, "Total", "الإجمالي")}
          </text>
        </svg>
        <ul className="grid min-w-36 flex-1 gap-1.5 text-sm">
          {data.map((d, i) => (
            <li key={d.label}>
              <button type="button" className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 py-1 text-start font-semibold transition"
                style={{ background: hover === i ? soft(gui.brand, 8) : "transparent" }}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: d.color ?? palette[i % palette.length] }} aria-hidden />
                <span className="min-w-0 flex-1 truncate" title={d.label}>{d.label}</span>
                <span style={{ color: gui.muted, fontVariantNumeric: "tabular-nums" }}>{fmtNum(Math.round((d.value / total) * 100), locale)}%</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (type === "line") {
    const w = 560, h = height, pad = 14;
    const pts = data.map((d, i) => [pad + (i / Math.max(data.length - 1, 1)) * (w - pad * 2), h - 24 - (d.value / max) * (h - 48)] as const);
    const line = pts.map((p) => p.join(",")).join(" ");
    return (
      <div>
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={data.map((d) => `${d.label}: ${fmt(d.value)}`).join(", ")}>
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <line key={f} x1={pad} x2={w - pad} y1={h - 24 - f * (h - 48)} y2={h - 24 - f * (h - 48)} stroke={gui.line} strokeDasharray="3 5" />
          ))}
          <polygon points={`${pad},${h - 24} ${line} ${w - pad},${h - 24}`} fill={soft(gui.brand, 14)} />
          <polyline points={line} fill="none" stroke={gui.brand} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {pts.map(([x, y], i) => (
            <g key={data[i].label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={hover === i ? 6 : 4} fill={gui.surface} stroke={gui.brand} strokeWidth="3" style={{ transition: "r .15s ease" }} />
              {hover === i && <text x={x} y={Math.max(y - 12, 14)} textAnchor="middle" fontSize="13" fontWeight="900" fill={gui.ink}>{fmt(data[i].value)}</text>}
              {(data.length <= 8 || i % Math.ceil(data.length / 8) === 0 || i === data.length - 1) &&
                <text x={x} y={h - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill={gui.muted}>{data[i].label}</text>}
            </g>
          ))}
        </svg>
      </div>
    );
  }
  return (
    <div className="flex items-end gap-2 sm:gap-3" style={{ height }} role="img"
      aria-label={data.map((d) => `${d.label}: ${fmt(d.value)}`).join(", ")}>
      {data.map((d, i) => (
        <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
          onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <span className="text-xs font-extrabold transition-opacity" style={{ opacity: hover === i ? 1 : 0.85, color: hover === i ? gui.ink : gui.muted, fontVariantNumeric: "tabular-nums" }}>{fmt(d.value)}</span>
          <div className="gui-anim w-full max-w-12 rounded-t-xl transition-all duration-500"
            style={{
              height: `${Math.max((Math.max(d.value, 0) / max) * 72, 3)}%`,
              background: d.color ?? (hover === i ? gui.accent : `linear-gradient(180deg, ${gui.brand}, color-mix(in srgb, ${gui.brand} 65%, transparent))`),
            }} />
          <span className="w-full truncate text-center text-xs font-bold" title={d.label} style={{ color: gui.muted }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar — month grid, events, keyboard-friendly day buttons        */
/* ------------------------------------------------------------------ */
export function Calendar({ locale = "en", value, onChange, events = {}, min, max }: {
  locale?: Locale; value?: Date; onChange?: (date: Date) => void;
  events?: Record<string, number>; min?: Date; max?: Date;
}) {
  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, []);
  const [cursor, setCursor] = useState(() => { const d = value ?? today; return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState<Date | undefined>(value);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (value) setSelected(value); }, [value]);
  const intl = locale === "ar" ? "ar-EG-u-nu-latn" : "en-US";
  const firstDay = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // weeks start Monday
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const cells: Array<Date | null> = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth(), i + 1)),
  ];
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(intl, { weekday: "short" }).format(new Date(2024, 0, 1 + i))); // 2024-01-01 = Monday
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const move = (months: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + months, 1));
  const navBtn = "gui-anim grid size-11 place-items-center rounded-full border transition hover:-translate-y-px";
  return (
    <div className="p-4" style={cardStyle}>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" className={navBtn} style={{ borderColor: gui.line }} onClick={() => move(-1)} aria-label={t(locale, "Previous month", "الشهر اللي فات")}>
          <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
        </button>
        <p className="flex items-center gap-2 font-black">
          <CalendarDays className="size-4" style={{ color: gui.brand }} aria-hidden />
          {new Intl.DateTimeFormat(intl, { month: "long", year: "numeric" }).format(cursor)}
        </p>
        <button type="button" className={navBtn} style={{ borderColor: gui.line }} onClick={() => move(1)} aria-label={t(locale, "Next month", "الشهر الجاي")}>
          <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
        </button>
      </div>
      <div aria-hidden className="grid grid-cols-7 gap-1 text-center text-[13px] font-extrabold" style={{ color: gui.muted }}>
        {weekdays.map((d, i) => <span key={i} className="py-1">{d}</span>)}
      </div>
      <div ref={gridRef} role="group"
        aria-label={new Intl.DateTimeFormat(intl, { month: "long", year: "numeric" }).format(cursor)}
        className="grid grid-cols-7 gap-1"
        onKeyDown={(e) => {
          const deltas: Record<string, number> = {
            ArrowRight: locale === "ar" ? -1 : 1, ArrowLeft: locale === "ar" ? 1 : -1,
            ArrowDown: 7, ArrowUp: -7, PageDown: 30, PageUp: -30,
          };
          if (!(e.key in deltas)) return;
          const current = (document.activeElement as HTMLElement)?.dataset?.date;
          if (!current) return;
          e.preventDefault();
          const [y, m, d] = current.split("-").map(Number);
          const next = new Date(y, m - 1, d + deltas[e.key]);
          if ((min && next < min) || (max && next > max)) return;
          setFocusedKey(key(next));
          if (next.getMonth() !== cursor.getMonth() || next.getFullYear() !== cursor.getFullYear()) {
            setCursor(new Date(next.getFullYear(), next.getMonth(), 1));
          }
          requestAnimationFrame(() =>
            gridRef.current?.querySelector<HTMLElement>(`[data-date="${key(next)}"]`)?.focus());
        }}>
        {cells.map((day, i) => {
          if (!day) return <span key={`x${i}`} />;
          const isToday = day.getTime() === today.getTime();
          const isSelected = selected && day.getTime() === new Date(selected).setHours(0, 0, 0, 0);
          const disabled = (min && day < min) || (max && day > max);
          const count = events[key(day)] ?? 0;
          const dayKey = key(day);
          const focusInMonth = focusedKey?.startsWith(
            `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-`);
          const roving = focusedKey === dayKey
            || (!focusInMonth && day.getDate() === 1);
          return (
            <button key={dayKey} type="button" data-date={dayKey} disabled={!!disabled}
              tabIndex={roving && !disabled ? 0 : -1}
              aria-pressed={!!isSelected} aria-current={isToday ? "date" : undefined}
              aria-label={new Intl.DateTimeFormat(intl, { dateStyle: "full" }).format(day)
                + (count > 0 ? t(locale, `, ${count} event${count === 1 ? "" : "s"}`,
                    `، ${fmtNum(count, locale)} حدث`) : "")}
              onFocus={() => setFocusedKey(dayKey)}
              onClick={() => { setSelected(day); onChange?.(day); }}
              className="relative grid aspect-square min-h-11 place-items-center rounded-xl text-sm font-bold transition enabled:hover:-translate-y-px disabled:opacity-30"
              style={{
                background: isSelected ? gui.brand : isToday ? soft(gui.accent, 22) : "transparent",
                color: isSelected ? gui.brandInk : gui.ink,
                boxShadow: isToday ? `inset 0 0 0 2px ${isSelected ? gui.brandInk : gui.accent}` : undefined,
              }}>
              {fmtNum(day.getDate(), locale)}
              {count > 0 && (
                <span className="absolute bottom-1 flex gap-0.5" aria-hidden>
                  {Array.from({ length: Math.min(count, 3) }).map((_, j) => (
                    <span key={j} className="size-1 rounded-full" style={{ background: isSelected ? gui.brandInk : gui.accent }} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <button type="button" className="mt-3 min-h-11 w-full rounded-full py-1.5 text-sm font-extrabold transition hover:opacity-80"
        style={{ background: soft(gui.brand, 10), color: gui.brand }}
        onClick={() => { setCursor(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(today); onChange?.(today); }}>
        {t(locale, "Jump to today", "ارجع لانهاردة")}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tabs — pills | underline | boxed, arrow-key navigation              */
/* ------------------------------------------------------------------ */
export function Tabs({ locale = "en", tabs, variant = "pills", defaultId, onChange }: {
  locale?: Locale; tabs: Array<{ id: string; label: string; badge?: number; content: ReactNode }>;
  variant?: "pills" | "underline" | "boxed"; defaultId?: string; onChange?: (id: string) => void;
}) {
  const [active, setActive] = useState(defaultId ?? tabs[0]?.id);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const select = (id: string) => { setActive(id); onChange?.(id); };
  const baseId = useRef(`gui-tabs-${Math.random().toString(36).slice(2, 8)}`).current;
  const onKey = (e: React.KeyboardEvent, index: number) => {
    const rtl = (e.currentTarget as HTMLElement).closest("[dir]")?.getAttribute("dir") === "rtl"
      || document.dir === "rtl";
    const dir = rtl ? -1 : 1;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (index + dir + tabs.length) % tabs.length;
    if (e.key === "ArrowLeft") next = (index - dir + tabs.length) % tabs.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tabs.length - 1;
    if (next !== null) { e.preventDefault(); select(tabs[next].id); refs.current[next]?.focus(); }
  };
  return (
    <div>
      <div role="tablist" className={variant === "boxed" ? "scrollbar-none mb-4 inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl p-1" : variant === "underline" ? "scrollbar-none mb-4 flex gap-2 overflow-x-auto" : "mb-4 flex flex-wrap gap-2"}
        style={variant === "boxed" ? { background: soft(gui.ink, 6) } : variant === "underline" ? { borderBottom: `1px solid ${gui.line}` } : undefined}>
        {tabs.map((tab, i) => {
          const isActive = active === tab.id;
          const style = variant === "underline"
            ? { borderBottom: `3px solid ${isActive ? gui.accent : "transparent"}`, color: isActive ? gui.ink : gui.muted }
            : isActive
              ? { background: gui.brand, color: gui.brandInk, boxShadow: `0 6px 16px ${soft(gui.brand, 35)}` }
              : { background: variant === "boxed" ? "transparent" : gui.surface, color: gui.muted, border: variant === "pills" ? `1px solid ${gui.line}` : undefined };
          return (
            <button key={tab.id} type="button" id={`${baseId}-tab-${tab.id}`} role="tab"
              aria-selected={isActive} aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              ref={(el) => { refs.current[i] = el; }} onClick={() => select(tab.id)} onKeyDown={(e) => onKey(e, i)}
              className={`gui-anim inline-flex min-h-11 flex-none items-center gap-1.5 whitespace-nowrap text-sm font-extrabold transition ${variant === "underline" ? "-mb-px px-3 py-2" : "rounded-[10px] px-4 py-2"}`}
              style={style}>
              {tab.label}
              {tab.badge !== undefined && (
                <span className="rounded-full px-2 py-0.5 text-xs font-black" style={{ background: isActive && variant !== "underline" ? "rgb(255 255 255/.25)" : soft(gui.accent, 25), color: isActive && variant !== "underline" ? "#fff" : gui.ink }}>
                  {fmtNum(tab.badge, locale)}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${baseId}-panel-${active}`} aria-labelledby={`${baseId}-tab-${active}`}
        key={active} className={rise}><GuiKeyframes />{tabs.find((x) => x.id === active)?.content}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Accordion — single or multi-open, smooth height                     */
/* ------------------------------------------------------------------ */
export function Accordion({ items, multiple = false, defaultOpen = [0] }: {
  items: Array<{ title: string; body: ReactNode; icon?: LucideIcon }>; multiple?: boolean; defaultOpen?: number[];
}) {
  const [open, setOpen] = useState<number[]>(defaultOpen);
  const baseId = useRef(`gui-acc-${Math.random().toString(36).slice(2, 8)}`).current;
  const toggle = (i: number) => setOpen((prev) =>
    prev.includes(i) ? prev.filter((x) => x !== i) : multiple ? [...prev, i] : [i]);
  return (
    <div className="grid gap-2.5">
      {items.map((item, i) => {
        const isOpen = open.includes(i);
        return (
          <div key={item.title} className="overflow-hidden" style={{ ...cardStyle, borderColor: isOpen ? soft(gui.brand, 45) : gui.line }}>
            <h3 className="m-0 text-base">
              <button type="button" id={`${baseId}-btn-${i}`} aria-controls={`${baseId}-panel-${i}`}
                className="gui-anim flex min-h-11 w-full items-center gap-3 p-4 text-start font-extrabold leading-snug transition-colors hover:bg-[color-mix(in_srgb,var(--gui-ink,#0f172a)_4%,transparent)]"
                aria-expanded={isOpen} onClick={() => toggle(i)}>
              {item.icon && <span className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ background: soft(gui.brand, 10), color: gui.brand }}><item.icon className="size-4" aria-hidden /></span>}
              <span className="min-w-0 flex-1 break-words">{item.title}</span>
              <ChevronDown className="size-4 shrink-0 transition-transform duration-300" style={{ transform: isOpen ? "rotate(180deg)" : undefined, color: gui.muted }} aria-hidden />
              </button>
            </h3>
            <div id={`${baseId}-panel-${i}`} role="region" aria-labelledby={`${baseId}-btn-${i}`}
              aria-hidden={!isOpen || undefined}
              {...(!isOpen ? { inert: true } as Record<string, unknown> : {})}
              className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0 }}>
              <div className="overflow-hidden"><div className="px-4 pb-4 text-sm leading-[1.8]" style={{ color: gui.muted }}>{item.body}</div></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* AvatarStack + Avatar                                                */
/* ------------------------------------------------------------------ */
const avatarColors = ["#0b6e4f", "#1d4ed8", "#b45309", "#be185d", "#6d28d9", "#0e7490", "#c2410c"];
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("\u200c").toUpperCase();
export function Avatar({ name, size = 36, ring = true }: { name: string; size?: number; ring?: boolean }) {
  const color = avatarColors[[...name].reduce((s, ch) => s + ch.charCodeAt(0), 0) % avatarColors.length];
  return (
    <span title={name} role="img" aria-label={name} className="grid shrink-0 place-items-center rounded-full font-extrabold text-white"
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 60%, #000))`, fontSize: Math.max(size * 0.36, 10), lineHeight: 1, boxShadow: ring ? `0 0 0 2px ${gui.surface}` : undefined }}>
      {initials(name)}
    </span>
  );
}
export function AvatarStack({ locale = "en", names, max = 4, size = 36 }: { locale?: Locale; names: string[]; max?: number; size?: number }) {
  return (
    <div className="flex items-center" role="img" aria-label={names.join(", ")}>
      {names.slice(0, max).map((name, i) => (
        <span key={name} aria-hidden className="transition hover:-translate-y-1" style={{ marginInlineStart: i ? -size * 0.28 : 0, zIndex: max - i }}>
          <Avatar name={name} size={size} />
        </span>
      ))}
      {names.length > max && (
        <span aria-hidden className="grid shrink-0 place-items-center rounded-full font-extrabold"
          style={{ width: size, height: size, marginInlineStart: -size * 0.28, background: soft(gui.ink, 10), color: gui.ink, fontSize: size * 0.34, boxShadow: `0 0 0 2px ${gui.surface}` }}>
          +{fmtNum(names.length - max, locale)}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ProgressRing + ProgressBar                                          */
/* ------------------------------------------------------------------ */
export function ProgressRing({ locale = "en", value, label, size = 96, color }: {
  locale?: Locale; value: number; label?: string; size?: number; color?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const stroke = size * 0.1, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="grid justify-items-center gap-1.5">
      <svg width={size} height={size} role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${fmtNum(clamped, locale)}%`} aria-label={label}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={gui.line} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color ?? gui.brand} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - clamped / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)" }} />
        <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontWeight="900" fontSize={size * 0.22} fill={gui.ink}>
          {fmtNum(clamped, locale)}%
        </text>
      </svg>
      {label && <span className="text-sm font-bold" style={{ color: gui.muted }}>{label}</span>}
    </div>
  );
}
export function ProgressBar({ value, color, label, locale = "en" }: { value: number; color?: string; label?: string; locale?: Locale }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex justify-between text-[13px] font-extrabold">
          <span>{label}</span><span style={{ color: gui.muted, unicodeBidi: "isolate" }}>{fmtNum(clamped, locale)}%</span>
        </div>
      )}
      <div className="h-2.5 overflow-hidden rounded-full" style={{ background: soft(gui.ink, 8) }}
        role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${fmtNum(clamped, locale)}%`} aria-label={label}>
        <div className="gui-anim h-full rounded-full transition-all duration-700"
          style={{ width: `${clamped}%`, background: color ? `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 65%, transparent))` : `linear-gradient(90deg, ${gui.brand}, ${gui.accent})` }} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stepper — horizontal | vertical                                     */
/* ------------------------------------------------------------------ */
export function Stepper({ steps, current, orientation = "horizontal", onStep }: {
  steps: Array<{ label: string; hint?: string }>; current: number;
  orientation?: "horizontal" | "vertical"; onStep?: (index: number) => void;
}) {
  const dot = (i: number) => {
    const done = i < current, active = i === current;
    return (
      <span className="gui-anim grid size-9 shrink-0 place-items-center rounded-full text-sm font-black transition-all"
        style={{
          background: done || active ? gui.brand : gui.surface, color: done || active ? gui.brandInk : gui.muted,
          border: `2px solid ${done || active ? gui.brand : gui.line}`,
          boxShadow: active ? `0 0 0 5px ${soft(gui.brand, 18)}` : undefined,
          animation: active ? "gui-pop .35s ease both" : undefined,
        }}>
        {done ? <Check className="size-4" aria-hidden /> : i + 1}
      </span>
    );
  };
  const stepLabel = (step: { label: string }, i: number) =>
    `${i + 1}/${steps.length}: ${step.label}${i < current ? " ✓" : ""}`;
  if (orientation === "vertical") {
    return (
      <ol className="grid">
        {steps.map((step, i) => {
          const inner = (<>
            {dot(i)}
            <span className="pt-1.5">
              <span className="block font-extrabold" style={{ color: i <= current ? gui.ink : gui.muted }}>{step.label}</span>
              {step.hint && <span className="block text-[13px] font-semibold leading-snug" style={{ color: gui.muted }}>{step.hint}</span>}
            </span>
          </>);
          return (
          <li key={step.label} className="relative flex gap-3 pb-6 last:pb-0">
            {i < steps.length - 1 && <span className="absolute start-[17px] top-10 h-[calc(100%-2.5rem)] w-0.5" style={{ background: i < current ? gui.brand : gui.line }} aria-hidden />}
            {onStep ? (
              <button type="button" onClick={() => onStep(i)} aria-current={i === current ? "step" : undefined}
                aria-label={stepLabel(step, i)}
                className="flex min-h-11 items-start gap-3 text-start">{inner}</button>
            ) : (
              <span aria-current={i === current ? "step" : undefined} aria-label={stepLabel(step, i)}
                className="flex items-start gap-3">{inner}</span>
            )}
          </li>
          );
        })}
      </ol>
    );
  }
  return (
    <ol className="scrollbar-none flex items-start overflow-x-auto pb-1">
      {steps.map((step, i) => (
        <li key={step.label} className={`flex min-w-20 items-start ${i < steps.length - 1 ? "flex-1" : ""}`}>
          {onStep ? (
            <button type="button" onClick={() => onStep(i)} aria-current={i === current ? "step" : undefined}
              aria-label={stepLabel(step, i)}
              className="grid min-h-11 justify-items-center gap-1.5 text-center">
              {dot(i)}
              <span className="max-w-24 text-[13px] font-extrabold leading-snug" style={{ color: i <= current ? gui.ink : gui.muted }}>{step.label}</span>
              {step.hint && <span className="max-w-24 text-xs font-semibold leading-snug" style={{ color: gui.muted }}>{step.hint}</span>}
            </button>
          ) : (
            <span aria-current={i === current ? "step" : undefined} aria-label={stepLabel(step, i)}
              className="grid justify-items-center gap-1.5 text-center">
              {dot(i)}
              <span className="max-w-24 text-[13px] font-extrabold leading-snug" style={{ color: i <= current ? gui.ink : gui.muted }}>{step.label}</span>
              {step.hint && <span className="max-w-24 text-xs font-semibold leading-snug" style={{ color: gui.muted }}>{step.hint}</span>}
            </span>
          )}
          {i < steps.length - 1 && (
            <span className="mx-2 mt-[17px] h-0.5 flex-1 rounded-full transition-all duration-500" style={{ background: i < current ? gui.brand : gui.line }} aria-hidden />
          )}
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* Toasts — useToast() hook + viewport, auto-dismiss, action button    */
/* ------------------------------------------------------------------ */
export type ToastKind = "success" | "error" | "info";
export type ToastItem = { id: number; kind: ToastKind; title: string; body?: string; actionLabel?: string; onAction?: () => void };
const toastIcons: Record<ToastKind, LucideIcon> = { success: CircleCheck, error: CircleAlert, info: Info };
const toastColors: Record<ToastKind, string> = { success: gui.success, error: gui.danger, info: gui.brand };
export function ToastViewport({ locale = "en", toasts, onDismiss, onPause, onResume }: {
  locale?: Locale; toasts: ToastItem[]; onDismiss: (id: number) => void;
  onPause?: (id: number) => void; onResume?: (id: number) => void;
}) {
  return (
    <div className="pointer-events-none fixed end-4 z-50 grid w-[min(92vw,360px)] gap-2" style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }} aria-live="polite">
      <GuiKeyframes />
      {toasts.map((toast) => {
        const Icon = toastIcons[toast.kind];
        return (
          <div key={toast.id} role={toast.kind === "error" ? "alert" : "status"}
            onMouseEnter={() => onPause?.(toast.id)} onMouseLeave={() => onResume?.(toast.id)}
            onFocus={() => onPause?.(toast.id)} onBlur={() => onResume?.(toast.id)}
            className="gui-anim pointer-events-auto flex items-start gap-3 p-4 shadow-xl [animation:gui-toast-in_.35s_cubic-bezier(.22,1,.36,1)_both]"
            style={{ ...cardStyle, borderInlineStart: `4px solid ${toastColors[toast.kind]}` }}>
            <Icon className="mt-0.5 size-5 shrink-0" style={{ color: toastColors[toast.kind] }} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="font-extrabold leading-snug">{toast.title}</p>
              {toast.body && <p className="mt-0.5 text-sm" style={{ color: gui.muted }}>{toast.body}</p>}
              {toast.actionLabel && (
                <button type="button" className="mt-1 min-h-11 px-1 text-sm font-extrabold underline underline-offset-2" style={{ color: gui.brand }}
                  onClick={() => { toast.onAction?.(); onDismiss(toast.id); }}>{toast.actionLabel}</button>
              )}
            </div>
            <button type="button" onClick={() => onDismiss(toast.id)} aria-label={t(locale, "Dismiss", "اقفل")}
              className="grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-[color-mix(in_srgb,var(--gui-ink,#0f172a)_6%,transparent)]" style={{ color: gui.muted }}>
              <X className="size-4" aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
export function useToast(locale: Locale = "en", durationMs = 4200) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const remaining = useRef(new Map<number, { left: number; since: number }>());
  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id); remaining.current.delete(id);
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);
  const arm = useCallback((id: number, ms: number) => {
    remaining.current.set(id, { left: ms, since: Date.now() });
    timers.current.set(id, setTimeout(() => dismiss(id), ms));
  }, [dismiss]);
  const push = useCallback((kind: ToastKind, title: string, opts?: Omit<ToastItem, "id" | "kind" | "title">) => {
    const id = ++counter.current;
    setToasts((prev) => [...prev.slice(-3), { id, kind, title, ...opts }]);
    // Action (undo) toasts get longer, and pause on hover/focus.
    arm(id, opts?.actionLabel ? Math.max(durationMs, 10_000) : durationMs);
    return id;
  }, [arm, durationMs]);
  const pause = useCallback((id: number) => {
    const timer = timers.current.get(id), info = remaining.current.get(id);
    if (!timer || !info) return;
    clearTimeout(timer); timers.current.delete(id);
    remaining.current.set(id, { left: Math.max(0, info.left - (Date.now() - info.since)), since: Date.now() });
  }, []);
  const resume = useCallback((id: number) => {
    const info = remaining.current.get(id);
    if (!info || timers.current.has(id)) return;
    arm(id, Math.max(info.left, 1500));
  }, [arm]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  const viewport = <ToastViewport locale={locale} toasts={toasts} onDismiss={dismiss}
    onPause={pause} onResume={resume} />;
  return { toasts, push, dismiss, pause, resume, viewport };
}

/* ------------------------------------------------------------------ */
/* Kanban — HTML5 drag & drop + move buttons (touch / keyboard)        */
/* ------------------------------------------------------------------ */
export type KanbanCard = { id: string; title: string; tag?: string; meta?: string; assignees?: string[] };
export type KanbanColumn = { id: string; title: string; color?: string; cards: KanbanCard[] };
export function Kanban({ locale = "en", initial, onChange }: {
  locale?: Locale; initial: KanbanColumn[]; onChange?: (columns: KanbanColumn[]) => void;
}) {
  const [columns, setColumns] = useState(initial);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [announcement, setAnnouncement] = useState("");
  const update = (next: KanbanColumn[]) => { setColumns(next); onChange?.(next); };
  const moveCard = (cardId: string, toColumnId: string) => {
    const from = columns.find((c) => c.cards.some((x) => x.id === cardId));
    if (!from || from.id === toColumnId) return;
    const card = from.cards.find((x) => x.id === cardId)!;
    update(columns.map((c) =>
      c.id === from.id ? { ...c, cards: c.cards.filter((x) => x.id !== cardId) }
      : c.id === toColumnId ? { ...c, cards: [...c.cards, card] } : c));
    const dest = columns.find((c) => c.id === toColumnId);
    setAnnouncement(t(locale, `Moved “${card.title}” to ${dest?.title ?? ""}.`,
      `اتنقلت «${card.title}» لـ${dest?.title ?? ""}.`));
  };
  const addCard = (columnId: string) => {
    const title = (drafts[columnId] ?? "").trim();
    if (!title) return;
    update(columns.map((c) => c.id === columnId
      ? { ...c, cards: [...c.cards, { id: `${columnId}-${Date.now()}`, title }] } : c));
    setDrafts((d) => ({ ...d, [columnId]: "" }));
  };
  return (
    <div className="flex snap-x gap-4 overflow-x-auto pb-2">
      <GuiKeyframes />
      <p role="status" className="sr-only">{announcement}</p>
      {columns.map((column, colIndex) => (
        <section key={column.id} aria-label={column.title}
          className="flex w-[19rem] max-w-[86vw] shrink-0 snap-start flex-col gap-2.5 rounded-[18px] p-3 transition-colors"
          style={{ background: overCol === column.id ? soft(column.color ?? gui.brand, 12) : soft(gui.ink, 4), outline: overCol === column.id ? `2px dashed ${column.color ?? gui.brand}` : "2px dashed transparent" }}
          onDragOver={(e) => { e.preventDefault(); setOverCol(column.id); }}
          onDragLeave={() => setOverCol(null)}
          onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain") || dragId; if (id) moveCard(id, column.id); setOverCol(null); setDragId(null); }}>
          <header className="flex items-center gap-2 px-1 pt-1">
            <span className="size-2.5 rounded-full" style={{ background: column.color ?? gui.brand }} aria-hidden />
            <h3 className="flex-1 font-black">{column.title}</h3>
            <span className="rounded-full px-2 py-0.5 text-xs font-extrabold" style={{ background: gui.surface, color: gui.muted, fontVariantNumeric: "tabular-nums" }}>
              {fmtNum(column.cards.length, locale)}
            </span>
          </header>
          {column.cards.map((card) => (
            <article key={card.id} draggable
              onDragStart={(e) => { e.dataTransfer.setData("text/plain", card.id); setDragId(card.id); }}
              onDragEnd={() => { setDragId(null); setOverCol(null); }}
              className="group cursor-grab p-3.5 shadow-sm transition hover:-translate-y-0.5 active:cursor-grabbing"
              style={{ ...cardStyle, opacity: dragId === card.id ? 0.45 : 1 }}>
              <div className="flex items-start gap-1.5">
                <GripVertical className="mt-0.5 size-4 shrink-0 opacity-30" aria-hidden />
                <p dir="auto" className="min-w-0 flex-1 break-words font-bold leading-snug">{card.title}</p>
              </div>
              {(card.tag || card.meta || card.assignees) && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 ps-5">
                  {card.tag && <span className="rounded-full px-2.5 py-1 text-xs font-extrabold" style={{ background: soft(column.color ?? gui.brand, 14), color: column.color ?? gui.brand }}>{card.tag}</span>}
                  {card.meta && <span className="text-[13px] font-semibold" style={{ color: gui.muted }}>{card.meta}</span>}
                  <span className="ms-auto">{card.assignees && <AvatarStack locale={locale} names={card.assignees} max={3} size={24} />}</span>
                </div>
              )}
              <div className="mt-2 flex gap-1 ps-5 opacity-80 transition group-hover:opacity-100 focus-within:opacity-100">
                {colIndex > 0 && (
                  <button type="button" className="gui-anim min-h-11 rounded-full px-3 py-1 text-[13px] font-extrabold"
                    style={{ background: soft(gui.ink, 7) }}
                    aria-label={t(locale, `Move back: “${card.title}” to ${columns[colIndex - 1].title}`,
                      `رجّعها: «${card.title}» لـ${columns[colIndex - 1].title}`)}
                    onClick={() => moveCard(card.id, columns[colIndex - 1].id)}>
                    {t(locale, "← Move back", "رجّعها ←")}
                  </button>
                )}
                {colIndex < columns.length - 1 && (
                  <button type="button" className="gui-anim min-h-11 rounded-full px-3 py-1 text-[13px] font-extrabold"
                    style={{ background: soft(gui.brand, 12), color: gui.brand }}
                    aria-label={t(locale, `Move next: “${card.title}” to ${columns[colIndex + 1].title}`,
                      `انقلها لقدام: «${card.title}» لـ${columns[colIndex + 1].title}`)}
                    onClick={() => moveCard(card.id, columns[colIndex + 1].id)}>
                    {t(locale, "Move next →", "انقلها لقدام ←")}
                  </button>
                )}
              </div>
            </article>
          ))}
          {column.cards.length === 0 && (
            <p className="rounded-2xl border border-dashed p-4 text-center text-[13px] font-bold" style={{ borderColor: gui.line, color: gui.muted }}>
              {t(locale, "Drop cards here", "اسحب الكروت هنا")}
            </p>
          )}
          <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); addCard(column.id); }}>
            <input value={drafts[column.id] ?? ""} onChange={(e) => setDrafts((d) => ({ ...d, [column.id]: e.target.value }))}
              placeholder={t(locale, "New card…", "كارت جديد…")} aria-label={t(locale, `Add card to ${column.title}`, `ضيف كارت في ${column.title}`)}
              className="min-h-11 min-w-0 flex-1 rounded-xl px-3.5 py-2 text-base font-semibold"
              style={{ background: gui.surface, border: `1px solid ${gui.line}`, color: gui.ink }} />
            <button type="submit" aria-label={t(locale, "Add card", "ضيف الكارت")}
              className="gui-anim grid size-11 shrink-0 place-items-center rounded-full text-white transition hover:scale-105" style={{ background: gui.brand, color: gui.brandInk }}>
              <Plus className="size-4" aria-hidden />
            </button>
          </form>
        </section>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chat — bubbles, typing indicator, quick replies                     */
/* ------------------------------------------------------------------ */
export type ChatMessage = { id: string; from: "me" | "them"; text: string; time?: string; name?: string };
export function Chat({ locale = "en", title, subtitle, initial = [], quickReplies = [], onSend, typing = false }: {
  locale?: Locale; title: string; subtitle?: string; initial?: ChatMessage[];
  quickReplies?: string[]; onSend?: (text: string) => void; typing?: boolean;
}) {
  const [messages, setMessages] = useState(initial);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !nearBottom.current) return; // don't yank readers of history
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo?.({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [messages, typing]);
  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((m) => [...m, { id: `m-${Date.now()}`, from: "me", text: clean, time: new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-US", { hour: "numeric", minute: "2-digit" }).format(new Date()) }]);
    setDraft("");
    onSend?.(clean);
  };
  return (
    <div className="flex flex-col overflow-hidden" style={cardStyle}>
      <GuiKeyframes />
      <header className="flex items-center gap-3 border-b p-4" style={{ borderColor: gui.line }}>
        <span className="relative"><Avatar name={title} size={40} />
          <span className="absolute bottom-0 end-0 size-3 rounded-full border-2" style={{ background: gui.success, borderColor: gui.surface }} aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-black">{title}</p>
          {subtitle && <p className="truncate text-[13px] font-semibold" style={{ color: gui.muted }}>{subtitle}</p>}
        </div>
      </header>
      <div ref={scrollRef} role="log" aria-live="polite" aria-relevant="additions"
        aria-label={title}
        onScroll={(e) => {
          const el = e.currentTarget;
          nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="grid max-h-80 gap-2.5 overflow-y-auto p-4" style={{ background: soft(gui.ink, 3) }}>
        {messages.length === 0 && !typing && (
          <p className="py-8 text-center text-sm font-semibold" style={{ color: gui.muted }}>
            {t(locale, "No messages yet — say hello.", "لسه مفيش رسائل — ابدأ الكلام.")}
          </p>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.from === "me" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[88%] px-3.5 py-2.5 sm:max-w-[80%] ${rise}`}
              style={msg.from === "me"
                ? { background: gui.brand, color: gui.brandInk, borderRadius: "1.1rem", borderEndEndRadius: ".3rem" }
                : { background: gui.surface, color: gui.ink, border: `1px solid ${gui.line}`, borderRadius: "1.1rem", borderEndStartRadius: ".3rem" }}>
              {msg.name && msg.from === "them" && <p className="mb-0.5 text-[13px] font-extrabold" style={{ color: gui.brand }}>{msg.name}</p>}
              <p dir="auto" className="break-words text-sm leading-[1.75]">{msg.text}</p>
              {msg.time && <p className="mt-1 text-end text-xs font-semibold opacity-80" style={{ fontVariantNumeric: "tabular-nums" }}>{msg.time}</p>}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start" role="status" aria-label={t(locale, "Typing…", "بيكتب…")}>
            <div className="flex gap-1 px-4 py-3" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: "1.1rem", borderEndStartRadius: ".3rem" }}>
              {[0, 1, 2].map((i) => (
                <span key={i} className="gui-anim size-2 rounded-full" style={{ background: gui.muted, animation: `gui-typing 1.1s ${i * 0.18}s infinite` }} />
              ))}
            </div>
          </div>
        )}
      </div>
      {quickReplies.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pt-3">
          {quickReplies.map((reply) => (
            <button key={reply} type="button" onClick={() => send(reply)} className="gui-anim min-h-11 rounded-full px-3.5 py-1.5 text-[13px] font-extrabold transition hover:-translate-y-px"
              style={{ border: `1px solid ${soft(gui.brand, 45)}`, color: gui.brand, background: soft(gui.brand, 6) }}>{reply}</button>
          ))}
        </div>
      )}
      <form className="flex items-center gap-2 p-3" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)}
          placeholder={t(locale, "Write a message…", "اكتب رسالة…")} aria-label={t(locale, "Message", "الرسالة")}
          className="min-h-11 min-w-0 flex-1 rounded-xl px-4 py-2.5 text-base font-semibold"
          style={{ background: soft(gui.ink, 5), border: `1px solid ${gui.line}`, color: gui.ink }} />
        <button type="submit" disabled={!draft.trim()} aria-label={t(locale, "Send", "ابعت")}
          className="gui-anim grid size-11 shrink-0 place-items-center rounded-full transition enabled:hover:scale-105 disabled:opacity-40"
          style={{ background: gui.brand, color: gui.brandInk }}>
          <Send className="size-4 rtl:-scale-x-100" aria-hidden />
        </button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CommandPalette — Ctrl/⌘+K, grouped, full keyboard control           */
/* ------------------------------------------------------------------ */
export type CommandItem = { id: string; label: string; group?: string; hint?: string; icon?: LucideIcon; keywords?: string; run: () => void };
export function CommandPalette({ locale = "en", commands, open: openProp, onOpenChange, hotkey = true }: {
  locale?: Locale; commands: CommandItem[]; open?: boolean; onOpenChange?: (open: boolean) => void; hotkey?: boolean;
}) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = useCallback((next: boolean) => { setOpenState(next); onOpenChange?.(next); }, [onOpenChange]);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const baseId = useRef(`gui-cmd-${Math.random().toString(36).slice(2, 8)}`).current;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (hotkey && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); setOpen(!open);
      }
      if (open && e.key === "Escape") { e.preventDefault(); setOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, open, setOpen]);
  useEffect(() => {
    if (!open) return;
    setQuery(""); setIndex(0);
    const restore = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = prevOverflow;
      if (restore && document.contains(restore)) restore.focus();
    };
  }, [open ]);
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-cmd-index="${index}"]`)
      ?.scrollIntoView?.({ block: "nearest" });
  }, [index, open]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? commands.filter((c) => `${c.label} ${c.group ?? ""} ${c.keywords ?? ""}`.toLowerCase().includes(q)) : commands;
  }, [commands, query]);
  if (!open) return null;
  const choose = (cmd: CommandItem) => { setOpen(false); cmd.run(); };
  const groups = [...new Set(filtered.map((c) => c.group ?? t(locale, "Actions", "إجراءات")))];
  return (
    <div className="fixed inset-0 z-50 grid place-items-start justify-center bg-black/45 p-4 pt-[max(1rem,10dvh)] backdrop-blur-sm"
      role="dialog" aria-modal="true" aria-label={t(locale, "Command palette", "لوحة الأوامر")} onClick={() => setOpen(false)}>
      <GuiKeyframes />
      <div className="gui-anim w-full max-w-lg overflow-hidden shadow-2xl [animation:gui-pop_.25s_ease_both]"
        style={{ ...cardStyle, borderRadius: "1.4rem" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2.5 border-b px-4" style={{ borderColor: gui.line }}>
          <Search className="size-5 shrink-0" style={{ color: gui.muted }} aria-hidden />
          <input ref={inputRef} value={query} aria-label={t(locale, "Search commands", "دوّر على أمر")}
            role="combobox" aria-expanded="true" aria-haspopup="listbox" aria-autocomplete="list"
            aria-controls={`${baseId}-listbox`}
            aria-activedescendant={filtered[index] ? `${baseId}-opt-${filtered[index].id}` : undefined}
            onChange={(e) => { setQuery(e.target.value); setIndex(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, filtered.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
              if (e.key === "Home") { e.preventDefault(); setIndex(0); }
              if (e.key === "End") { e.preventDefault(); setIndex(Math.max(0, filtered.length - 1)); }
              if (e.key === "PageDown") { e.preventDefault(); setIndex((i) => Math.min(i + 5, filtered.length - 1)); }
              if (e.key === "PageUp") { e.preventDefault(); setIndex((i) => Math.max(i - 5, 0)); }
              if (e.key === "Tab") e.preventDefault(); // modal: keep focus in the palette
              if (e.key === "Enter" && filtered[index]) choose(filtered[index]);
            }}
            placeholder={t(locale, "Type a command or search…", "اكتب أمر أو دوّر…")}
            className="min-h-11 min-w-0 flex-1 bg-transparent py-3.5 text-base font-semibold outline-none" style={{ color: gui.ink }} />
          <kbd className="rounded-md px-1.5 py-0.5 text-xs font-extrabold" style={{ background: soft(gui.ink, 8), color: gui.muted }}>ESC</kbd>
        </div>
        <div ref={listRef} id={`${baseId}-listbox`} className="max-h-[min(20rem,55dvh)] overflow-y-auto p-2"
          role="listbox" aria-label={t(locale, "Commands", "الأوامر")}>
          {filtered.length === 0 && <EmptyState locale={locale} variant="search" compact />}
          {groups.map((group) => (
            <div key={group} role="group" aria-label={group}>
              <p aria-hidden className="px-3 pb-1 pt-2.5 text-xs font-black uppercase" style={{ color: gui.muted }}>{group}</p>
              {filtered.filter((c) => (c.group ?? t(locale, "Actions", "إجراءات")) === group).map((cmd) => {
                const i = filtered.indexOf(cmd);
                const Icon = cmd.icon;
                return (
                  <button key={cmd.id} type="button" id={`${baseId}-opt-${cmd.id}`} data-cmd-index={i}
                    role="option" aria-selected={index === i} tabIndex={-1}
                    onMouseEnter={() => setIndex(i)} onClick={() => choose(cmd)}
                    className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start font-bold transition"
                    style={{ background: index === i ? soft(gui.brand, 10) : "transparent", color: gui.ink }}>
                    {Icon && <span className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ background: soft(gui.brand, 10), color: gui.brand }}><Icon className="size-4" aria-hidden /></span>}
                    <span className="min-w-0 flex-1 truncate">{cmd.label}</span>
                    {cmd.hint && <span className="text-[13px] font-semibold" style={{ color: gui.muted }}>{cmd.hint}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pricing — monthly/yearly toggle, highlighted plan                   */
/* ------------------------------------------------------------------ */
export type PricingPlan = {
  name: string; blurb?: string; monthly: number; yearly: number; featured?: boolean;
  cta: string; features: Array<{ label: string; included: boolean }>;
};
export function Pricing({ locale = "en", plans, currency = "EGP", onChoose }: {
  locale?: Locale; plans: PricingPlan[]; currency?: string; onChoose?: (plan: PricingPlan, yearly: boolean) => void;
}) {
  const [yearly, setYearly] = useState(false);
  return (
    <div>
      <div className="mb-6 flex items-center justify-center gap-3">
        <div className="inline-flex gap-1 rounded-full p-1" style={{ background: soft(gui.ink, 6) }} role="group" aria-label={t(locale, "Billing period", "مدة الاشتراك")}>
          {([false, true] as const).map((isYearly) => (
            <button key={String(isYearly)} type="button" aria-pressed={yearly === isYearly} onClick={() => setYearly(isYearly)}
              className="gui-anim min-h-11 rounded-full px-4 py-1.5 text-sm font-extrabold transition"
              style={yearly === isYearly ? { background: gui.brand, color: gui.brandInk } : { color: gui.muted }}>
              {isYearly ? t(locale, "Yearly", "سنوي") : t(locale, "Monthly", "شهري")}
            </button>
          ))}
        </div>
        {yearly && <span className="rounded-full px-2.5 py-1 text-[13px] font-black" style={{ background: soft(gui.success, 14), color: gui.success }}>{t(locale, "2 months included", "شهرين هدية")}</span>}
      </div>
      <div className="grid items-stretch gap-4 pt-3 md:grid-cols-3">
        {plans.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly;
          return (
            <article key={plan.name} className={`${rise} relative flex flex-col p-6 ${plan.featured ? "shadow-xl md:-translate-y-2" : ""}`}
              style={plan.featured
                ? { background: `linear-gradient(160deg, ${gui.brand}, color-mix(in srgb, ${gui.brand} 60%, #000))`, color: "#fff", borderRadius: gui.radius }
                : cardStyle}>
              <GuiKeyframes />
              {plan.featured && (
                <span className="absolute -top-3 start-6 rounded-full px-3 py-1 text-xs font-black shadow" style={{ background: gui.accent, color: "#3a2403" }}>
                  {t(locale, "Most popular", "الأكتر اختيارًا")}
                </span>
              )}
              <h3 className="text-lg font-black">{plan.name}</h3>
              {plan.blurb && <p className="mt-1 text-sm font-semibold" style={{ color: plan.featured ? "rgb(255 255 255/.8)" : gui.muted }}>{plan.blurb}</p>}
              <p className="mt-4 flex items-baseline gap-1.5">
                <span className="break-words text-4xl font-black" style={{ fontVariantNumeric: "tabular-nums", unicodeBidi: "isolate" }}>{fmtMoney(price, locale, currency)}</span>
                <span className="text-sm font-bold" style={{ color: plan.featured ? "rgb(255 255 255/.8)" : gui.muted }}>
                  / {yearly ? t(locale, "year", "سنة") : t(locale, "month", "شهر")}
                </span>
              </p>
              <ul className="mt-5 grid flex-1 content-start gap-2.5 text-sm font-semibold">
                {plan.features.map((feature) => (
                  <li key={feature.label} className="flex items-start gap-2 leading-relaxed" style={{ opacity: feature.included ? 1 : 0.78 }}>
                    {feature.included
                      ? <Check className="mt-0.5 size-4 shrink-0" style={{ color: plan.featured ? gui.accent : gui.success }} aria-hidden />
                      : <Minus className="mt-0.5 size-4 shrink-0" aria-hidden />}
                    <span className={feature.included ? "" : "line-through"}>
                      {!feature.included && <span className="sr-only">{t(locale, "Not included: ", "غير مشمول: ")}</span>}
                      {feature.label}
                    </span>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => onChoose?.(plan, yearly)}
                className="gui-anim mt-6 min-h-11 w-full rounded-full py-3 font-extrabold transition hover:-translate-y-0.5"
                style={plan.featured
                  ? { background: gui.accent, color: "#3a2403" }
                  : { background: soft(gui.brand, 10), color: gui.brand }}>
                {plan.cta}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* EmptyState — inbox | search | error | success                       */
/* ------------------------------------------------------------------ */
export function EmptyState({ locale = "en", variant = "inbox", title, hint, action, compact = false }: {
  locale?: Locale; variant?: "inbox" | "search" | "error" | "success";
  title?: string; hint?: string; action?: ReactNode; compact?: boolean;
}) {
  const presets = {
    inbox: { icon: Inbox, color: gui.brand, en: "Nothing here yet", ar: "لسه مفيش حاجة هنا", hintEn: "When something arrives, it will show up here.", hintAr: "أول ما يوصل حاجة هتظهر هنا على طول." },
    search: { icon: SearchX, color: gui.accent, en: "No results found", ar: "ملقيناش نتائج", hintEn: "Try a different word or clear the filters.", hintAr: "جرّب كلمة تانية أو امسح الفلاتر." },
    error: { icon: CircleAlert, color: gui.danger, en: "Something went wrong", ar: "حصلت مشكلة", hintEn: "Check your connection and try again.", hintAr: "اتأكد من النت وحاول تاني." },
    success: { icon: CircleCheck, color: gui.success, en: "All done", ar: "كله تمام", hintEn: "Nothing is waiting for you right now.", hintAr: "مفيش حاجة مستنياك دلوقتي." },
  } as const;
  const preset = presets[variant];
  const Icon = preset.icon;
  return (
    <div role={variant === "error" ? "alert" : "status"}
      className={`grid place-items-center gap-2 px-4 text-center ${compact ? "py-6" : "py-12"}`}>
      <GuiKeyframes />
      <span className="gui-anim grid size-16 place-items-center rounded-full [animation:gui-pop_.4s_ease_both]" style={{ background: soft(preset.color, 14), color: preset.color }}>
        <Icon className="size-7" aria-hidden />
      </span>
      <p className="text-lg font-black" style={{ color: gui.ink }}>{title ?? t(locale, preset.en, preset.ar)}</p>
      <p className="max-w-sm text-sm font-semibold leading-relaxed" style={{ color: gui.muted }}>{hint ?? t(locale, preset.hintEn, preset.hintAr)}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton — lines | card | table | stat                              */
/* ------------------------------------------------------------------ */
export function Skeleton({ locale = "en", variant = "lines", rows = 4 }: {
  locale?: Locale; variant?: "lines" | "card" | "table" | "stat"; rows?: number;
}) {
  const bar = (width: string, height = "1rem") => (
    <div className="gui-anim rounded-lg" style={{
      width, height,
      background: `linear-gradient(100deg, ${gui.line} 40%, ${gui.surface} 50%, ${gui.line} 60%)`,
      backgroundSize: "200% 100%", animation: "gui-shimmer 1.3s infinite",
    }} />
  );
  return (
    <div aria-busy="true" aria-label={t(locale, "Loading", "جاري التحميل")} role="status">
      <GuiKeyframes />
      <div aria-hidden>
      {variant === "lines" && (
        <div className="grid gap-2.5">{Array.from({ length: rows }).map((_, i) => <div key={i}>{bar(`${Math.max(100 - i * 12, 28)}%`)}</div>)}</div>
      )}
      {variant === "stat" && (
        <div className="p-5" style={cardStyle}><div className="grid gap-3">{bar("45%", ".9rem")}{bar("70%", "2rem")}{bar("55%", ".9rem")}</div></div>
      )}
      {variant === "card" && (
        <div className="overflow-hidden" style={cardStyle}>
          {bar("100%", "9rem")}
          <div className="grid gap-2.5 p-5">{bar("80%", "1.2rem")}{bar("100%")}{bar("60%")}</div>
        </div>
      )}
      {variant === "table" && (
        <div className="grid gap-2">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center gap-3" style={{ opacity: 1 - i * 0.14 }}>
              <div className="gui-anim size-9 shrink-0 rounded-full" style={{ background: gui.line }} />
              {bar("30%")}<span className="hidden min-w-0 flex-1 sm:block">{bar("60%")}</span><span className="ms-auto">{bar("4.5rem", "1.4rem")}</span>
            </div>
          ))}
        </div>
      )}
      </div>
      <span className="sr-only"><Loader2 className="size-4 animate-spin" aria-hidden />{t(locale, "Loading…", "جاري التحميل…")}</span>
    </div>
  );
}
