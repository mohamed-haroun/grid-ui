/**
 * @gridui
 * name: async-select
 * title: Async select
 * titleAr: اختيار بحثي من API
 * description: Debounced server search, keyboard navigation, match highlighting, loading/error/retry. بحث خادم مؤجل وتنقل بالكيبورد وتمييز المطابقة وحالات تحميل وخطأ وإعادة.
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: forms
 * variants: single, multiple, create-new
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AlertTriangle, Check, ChevronDown, Plus, RotateCcw, Search, X } from "lucide-react";
import {
  Avatar, Field, GuiRoot, Spinner, cn, fmtNum, t, useDebounce, useOutsideClose,
  type GuiCommonProps,
} from "./primitives";

export interface AsyncOption {
  id: string;
  label: string;
  hint?: string;
  avatar?: boolean;
  disabled?: boolean;
}
export const DEMO_CUSTOMERS: AsyncOption[] = [
  { id: "c1", label: "أحمد الشاذلي", hint: "\u20660100 123 4567\u2069 · القاهرة · 12 طلب", avatar: true },
  { id: "c2", label: "سارة محمود", hint: "\u20660111 987 6543\u2069 · الجيزة · 7 طلبات", avatar: true },
  { id: "c3", label: "محمود عبد الرحمن", hint: "\u20660122 555 0184\u2069 · الإسكندرية · 21 طلب", avatar: true },
  { id: "c4", label: "نورهان خالد", hint: "\u20660155 321 7788\u2069 · المنصورة · 3 طلبات", avatar: true },
  { id: "c5", label: "كريم سامي", hint: "\u20660109 876 1122\u2069 · طنطا · 9 طلبات", avatar: true },
  { id: "c6", label: "هبة الله مصطفى", hint: "\u20660114 222 9900\u2069 · أسيوط · 5 طلبات", avatar: true },
  { id: "c7", label: "عمر فاروق", hint: "\u20660127 654 3321\u2069 · القاهرة · 15 طلب", avatar: true },
  { id: "c8", label: "ريم أشرف", hint: "\u20660106 111 4455\u2069 · الزقازيق · طلبين", avatar: true },
  { id: "c9", label: "شركة النور للتجارة", hint: "عميل جملة · حد ائتمان 50,000 ج.م", avatar: true },
  { id: "c10", label: "مكتب الأمل للمحاسبة", hint: "عميل جملة · حد ائتمان 30,000 ج.م", avatar: true },
];

/** Simulated API: 550ms latency, fails when the query contains "خطأ" or "error". */
export const demoFetcher = (query: string): Promise<AsyncOption[]> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (/خطأ|error/i.test(query)) reject(new Error("network"));
      const q = query.trim().toLowerCase();
      resolve(DEMO_CUSTOMERS.filter((o) => !q || `${o.label} ${o.hint ?? ""}`.toLowerCase().includes(q)));
    }, 550);
  });

export interface AsyncSelectProps extends GuiCommonProps {
  label?: string;
  placeholder?: string;
  /** single value or, with multiple, an array */
  value?: string | string[] | null;
  onChange?: (value: string | string[] | null, option?: AsyncOption | AsyncOption[]) => void;
  fetcher?: (query: string) => Promise<AsyncOption[]>;
  multiple?: boolean;
  allowCreate?: boolean;
  onCreate?: (label: string) => void;
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  /** id for the search input (label/error wiring, error-summary jumps). */
  id?: string;
  /** Labels for pre-selected values the fetcher has not returned yet. */
  selectedOptions?: AsyncOption[];
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark style={{ background: "var(--gui-accent-soft)", color: "inherit", borderRadius: 3, padding: "0 1px", fontWeight: 800 }}>
        {text.slice(i, i + q.length)}
      </mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function AsyncSelect({
  label, placeholder, value, onChange, fetcher = demoFetcher, multiple,
  allowCreate = true, onCreate, error, hint, disabled, required, id: idProp, selectedOptions,
  locale, lang = locale ?? "ar", dir, className,
}: AsyncSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 280);
  const [options, setOptions] = useState<AsyncOption[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [highlight, setHighlight] = useState(0);
  const [known, setKnown] = useState<Map<string, AsyncOption>>(
    () => new Map([...DEMO_CUSTOMERS, ...(selectedOptions ?? [])].map((o) => [o.id, o])));
  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const inputId = idProp ?? `gui-async-${autoId}`;
  const listId = `${inputId}-listbox`;
  const [innerSingle, setInnerSingle] = useState<string | null>(null);
  const [innerMulti, setInnerMulti] = useState<string[]>([]);
  const [retryTick, setRetryTick] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const wrapRef = useOutsideClose(open, () => setOpen(false));

  const selectedIds = useMemo<string[]>(() => {
    if (value !== undefined) return value == null ? [] : Array.isArray(value) ? value : [value];
    return multiple ? innerMulti : innerSingle ? [innerSingle] : [];
  }, [value, multiple, innerMulti, innerSingle]);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setStatus("loading");
    fetcherRef.current(debounced)
      .then((opts) => {
        if (cancelled) return;
        setOptions(opts); setStatus("idle"); setHighlight(Math.max(0, opts.findIndex((o) => !o.disabled)));
        setKnown((p) => { const n = new Map(p); opts.forEach((o) => n.set(o.id, o)); return n; });
      })
      .catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, debounced, retryTick]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.children[highlight]?.scrollIntoView?.({ block: "nearest" });
  }, [highlight, open]);

  const pick = (option: AsyncOption) => {
    if (option.disabled) return;
    if (multiple) {
      const next = selectedIds.includes(option.id)
        ? selectedIds.filter((id) => id !== option.id)
        : [...selectedIds, option.id];
      setInnerMulti(next);
      onChange?.(next, next.map((id) => known.get(id)).filter(Boolean) as AsyncOption[]);
      setQuery("");
      inputRef.current?.focus();
    } else {
      setInnerSingle(option.id);
      onChange?.(option.id, option);
      setQuery(""); setOpen(false);
    }
  };
  const remove = (id: string) => {
    if (multiple) {
      const next = selectedIds.filter((x) => x !== id);
      setInnerMulti(next);
      onChange?.(next, next.map((x) => known.get(x)).filter(Boolean) as AsyncOption[]);
    } else {
      setInnerSingle(null);
      onChange?.(null);
    }
  };
  const create = () => {
    const name = query.trim();
    if (!name) return;
    const option: AsyncOption = { id: `new-${Date.now()}`, label: name, hint: t(lang, "Just created", "اتعمل دلوقتي"), avatar: true };
    setKnown((p) => new Map(p).set(option.id, option));
    onCreate?.(name);
    pick(option);
  };

  const moveHighlight = (delta: number) => {
    if (!options.length) return;
    setHighlight((h) => {
      let next = h;
      for (let step = 0; step < options.length; step++) {
        next = (next + delta + options.length) % options.length;
        if (!options[next].disabled) break;
      }
      return next;
    });
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); if (!open) setOpen(true); else moveHighlight(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (!open) setOpen(true); else moveHighlight(-1); }
    else if (e.key === "Home" && open) { e.preventDefault(); setHighlight(Math.max(0, options.findIndex((o) => !o.disabled))); }
    else if (e.key === "End" && open) {
      e.preventDefault();
      const lastEnabled = [...options].reverse().findIndex((o) => !o.disabled);
      if (lastEnabled >= 0) setHighlight(options.length - 1 - lastEnabled);
    }
    else if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key === "Enter") {
      e.preventDefault();
      if (open && options[highlight] && !options[highlight].disabled) pick(options[highlight]);
      else if (allowCreate && query.trim()) create();
    } else if (e.key === "Backspace" && !query && selectedIds.length) {
      remove(selectedIds[selectedIds.length - 1]);
    }
  };

  const control = (
    <div ref={wrapRef} className="relative min-w-0">
      <div
        className={cn("gui-input flex min-w-0 flex-wrap items-center gap-1.5", disabled && "opacity-55")}
        style={{ paddingBlock: ".25rem", minHeight: "2.875rem", cursor: disabled ? "not-allowed" : "text",
          borderColor: open ? "var(--gui-brand)" : error ? "var(--gui-danger)" : undefined,
          boxShadow: open ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)" : undefined }}
        onClick={() => { if (!disabled) { setOpen(true); inputRef.current?.focus(); } }}>
        <Search size={16} aria-hidden style={{ color: "var(--gui-faint)", flex: "none" }} />
        {selectedIds.map((id) => {
          const o = known.get(id) ?? { id, label: id };
          
          return multiple ? (
            <span key={id} className="gui-pop inline-flex max-w-40 items-center gap-1.5 rounded-full py-0.5 pe-0.5 ps-1 text-[13px] font-bold"
              style={{ background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }}>
              <Avatar name={o.label} size={20} /><span className="truncate">{o.label}</span>
              <button type="button" aria-label={t(lang, `Remove ${o.label}`, `شيل ${o.label}`)}
                onClick={(e) => { e.stopPropagation(); remove(id); }}
                className="-my-1.5 grid size-9 flex-none place-items-center rounded-full hover:opacity-70">
                <X size={14} aria-hidden />
              </button>
            </span>
          ) : (
            <span key={id} className="inline-flex min-w-0 items-center gap-2 font-bold">
              {o.avatar && <Avatar name={o.label} size={26} />}
              <span className="truncate">{o.label}</span>
            </span>
          );
        })}
        <input ref={inputRef} id={inputId} value={query} disabled={disabled}
          role="combobox" aria-expanded={open} aria-haspopup="listbox" aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && options[highlight] ? `${listId}-opt-${options[highlight].id}` : undefined}
          aria-invalid={!!error} aria-required={required || undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          autoComplete="off" spellCheck={false}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onKeyDown={onKeyDown}
          placeholder={selectedIds.length && !multiple ? "" :
            selectedIds.length && multiple && !placeholder
              ? t(lang, "Add…", "ضيف…")
              : placeholder ?? t(lang, "Search customers…", "دوّر على عميل…")}
          aria-label={label ?? placeholder ?? t(lang, "Search", "بحث")}
          className="min-h-10 min-w-10 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--gui-faint)]" />
        {status === "loading" && open
          ? <Spinner size={16} />
          : selectedIds.length > 0
            ? (
              <button type="button" aria-label={t(lang, "Clear selection", "امسح الاختيار")}
                onClick={(e) => {
                  e.stopPropagation();
                  if (multiple) { setInnerMulti([]); onChange?.([], []); }
                  else remove(selectedIds[0]);
                  inputRef.current?.focus();
                }}
                className="-my-1 grid size-10 flex-none place-items-center rounded-full gui-muted hover:opacity-70">
                <X size={16} aria-hidden />
              </button>
            )
            : <ChevronDown size={16} aria-hidden style={{ color: "var(--gui-faint)",
                transition: "transform .2s", transform: open ? "rotate(180deg)" : undefined }} />}
      </div>

      {open && !disabled && (
        <div id={listId} className="gui-menu gui-scroll" role="listbox" aria-label={label}
          aria-multiselectable={multiple || undefined}
          style={{ top: "calc(100% + .45rem)", insetInlineStart: 0, insetInlineEnd: 0, maxHeight: "min(19rem,60dvh)" }}>
          {status === "loading" ? (
            <div className="grid gap-1 p-1" role="status" aria-busy="true" aria-label={t(lang, "Searching…", "جاري البحث…")}>
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3 px-2.5 py-2" style={{ opacity: 1 - i * 0.25 }}>
                  <div className="gui-skeleton" style={{ width: 34, height: 34, borderRadius: "50%" }} />
                  <div className="grid flex-1 gap-1.5">
                    <div className="gui-skeleton" style={{ height: 12, width: `${55 - i * 10}%` }} />
                    <div className="gui-skeleton" style={{ height: 10, width: "38%" }} />
                  </div>
                </div>
              ))}
            </div>
          ) : status === "error" ? (
            <div role="alert" className="grid place-items-center gap-2 px-4 py-6 text-center">
              <AlertTriangle size={22} aria-hidden style={{ color: "var(--gui-danger)" }} />
              <p className="text-sm font-bold">{t(lang, "Search failed", "البحث فشل")}</p>
              <p className="text-sm gui-muted">{t(lang, "The server didn't answer. Try again.", "السيرفر مردش. حاول تاني.")}</p>
              <button type="button" className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-extrabold"
                style={{ color: "var(--gui-brand-strong)", background: "var(--gui-brand-soft)" }} onClick={() => setRetryTick((n) => n + 1)}>
                <RotateCcw size={14} aria-hidden />{t(lang, "Retry", "حاول تاني")}
              </button>
            </div>
          ) : (
            <>
              <div ref={listRef}>
                {options.map((o, i) => {
                  const isSel = selectedIds.includes(o.id);
                  return (
                    <button key={o.id} id={`${listId}-opt-${o.id}`} type="button" role="option" aria-selected={isSel}
                      tabIndex={-1}
                      data-highlighted={i === highlight || undefined}
                      className="gui-menu-item" disabled={o.disabled}
                      onMouseEnter={() => setHighlight(i)}
                      onClick={() => pick(o)}>
                      {o.avatar && <Avatar name={o.label} size={34} />}
                      <span className="grid min-w-0 flex-1 leading-tight">
                        <span className="truncate font-bold"><Highlight text={o.label} query={debounced} /></span>
                        {o.hint && <span className="gui-bidi truncate text-[13px] font-medium gui-muted">{o.hint}</span>}
                      </span>
                      {isSel && <Check size={17} aria-hidden style={{ color: "var(--gui-brand)" }} />}
                    </button>
                  );
                })}
              </div>
              {options.length === 0 && (
                <p role="status" className="px-3 py-4 text-center text-sm gui-muted">
                  {t(lang, `No matches for “${debounced}”`, `مفيش نتائج لـ«${debounced}»`)}
                </p>
              )}
              {allowCreate && query.trim() && !options.some((o) => o.label.trim().toLowerCase() === query.trim().toLowerCase()) && (
                <button type="button" className="gui-menu-item" onClick={create}
                  style={{ color: "var(--gui-brand-strong)", borderTop: "1px solid var(--gui-line)", borderRadius: 0 }}>
                  <span className="grid size-9 flex-none place-items-center rounded-full"
                    style={{ background: "var(--gui-brand-soft)" }}>
                    <Plus size={16} aria-hidden />
                  </span>
                  {t(lang, `Create “${query.trim()}”`, `اعمل «${query.trim()}» جديد`)}
                </button>
              )}
              {options.length > 0 && (
                <p className="hidden px-3 pb-1.5 pt-2 text-xs gui-faint sm:block">
                  {t(lang, `${options.length} results · ↑↓ to move · Enter to pick`,
                    `${fmtNum(options.length, lang)} نتيجة · الأسهم للتنقل · Enter للاختيار`)}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      {label
        ? <Field label={label} error={error} hint={hint} required={required} htmlFor={inputId}>{control}</Field>
        : control}
    </GuiRoot>
  );
}
