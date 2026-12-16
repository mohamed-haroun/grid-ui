/**
 * @gridui
 * name: date-range
 * title: Date range picker
 * titleAr: نطاق تاريخ
 * description: Presets plus a two-month range calendar with hover preview and day count. فترات جاهزة وتقويم شهرين لاختيار النطاق مع معاينة وعدّاد أيام.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: forms
 * variants: presets, two-month-calendar
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CalendarRange, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  Button, Field, GuiRoot, cn, fmtDate, fmtNum, t, useControllable, useOutsideClose,
  type GuiCommonProps,
} from "./primitives";

export interface DateRangeValue { from: string | null; to: string | null } // ISO yyyy-mm-dd

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s: string | null) => (s ? new Date(`${s}T12:00:00`) : null);
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const sameDay = (a: Date, b: Date) => iso(a) === iso(b);

export const DATE_PRESETS = [
  { key: "today", en: "Today", ar: "النهارده", range: () => { const n = new Date(); return { from: iso(n), to: iso(n) }; } },
  { key: "yesterday", en: "Yesterday", ar: "امبارح", range: () => { const n = addDays(new Date(), -1); return { from: iso(n), to: iso(n) }; } },
  { key: "week", en: "Last 7 days", ar: "آخر 7 أيام", range: () => ({ from: iso(addDays(new Date(), -6)), to: iso(new Date()) }) },
  { key: "month", en: "Last 30 days", ar: "آخر 30 يوم", range: () => ({ from: iso(addDays(new Date(), -29)), to: iso(new Date()) }) },
  { key: "this-month", en: "This month", ar: "الشهر دا", range: () => {
      const n = new Date();
      return { from: iso(new Date(n.getFullYear(), n.getMonth(), 1)), to: iso(n) };
    } },
  { key: "last-month", en: "Last month", ar: "الشهر اللي فات", range: () => {
      const n = new Date();
      return { from: iso(new Date(n.getFullYear(), n.getMonth() - 1, 1)),
        to: iso(new Date(n.getFullYear(), n.getMonth(), 0)) };
    } },
] as const;

export interface DateRangeProps extends GuiCommonProps {
  label?: string;
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onChange?: (range: DateRangeValue) => void;
  /** Disable dates after today (reports) or before a floor. */
  maxDate?: string;
  minDate?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  /** id for the trigger button (label/error wiring). */
  id?: string;
}

export function DateRange({
  label, value, defaultValue, onChange, maxDate, minDate, error, hint, disabled, id: idProp,
  locale, lang = locale ?? "ar", dir, className,
}: DateRangeProps) {
  const [range, setRange] = useControllable<DateRangeValue>(
    value, defaultValue ?? DATE_PRESETS[2].range(), onChange);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [cursor, setCursor] = useState(() => {
    const base = parse(range.from) ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const wrapRef = useOutsideClose(open, () => setOpen(false));
  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const inputId = idProp ?? `gui-daterange-${autoId}`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [focusedDay, setFocusedDay] = useState<string | null>(null);
  const arrow = lang === "ar" ? "←" : "→";
  // Re-centre the calendar on the current range each time it opens, and
  // return focus to the trigger when it closes.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) {
      const base = parse(range.from) ?? new Date();
      setCursor(new Date(base.getFullYear(), base.getMonth(), 1));
      setFocusedDay(range.from ?? iso(new Date()));
    }
    if (!open && wasOpen.current && wrapRef.current?.contains(document.activeElement)) {
      triggerRef.current?.focus();
    }
    wasOpen.current = open;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const from = parse(range.from), to = parse(range.to);
  const pickingEnd = !!from && !to;
  const previewTo = pickingEnd && hover ? parse(hover) : to;
  const days = from && to ? Math.round((to.getTime() - from.getTime()) / 86400_000) + 1 : 0;

  const summary = from
    ? to
      ? `${fmtDate(from, lang)} ${arrow} ${fmtDate(to, lang)}`
      : `${fmtDate(from, lang)} ${arrow} …`
    : t(lang, "Pick a date range", "اختر نطاق تاريخ");

  const pick = (d: Date) => {
    const s = iso(d);
    if (!from || (from && to)) setRange({ from: s, to: null });
    else if (d < from) setRange({ from: s, to: range.from });
    else { setRange({ from: range.from, to: s }); setOpen(false); }
  };

  const monthGrid = (offset: number) => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth() + offset, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday-first
    const cells: Array<Date | null> = [
      ...Array.from({ length: startOffset }, () => null),
      ...Array.from({ length: new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate() },
        (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1)),
    ];
    const weekdays = Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "narrow" })
        .format(new Date(2026, 11, 14 + i))); // a Monday
    return (
      <div className="min-w-56 flex-1">
        <p className="mb-2 text-center text-sm font-extrabold">
          {new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { month: "long", year: "numeric" }).format(first)}
        </p>
        <div className="grid grid-cols-7 text-center" role="group"
          aria-label={fmtDate(first, lang, { month: "long", year: "numeric" })}>
          {weekdays.map((w, i) => (
            <span key={i} className="py-1.5 text-[11px] font-extrabold gui-muted" aria-hidden>{w}</span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={i} />;
            const s = iso(d);
            const isFrom = from && sameDay(d, from);
            const isTo = previewTo && sameDay(d, previewTo);
            const inRange = from && previewTo && d > from && d < previewTo;
            const disabledDay = (maxDate && s > maxDate) || (minDate && s < minDate);
            const isToday = sameDay(d, new Date());
            const focusVisible = focusedDay
              && focusedDay >= iso(cursor)
              && focusedDay < iso(new Date(cursor.getFullYear(), cursor.getMonth() + 2, 1));
            const isFocusedDay = focusedDay === s
              || (!focusVisible && offset === 0 && d.getDate() === 1);
            return (
              <button key={i} type="button" disabled={!!disabledDay} data-date={s}
                tabIndex={isFocusedDay && !disabledDay ? 0 : -1}
                aria-label={fmtDate(d, lang, { dateStyle: "full" })
                  + (isFrom ? t(lang, " (start)", " (البداية)") : isTo ? t(lang, " (end)", " (النهاية)") : "")}
                aria-pressed={!!(isFrom || isTo)}
                aria-current={isToday ? "date" : undefined}
                onClick={() => pick(d)}
                onFocus={() => { setFocusedDay(s); setHover(s); }}
                onMouseEnter={() => setHover(s)}
                className="gui-num gui-day relative grid h-11 place-items-center text-sm font-bold transition-colors disabled:opacity-30"
                style={{
                  borderRadius: isFrom && isTo ? ".6rem"
                    : isFrom ? (lang === "ar" ? "0 .6rem .6rem 0" : ".6rem 0 0 .6rem")
                    : isTo ? (lang === "ar" ? ".6rem 0 0 .6rem" : "0 .6rem .6rem 0") : inRange ? 0 : ".6rem",
                  background: isFrom || isTo ? "var(--gui-brand)"
                    : inRange ? "var(--gui-brand-soft)" : undefined,
                  color: isFrom || isTo ? "var(--gui-brand-ink)"
                    : inRange ? "var(--gui-brand-strong)" : "var(--gui-ink)",
                  boxShadow: isFrom || isTo ? "0 5px 12px -4px var(--gui-brand)" : undefined,
                }}>
                {fmtNum(d.getDate(), lang)}
                {isToday && !isFrom && !isTo && (
                  <span className="absolute bottom-1 size-1 rounded-full" style={{ background: "var(--gui-accent)" }} aria-hidden />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const control = (
    <div ref={wrapRef} className="relative min-w-0">
      <button ref={triggerRef} id={inputId} type="button" disabled={disabled}
        aria-expanded={open} aria-haspopup="dialog" aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        onClick={() => setOpen((o) => !o)}
        className="gui-input flex min-w-0 items-center gap-2.5 text-start disabled:opacity-55"
        style={{ borderColor: open ? "var(--gui-brand)" : error ? "var(--gui-danger)" : undefined,
          paddingInlineEnd: from ? "3.2rem" : undefined,
          boxShadow: open ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)" : undefined }}>

        <CalendarRange size={18} aria-hidden style={{ color: "var(--gui-brand)", flex: "none" }} />
        <span className={cn("min-w-0 flex-1 truncate text-[15px] font-bold", !from && "gui-faint")}>{summary}</span>
        {days > 0 && (
          <span className="gui-tag gui-num flex-none">
            {fmtNum(days, lang)} {t(lang, days === 1 ? "day" : "days", "يوم")}
          </span>
        )}
      </button>
      {from && !disabled && (
        <button type="button" aria-label={t(lang, "Clear dates", "امسح التواريخ")}
          className="absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full gui-muted hover:opacity-70"
          style={{ insetInlineEnd: ".15rem" }}
          onClick={() => { setRange({ from: null, to: null }); triggerRef.current?.focus(); }}>
          <X size={15} aria-hidden />
        </button>
      )}

      {open && (
        <div role="dialog" aria-label={t(lang, "Choose date range", "اختر نطاق التاريخ")}
          className="gui-menu gui-scroll"
          style={{ top: "calc(100% + .45rem)", insetInlineStart: 0, width: "min(42rem,calc(100vw - 1rem))", maxHeight: "min(34rem,calc(100dvh - 1rem))", padding: "1rem" }}>
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="grid grid-cols-3 gap-1.5 md:flex md:w-36 md:flex-col md:flex-nowrap">
              {DATE_PRESETS.map((p) => {
                const r = p.range();
                const active = range.from === r.from && range.to === r.to;
                return (
                  <button key={p.key} type="button" aria-pressed={active}
                    className="min-h-11 rounded-[.65rem] px-2.5 py-2 text-center text-[13px] font-bold transition-colors md:text-start md:text-sm"
                    style={active
                      ? { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)",
                          boxShadow: "inset 0 0 0 1.5px var(--gui-brand)" }
                      : { background: "var(--gui-surface-2)", color: "var(--gui-muted)" }}
                    onClick={() => { setRange(r); setOpen(false); }}>
                    {t(lang, p.en, p.ar)}
                  </button>
                );
              })}
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center justify-between">
                <button type="button" className="gui-icon-btn"
                  aria-label={t(lang, "Previous month", "الشهر اللي قبله")}
                  onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>
                  <ChevronLeft size={17} aria-hidden className="rtl:rotate-180" />
                </button>
                <span className="text-[13px] font-bold gui-muted" aria-live="polite">
                  {pickingEnd
                    ? t(lang, "Now pick the end date", "دلوقتي اختر تاريخ النهاية")
                    : t(lang, "Pick the start date", "اختر تاريخ البداية")}
                </span>
                <button type="button" className="gui-icon-btn"
                  aria-label={t(lang, "Next month", "الشهر اللي بعده")}
                  onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>
                  <ChevronRight size={17} aria-hidden className="rtl:rotate-180" />
                </button>
              </div>
              <div ref={gridRef} className="flex flex-col gap-4 sm:flex-row sm:gap-5" onMouseLeave={() => setHover(null)}
                onKeyDown={(e) => {
                  const deltas: Record<string, number> = {
                    ArrowRight: lang === "ar" ? -1 : 1, ArrowLeft: lang === "ar" ? 1 : -1,
                    ArrowDown: 7, ArrowUp: -7, PageDown: 30, PageUp: -30,
                  };
                  if (!(e.key in deltas) || !focusedDay) return;
                  e.preventDefault();
                  const next = addDays(parse(focusedDay)!, deltas[e.key]);
                  const nextIso = iso(next);
                  if ((maxDate && nextIso > maxDate) || (minDate && nextIso < minDate)) return;
                  setFocusedDay(nextIso);
                  const visibleStart = cursor;
                  const visibleEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 2, 0);
                  if (next < visibleStart || next > visibleEnd) {
                    setCursor(new Date(next.getFullYear(), next.getMonth(), 1));
                  }
                  requestAnimationFrame(() => {
                    gridRef.current?.querySelector<HTMLElement>(`[data-date="${nextIso}"]`)?.focus();
                  });
                }}>
                {monthGrid(0)}
                <div className="hidden sm:block">{monthGrid(1)}</div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3.5" style={{ borderColor: "var(--gui-line)" }}>
                <span className="text-sm font-bold gui-muted" aria-live="polite">
                  {from && previewTo
                    ? `${fmtDate(from, lang)} ${arrow} ${fmtDate(previewTo, lang)}`
                    : t(lang, "No range selected", "مفيش نطاق محدّد")}
                </span>
                <span className="ms-auto flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setRange({ from: null, to: null })}>
                    {t(lang, "Clear", "مسح")}
                  </Button>
                  <Button size="sm" disabled={!from || !to} onClick={() => setOpen(false)}>
                    {t(lang, "Apply", "تطبيق")}
                  </Button>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      {label
        ? <Field label={label} error={error} hint={hint} htmlFor={inputId}>{control}</Field>
        : <>{control}{error && (
            <p id={`${inputId}-error`} role="alert" className="mt-1.5 text-xs font-semibold"
              style={{ color: "var(--gui-danger)" }}>{error}</p>)}</>}
    </GuiRoot>
  );
}

/** Inline summary chip row: shows the range + day count + quick preset switch. */
export function DateRangeSummary({ locale, lang = locale ?? "ar", dir, className }: GuiCommonProps) {
  const [range, setRange] = useState<DateRangeValue>(DATE_PRESETS[3].range());
  const days = useMemo(() => {
    const f = parse(range.from), t2 = parse(range.to);
    return f && t2 ? Math.round((t2.getTime() - f.getTime()) / 86400_000) + 1 : 0;
  }, [range]);
  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <div className="grid gap-3">
        <DateRange lang={lang} value={range} onChange={setRange}
          label={t(lang, "Report period", "فترة التقرير")} maxDate={iso(new Date())} />
        <p className="text-sm leading-relaxed gui-muted" aria-live="polite">
          {days > 0
            ? t(lang, `Comparing ${days} days against the previous ${days}.`,
                `بنقارن ${fmtNum(days, lang)} يوم بالـ${fmtNum(days, lang)} اللي قبلهم.`)
            : t(lang, "Pick both dates to compare periods.", "اختر التاريخين عشان تقارن الفترات.")}
        </p>
      </div>
    </GuiRoot>
  );
}
