/**
 * @gridui
 * name: filter-bar
 * title: Filter bar
 * titleAr: شريط فلاتر
 * description: Faceted filters with counts, amount slider, date presets and removable active pills. فلاتر متعددة بعدّادات وسلايدر مبلغ وفترات تاريخ وحبوب فلاتر مفعّلة قابلة للإزالة.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives, status-badge
 * categories: data
 * variants: horizontal, sidebar, chips
 */
import { useId, useMemo, useState } from "react";
import { CalendarRange, Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import {
  Avatar, Button, Card, Checkbox, GuiRoot, fmtMoney, fmtNum, t, useControllable,
  type GuiCommonProps,
} from "./primitives";
import { STATUS_META, type StatusKey } from "./status-badge";

export interface FilterState {
  query: string;
  statuses: StatusKey[];
  cities: string[];
  channels: string[];
  assignees: string[];
  maxAmount: number;
  datePreset: "today" | "week" | "month" | "all";
}
export const EMPTY_FILTERS: FilterState = {
  query: "", statuses: [], cities: [], channels: [], assignees: [],
  maxAmount: 15000, datePreset: "all",
};
export const countActiveFilters = (f: FilterState) =>
  (f.query ? 1 : 0) + f.statuses.length + f.cities.length + f.channels.length +
  f.assignees.length + (f.maxAmount < 15000 ? 1 : 0) + (f.datePreset !== "all" ? 1 : 0);

const CITIES = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط"];
const CHANNELS = [
  { en: "Store", ar: "المتجر" }, { en: "WhatsApp", ar: "واتساب" }, { en: "Instagram", ar: "انستجرام" },
];
const PEOPLE = ["أحمد الشاذلي", "سارة محمود", "كريم سامي", "نورهان خالد"];
const STATUSES: StatusKey[] = ["paid", "pending", "processing", "shipped", "overdue", "cancelled"];
const PRESETS = [
  { key: "today", en: "Today", ar: "النهارده" },
  { key: "week", en: "This week", ar: "الأسبوع دا" },
  { key: "month", en: "This month", ar: "الشهر دا" },
  { key: "all", en: "All time", ar: "كل الوقت" },
] as const;

export interface FilterBarProps extends GuiCommonProps {
  /** horizontal = toolbar row · sidebar = faceted panel · chips = quick-toggle pills */
  variant?: "horizontal" | "sidebar" | "chips";
  value?: FilterState;
  defaultValue?: FilterState;
  onChange?: (filters: FilterState) => void;
  /** Result count shown next to the reset button. */
  resultCount?: number;
  totalCount?: number;
  /** Sidebar "Show results" action (e.g. close a mobile filter sheet). */
  onApply?: () => void;
}

/* Data-surface density (see resource-table): 36px controls, 32px chips. */
const BTN = "min-h-9! px-3! py-0! text-[13px]! font-semibold!";
const INPUT = "h-9! min-h-9! py-0! text-sm! leading-normal! max-sm:h-10! max-sm:text-base!";
const SELECT = "h-9! min-h-9! py-0! text-[13px]! font-medium! leading-normal! max-sm:h-10!";
const CHIP = "min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!";

export function FilterBar({
  variant = "horizontal", value, defaultValue, onChange,
  resultCount, totalCount = 128, onApply, locale, lang = locale ?? "ar", dir, className,
}: FilterBarProps) {
  const [filters, setFilters] = useControllable(value, defaultValue ?? EMPTY_FILTERS, onChange);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(["status", "city", "amount"]));
  const active = countActiveFilters(filters);
  const patch = (p: Partial<FilterState>) => setFilters({ ...filters, ...p });
  const toggleIn = <K extends "statuses" | "cities" | "channels" | "assignees">(key: K, item: FilterState[K][number]) => {
    const list = filters[key] as unknown[];
    patch({ [key]: list.includes(item) ? list.filter((x) => x !== item) : [...list, item] } as Partial<FilterState>);
  };
  const reset = () => setFilters(EMPTY_FILTERS);
  const radioName = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fakeCount = useMemo(
    () => resultCount ?? Math.min(totalCount, Math.max(3, totalCount - active * 17 - (filters.query ? 41 : 0))),
    [resultCount, totalCount, active, filters.query]);

  const searchBox = (
    <label className="relative min-w-0 w-full flex-1 basis-56">
      <Search size={16} aria-hidden className="absolute top-1/2 -translate-y-1/2"
        style={{ insetInlineStart: ".65rem", color: "var(--gui-faint)" }} />
      <input type="search" className={`gui-input ${INPUT}`}
        style={{ paddingInlineStart: "2.15rem", paddingInlineEnd: filters.query ? "2.4rem" : undefined }}
        value={filters.query}
        onChange={(e) => patch({ query: e.target.value })}
        onKeyDown={(e) => { if (e.key === "Escape" && filters.query) { e.stopPropagation(); patch({ query: "" }); } }}
        placeholder={t(lang, "Search orders, customers, phones…", "دوّر في الطلبات أو العملاء أو الموبايلات…")}
        aria-label={t(lang, "Search", "بحث")} />
      {filters.query && (
        <button type="button" aria-label={t(lang, "Clear search", "امسح البحث")}
          onClick={(e) => { patch({ query: "" }); e.currentTarget.closest("label")?.querySelector("input")?.focus(); }}
          className="absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md"
          style={{ insetInlineEnd: ".15rem", color: "var(--gui-faint)" }}>
          <X size={15} aria-hidden />
        </button>
      )}
    </label>
  );

  const activePills: Array<{ key: string; label: string; clear: () => void }> = [
    ...(filters.query ? [{ key: "q", label: `“${filters.query}”`, clear: () => patch({ query: "" }) }] : []),
    ...filters.statuses.map((s) => ({
      key: `s-${s}`, label: t(lang, STATUS_META[s].en, STATUS_META[s].ar),
      clear: () => toggleIn("statuses", s),
    })),
    ...filters.cities.map((c) => ({ key: `c-${c}`, label: c, clear: () => toggleIn("cities", c) })),
    ...filters.channels.map((c) => ({
      key: `ch-${c}`,
      label: t(lang, CHANNELS.find((x) => x.ar === c)?.en ?? c, c),
      clear: () => toggleIn("channels", c),
    })),
    ...filters.assignees.map((a) => ({ key: `a-${a}`, label: a, clear: () => toggleIn("assignees", a) })),
    ...(filters.maxAmount < 15000 ? [{
      key: "amt", label: `${t(lang, "Up to", "لحد")} ${fmtMoney(filters.maxAmount, lang)}`,
      clear: () => patch({ maxAmount: 15000 }),
    }] : []),
    ...(filters.datePreset !== "all" ? [{
      key: "date", label: t(lang, PRESETS.find((p) => p.key === filters.datePreset)!.en,
        PRESETS.find((p) => p.key === filters.datePreset)!.ar),
      clear: () => patch({ datePreset: "all" }),
    }] : []),
  ];

  const pillsRow = activePills.length > 0 && (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-semibold gui-muted">{t(lang, "Active:", "المفعّلة:")}</span>
      {activePills.map((p) => (
        <button key={p.key} type="button" onClick={p.clear}
          aria-label={t(lang, `Remove filter ${p.label}`, `شيل فلتر ${p.label}`)}
          className="gui-pop inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold transition-opacity hover:opacity-80 max-sm:min-h-9"
          style={{ background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }}>
          <span className="gui-num">{p.label}</span><X size={13} aria-hidden />
        </button>
      ))}
      <button type="button" onClick={reset} className="min-h-8 px-1.5 text-[13px] font-semibold underline underline-offset-2" style={{ color: "var(--gui-danger)" }}>
        {t(lang, "Clear all", "امسح الكل")}
      </button>
    </div>
  );

  const resultLine = (
    <span className="text-[13px] gui-muted" aria-live="polite">
      {t(lang, `${fakeCount} of ${totalCount} results`,
        `${fmtNum(fakeCount, lang)} من ${fmtNum(totalCount, lang)} نتيجة`)}
    </span>
  );

  if (variant === "chips") {
    const group = (label: string, children: React.ReactNode) => (
      <div className="flex items-start gap-2.5">
        <span className="w-12 shrink-0 pt-1.5 text-xs font-semibold gui-muted">{label}</span>
        <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">{children}</div>
      </div>
    );
    return (
      <GuiRoot lang={lang} dir={dir} className={`min-w-0 max-w-full ${className ?? ""}`}>
        <Card className="grid gap-3 p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-flex items-center gap-2 text-[15px] font-bold">
              <SlidersHorizontal size={16} aria-hidden style={{ color: "var(--gui-brand)" }} />
              {t(lang, "Quick filters", "فلاتر سريعة")}
            </span>
            {resultLine}
            <span className="ms-auto w-full sm:w-72">{searchBox}</span>
          </div>
          {group(t(lang, "Status", "الحالة"), (
            <span className="contents" role="group" aria-label={t(lang, "Status filters", "فلاتر الحالة")}>
              {STATUSES.map((s) => {
                const on = filters.statuses.includes(s);
                return (
                  <button key={s} type="button" className={`gui-chip ${CHIP}`} data-active={on} aria-pressed={on}
                    onClick={() => toggleIn("statuses", s)}>
                    {on && <Check size={13} aria-hidden />}
                    {t(lang, STATUS_META[s].en, STATUS_META[s].ar)}
                  </button>
                );
              })}
            </span>
          ))}
          {group(t(lang, "Date", "التاريخ"), (
            <span className="contents" role="group" aria-label={t(lang, "Date filters", "فلاتر التاريخ")}>
              {PRESETS.filter((p) => p.key !== "all").map((p) => (
                <button key={p.key} type="button" className={`gui-chip ${CHIP}`}
                  data-active={filters.datePreset === p.key} aria-pressed={filters.datePreset === p.key}
                  onClick={() => patch({ datePreset: filters.datePreset === p.key ? "all" : p.key })}>
                  <CalendarRange size={13} aria-hidden />{t(lang, p.en, p.ar)}
                </button>
              ))}
            </span>
          ))}
          {group(t(lang, "City", "المدينة"), (
            <span className="contents" role="group" aria-label={t(lang, "City filters", "فلاتر المدينة")}>
              {CITIES.map((c) => (
                <button key={c} type="button" className={`gui-chip ${CHIP}`} data-active={filters.cities.includes(c)}
                  aria-pressed={filters.cities.includes(c)} onClick={() => toggleIn("cities", c)}>{c}</button>
              ))}
            </span>
          ))}
          {pillsRow}
        </Card>
      </GuiRoot>
    );
  }

  if (variant === "sidebar") {
    const section = (key: string, title: string, badge: number, content: React.ReactNode) => {
      const open = openSections.has(key);
      return (
        <div className="border-b last:border-0" style={{ borderColor: "var(--gui-line)" }}>
          <button type="button" aria-expanded={open} aria-controls={`gui-filter-${radioName}-${key}`}
            className="flex min-h-10 w-full items-center gap-2 py-2 text-start text-sm font-semibold"
            onClick={() => setOpenSections((p) => { const n = new Set(p); if (n.has(key)) n.delete(key); else n.add(key); return n; })}>
            {title}
            {badge > 0 && (
              <span className="gui-num rounded-full px-2 py-0.5 text-xs font-extrabold"
                style={{ background: "var(--gui-brand)", color: "var(--gui-brand-ink)" }}>{fmtNum(badge, lang)}</span>
            )}
            <ChevronDown size={16} aria-hidden className="ms-auto gui-muted"
              style={{ transition: "transform .2s", transform: open ? "rotate(180deg)" : undefined }} />
          </button>
          <div id={`gui-filter-${radioName}-${key}`} className="grid transition-all"
            aria-hidden={!open || undefined}
            {...(!open ? { inert: true } as Record<string, unknown> : {})}
            style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}>
            <div className="overflow-hidden"><div className="grid gap-0.5 pb-3">{content}</div></div>
          </div>
        </div>
      );
    };
    const checkRow = (label: React.ReactNode, checked: boolean, onToggle: () => void, count: number) => (
      <span className="flex items-center gap-2 rounded-md px-1 transition-colors hover:bg-[var(--gui-surface-2)]">
        <Checkbox label={label} checked={checked} onChange={onToggle}
          className="min-h-9! flex-1 gap-2! text-[13px]! font-medium!" />
        <span className="gui-num ms-auto text-xs gui-faint">{fmtNum(count, lang)}</span>
      </span>
    );
    return (
      <GuiRoot lang={lang} dir={dir} className={`min-w-0 max-w-full ${className ?? ""}`}>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} aria-hidden style={{ color: "var(--gui-brand)" }} />
            <h3 className="text-[15px] font-bold">{t(lang, "Filters", "الفلاتر")}</h3>
            {active > 0 && (
              <span className="gui-num rounded-full px-2 py-0.5 text-xs font-extrabold"
                style={{ background: "var(--gui-accent-soft)", color: "var(--gui-accent-strong)" }}>
                {fmtNum(active, lang)} {t(lang, "active", "مفعّل")}
              </span>
            )}
            <button type="button" onClick={reset} disabled={active === 0}
              className="ms-auto inline-flex min-h-8 items-center gap-1 px-1 text-[13px] font-semibold disabled:opacity-40"
              style={{ color: "var(--gui-brand-strong)" }}>
              <RotateCcw size={14} aria-hidden />{t(lang, "Reset", "تصفير")}
            </button>
          </div>
          <div className="mt-3">{searchBox}</div>
          <div className="mt-1">
            {section("status", t(lang, "Status", "الحالة"), filters.statuses.length,
              STATUSES.map((s, i) => (
                <span key={s}>{checkRow(t(lang, STATUS_META[s].en, STATUS_META[s].ar),
                  filters.statuses.includes(s), () => toggleIn("statuses", s), [64, 23, 18, 12, 7, 4][i])}</span>
              )))}
            {section("city", t(lang, "City", "المدينة"), filters.cities.length,
              CITIES.map((c, i) => (
                <span key={c}>{checkRow(c, filters.cities.includes(c), () => toggleIn("cities", c), [52, 31, 19, 11, 9, 6][i])}</span>
              )))}
            {section("channel", t(lang, "Channel", "القناة"), filters.channels.length,
              CHANNELS.map((c, i) => (
                <span key={c.ar}>{checkRow(t(lang, c.en, c.ar),
                  filters.channels.includes(c.ar), () => toggleIn("channels", c.ar), [78, 34, 16][i])}</span>
              )))}
            {section("assignee", t(lang, "Assigned to", "المسؤول"), filters.assignees.length,
              PEOPLE.map((p, i) => (
                <span key={p}>{checkRow(
                  <span className="flex items-center gap-2"><Avatar name={p} size={24} />{p}</span>,
                  filters.assignees.includes(p), () => toggleIn("assignees", p), [41, 37, 28, 22][i])}</span>
              )))}
            {section("amount", t(lang, "Order total", "إجمالي الطلب"), filters.maxAmount < 15000 ? 1 : 0, (
              <>
                <input type="range" min={500} max={15000} step={250} value={filters.maxAmount}
                  onChange={(e) => patch({ maxAmount: Number(e.target.value) })}
                  aria-label={t(lang, "Maximum order total", "أقصى إجمالي للطلب")}
                  aria-valuetext={fmtMoney(filters.maxAmount, lang)}
                  className="h-8 w-full cursor-pointer" style={{ accentColor: "var(--gui-brand)" }} />
                <p className="flex items-baseline justify-between gap-2 text-[13px] gui-muted">
                  <span>{t(lang, "Up to", "لحد")}</span>
                  <strong className="gui-num text-sm font-bold" style={{ color: "var(--gui-ink)" }}>{fmtMoney(filters.maxAmount, lang)}</strong>
                </p>
                <p className="flex justify-between text-xs gui-faint" aria-hidden>
                  <span className="gui-num">{fmtMoney(500, lang)}</span>
                  <span className="gui-num">{fmtMoney(15000, lang)}</span>
                </p>
              </>
            ))}
            {section("date", t(lang, "Date", "التاريخ"), filters.datePreset !== "all" ? 1 : 0,
              PRESETS.map((p) => (
                <label key={p.key} className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-1 text-[13px] font-medium transition-colors hover:bg-[var(--gui-surface-2)]">
                  <input type="radio" name={`gui-date-preset-${radioName}`} className="gui-check" style={{ borderRadius: "50%" }}
                    checked={filters.datePreset === p.key} onChange={() => patch({ datePreset: p.key })} />
                  {t(lang, p.en, p.ar)}
                </label>
              )))}
          </div>
          <div className="mt-3 grid gap-2.5">
            {pillsRow}
            <Button className={`w-full ${BTN} min-h-10!`} onClick={onApply}>
              {t(lang, `Show ${fakeCount} results`, `اعرض ${fmtNum(fakeCount, lang)} نتيجة`)}
            </Button>
          </div>
        </Card>
      </GuiRoot>
    );
  }

  /* horizontal */
  return (
    <GuiRoot lang={lang} dir={dir} className={`min-w-0 max-w-full ${className ?? ""}`}>
      <Card className="grid gap-2.5 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {searchBox}
          <select className={`gui-input ${SELECT} min-w-32 flex-1 basis-32 sm:w-40 sm:flex-none`} value={filters.statuses[0] ?? ""}
            aria-label={t(lang, "Status", "الحالة")}
            onChange={(e) => patch({ statuses: e.target.value ? [e.target.value as StatusKey] : [] })}>
            <option value="">{t(lang, "All statuses", "كل الحالات")}</option>
            {STATUSES.map((s) => <option key={s} value={s}>{t(lang, STATUS_META[s].en, STATUS_META[s].ar)}</option>)}
          </select>
          <select className={`gui-input ${SELECT} min-w-32 flex-1 basis-32 sm:w-40 sm:flex-none`} value={filters.cities[0] ?? ""}
            aria-label={t(lang, "City", "المدينة")}
            onChange={(e) => patch({ cities: e.target.value ? [e.target.value] : [] })}>
            <option value="">{t(lang, "All cities", "كل المدن")}</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className={`gui-input ${SELECT} min-w-32 flex-1 basis-32 sm:w-40 sm:flex-none`} value={filters.datePreset}
            aria-label={t(lang, "Date range", "النطاق الزمني")}
            onChange={(e) => patch({ datePreset: e.target.value as FilterState["datePreset"] })}>
            {PRESETS.map((p) => <option key={p.key} value={p.key}>{t(lang, p.en, p.ar)}</option>)}
          </select>
          <Button variant="ghost" className={BTN} onClick={reset} disabled={active === 0}>
            <RotateCcw size={15} aria-hidden />{t(lang, "Reset", "تصفير")}
            {active > 0 && <span className="gui-num rounded-full px-2 py-0.5 text-xs"
              style={{ background: "var(--gui-accent-soft)", color: "var(--gui-accent-strong)" }}>{fmtNum(active, lang)}</span>}
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {pillsRow}
          <span className="ms-auto">{resultLine}</span>
        </div>
      </Card>
    </GuiRoot>
  );
}
