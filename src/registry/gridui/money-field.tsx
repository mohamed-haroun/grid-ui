/**
 * @gridui
 * name: money-field
 * title: Money field
 * titleAr: حقل فلوس
 * description: Formatted amount with currency picker, steppers, VAT shortcut and Arabic amount-in-words. مبلغ منسّق بعملات وخطوات واختصار ضريبة والمبلغ مكتوبًا بالحروف.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: forms
 * variants: EGP, multi-currency, quick-amounts, amount-in-words
 */
import { useEffect, useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import {
  Field, GuiRoot, cn, fmtMoney, fmtNum, t, useControllable, type GuiCommonProps,
} from "./primitives";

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

const parseAmount = (raw: string): number | null => {
  const cleaned = raw
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[,,\s]/g, "").replace("٫", ".").replace(/[^\d.-]/g, "")
    .replace(/(\..*)\./g, "$1");
  if (!cleaned || cleaned === "-" || cleaned === ".") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
};

export interface MoneyFieldProps extends GuiCommonProps {
  label?: string;
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null, currency: CurrencyCode) => void;
  currency?: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
  /** Lock the currency picker (symbol only). */
  fixedCurrency?: boolean;
  min?: number;
  max?: number;
  step?: number;
  /** Quick-amount chips under the field. */
  quickAmounts?: number[];
  showWords?: boolean;
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  /** id for the amount input (label/error wiring, error-summary jumps). */
  id?: string;
}

export function MoneyField({
  label, value, defaultValue = 4850, onChange, currency: currencyProp = "EGP",
  onCurrencyChange, fixedCurrency, min = 0, max, step = 50,
  quickAmounts = [500, 1000, 2500, 5000], showWords = true,
  error: errorProp, hint, disabled, required, placeholder, id: idProp,
  locale, lang = locale ?? "ar", dir, className,
}: MoneyFieldProps) {
  const [amount, setAmount] = useControllable<number | null>(value, defaultValue,
    (v) => onChange?.(v, currency));
  const [currency, setCurrency] = useState<CurrencyCode>(currencyProp);
  useEffect(() => { setCurrency(currencyProp); }, [currencyProp]);
  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const inputId = idProp ?? `gui-money-${autoId}`;
  const [text, setText] = useState<string>(amount == null ? "" : String(amount));
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => { if (!focused) setText(amount == null ? "" : fmtNum(amount, "en")); }, [amount, focused]);

  const validationError = (() => {
    if (!touched && !errorProp) return undefined;
    if (errorProp) return errorProp;
    if (amount == null) return required ? t(lang, "Amount is required", "المبلغ مطلوب") : undefined;
    if (min !== undefined && amount < min)
      return t(lang, `Minimum is ${fmtMoney(min, lang, currency)}`, `الحد الأدنى ${fmtMoney(min, lang, currency)}`);
    if (max !== undefined && amount > max)
      return t(lang, `Maximum is ${fmtMoney(max, lang, currency)}`, `الحد الأقصى ${fmtMoney(max, lang, currency)}`);
    return undefined;
  })();

  const commitText = (raw: string) => {
    setText(raw);
    setAmount(parseAmount(raw));
  };
  const bump = (delta: number) => {
    const next = Math.max(min ?? -Infinity, Math.min(max ?? Infinity, (amount ?? 0) + delta));
    setAmount(next); setTouched(true);
  };
  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol ?? currency;

  const control = (
    <div className="grid min-w-0 gap-2">
      <div className="relative min-w-0">
        {/* Segmented money control: [−] [amount → currency] [+]. The amount
            is end-aligned next to the currency (never stranded at the far
            edge), the currency segment is width-capped, and the whole row
            is overflow-hidden + min-w-0 so it can never spill over the
            neighbouring field in a two-column form. */}
        <div className="gui-input flex min-w-0 items-stretch gap-0 overflow-hidden p-0" dir="ltr"
          style={{ minHeight: "2.875rem", padding: 0,
            borderColor: validationError ? "var(--gui-danger)" : focused ? "var(--gui-brand)" : undefined,
            boxShadow: focused ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)" : undefined,
            opacity: disabled ? .55 : 1 }}>
          <button type="button" disabled={disabled || (amount != null && min !== undefined && amount <= min)}
            aria-label={t(lang, `Decrease by ${step}`, `قلّل ${fmtNum(step, lang)}`)}
            onClick={() => bump(-step)}
            className="grid w-10 flex-none place-items-center self-stretch transition-colors hover:bg-[var(--gui-surface-2)] disabled:opacity-40"
            style={{ borderInlineEnd: "1px solid var(--gui-line)", background: "var(--gui-surface-2)", color: "var(--gui-muted)" }}>
            <Minus size={17} aria-hidden />
          </button>
          <input
            id={inputId}
            inputMode="decimal" dir="ltr" disabled={disabled} value={text}
            onChange={(e) => commitText(e.target.value)}
            onFocus={(e) => { setFocused(true); setText(amount == null ? "" : String(amount)); e.target.select(); }}
            onBlur={() => { setFocused(false); setTouched(true); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") { e.preventDefault(); bump(step * (e.shiftKey ? 10 : 1)); }
              if (e.key === "ArrowDown") { e.preventDefault(); bump(-step * (e.shiftKey ? 10 : 1)); }
            }}
            placeholder={placeholder ?? "0"}
            aria-label={label ?? t(lang, "Amount", "المبلغ")}
            aria-invalid={!!validationError} aria-required={required || undefined}
            aria-describedby={validationError ? `${inputId}-error`
              : hint ? `${inputId}-hint` : showWords && amount != null && amount > 0 ? `${inputId}-words` : undefined}
            className="gui-num min-w-0 flex-1 bg-transparent px-3 py-2.5 text-end text-[17px] font-extrabold outline-none placeholder:font-semibold placeholder:text-[var(--gui-faint)]" />
          {fixedCurrency ? (
            <span className="flex flex-none items-center px-2.5 text-sm font-extrabold gui-muted">{symbol}</span>
          ) : (
            <select value={currency} disabled={disabled}
              aria-label={t(lang, "Currency", "العملة")}
              onChange={(e) => {
                const next = e.target.value as CurrencyCode;
                setCurrency(next); onCurrencyChange?.(next); onChange?.(amount, next);
              }}
              className="w-24 flex-none cursor-pointer truncate bg-transparent py-2.5 pe-1 ps-2 text-sm font-extrabold outline-none"
              style={{ color: "var(--gui-brand-strong)", borderInlineStart: "1px solid var(--gui-line)" }}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.symbol} {c.code}</option>
              ))}
            </select>
          )}
          <button type="button" disabled={disabled || (amount != null && max !== undefined && amount >= max)}
            aria-label={t(lang, `Increase by ${step}`, `زوّد ${fmtNum(step, lang)}`)}
            onClick={() => bump(step)}
            className="grid w-10 flex-none place-items-center self-stretch transition-colors hover:bg-[var(--gui-surface-2)] disabled:opacity-40"
            style={{ borderInlineStart: "1px solid var(--gui-line)", background: "var(--gui-surface-2)", color: "var(--gui-muted)" }}>
            <Plus size={17} aria-hidden />
          </button>
        </div>
      </div>

      {quickAmounts.length > 0 && !disabled && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t(lang, "Quick amounts", "مبالغ سريعة")}>
          {quickAmounts.map((q) => (
            <button key={q} type="button" className="gui-chip flex-1 justify-center px-2" data-active={amount === q} aria-pressed={amount === q}
              onClick={() => { setAmount(q); setTouched(true); }}>
              <span className="gui-num">{fmtNum(q, lang)}</span><span className="text-[11px] font-bold opacity-70">{lang === "ar" ? symbol : currency}</span>
            </button>
          ))}
          {amount != null && amount > 0 && (
            <button type="button" className="gui-chip"
              onClick={() => setAmount(Math.round(amount * 1.14 * 100) / 100)}>
              {t(lang, "+14% VAT", "\u2066+14٪\u2069 ضريبة")}
            </button>
          )}
        </div>
      )}

      {showWords && amount != null && amount > 0 && !validationError && (
        <p id={`${inputId}-words`} className="gui-pop text-sm leading-relaxed gui-muted">
          {lang === "ar"
            ? <>فقط <strong style={{ color: "var(--gui-ink)" }}>{amountInWordsAr(amount)}</strong> {symbol} لا غير</>
            : <>{fmtMoney(amount, lang, currency, 2)} — {CURRENCIES.find((c) => c.code === currency)?.en}</>}
        </p>
      )}
    </div>
  );

  return (
    <GuiRoot lang={lang} dir={dir} className={cn(className)}>
      {label
        ? <Field label={label} error={validationError} hint={hint} required={required} htmlFor={inputId}>{control}</Field>
        : <>{control}{validationError && (
            <p id={`${inputId}-error`} role="alert" className="mt-2 text-[13px] font-semibold leading-relaxed"
              style={{ color: "var(--gui-danger)" }}>{validationError}</p>)}</>}
    </GuiRoot>
  );
}
