/**
 * @gridui
 * name: phone-field
 * title: Egyptian phone field
 * titleAr: حقل موبايل مصري
 * description: Normalises +20/0020/0, detects Vodafone/Etisalat/Orange/WE, validates and deep-links WhatsApp. بيوحّد الصيغ وبيكتشف الشبكة وبيتحقق ويربط واتساب مباشرة.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: forms
 * variants: operator-detection, whatsapp, bidi-safe
 */
import { useId, useState } from "react";
import { CheckCircle2, Copy, MessageCircle, Phone } from "lucide-react";
import {
  Field, GuiRoot, ToastStack, cn, t, useControllable, useToasts, type GuiCommonProps,
} from "./primitives";

export type EgyptianOperator = "Vodafone" | "Etisalat" | "Orange" | "WE";
const OPERATORS: Record<string, { name: EgyptianOperator; ar: string; color: string }> = {
  "010": { name: "Vodafone", ar: "فودافون", color: "#e60000" },
  "011": { name: "Etisalat", ar: "اتصالات", color: "#4d6600" },
  "012": { name: "Orange", ar: "أورانج", color: "#c2410c" },
  "015": { name: "WE", ar: "وي", color: "#5c2d91" },
};

/** Normalise any Egyptian input (+20 / 0020 / 20 / 0…) to 11 local digits. */
export function normalizeEgyptianPhone(raw: string): string {
  let d = raw.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, "");
  if (d.startsWith("0020")) d = d.slice(4);
  else if (d.startsWith("20") && d.length > 11) d = d.slice(2);
  if (d.length === 10 && d.startsWith("1")) d = `0${d}`;
  return d.slice(0, 11);
}
export const isValidEgyptianPhone = (raw: string) => /^01[0125]\d{8}$/.test(normalizeEgyptianPhone(raw));
export const operatorOf = (raw: string) => OPERATORS[normalizeEgyptianPhone(raw).slice(0, 3)] ?? null;
export const formatEgyptianPhone = (raw: string) => {
  const d = normalizeEgyptianPhone(raw);
  return [d.slice(0, 4), d.slice(4, 7), d.slice(7)].filter(Boolean).join(" ");
};
export const toInternational = (raw: string) => `+20${normalizeEgyptianPhone(raw).slice(1)}`;

export interface PhoneFieldProps extends GuiCommonProps {
  label?: string;
  /** Local (010…) or international (+20…) — normalised internally. */
  value?: string;
  defaultValue?: string;
  onChange?: (local: string, international: string, valid: boolean) => void;
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  /** Show WhatsApp + copy actions when the number is valid. */
  actions?: boolean;
  /** id for the phone input (label/error wiring, error-summary jumps). */
  id?: string;
}

export function PhoneField({
  label, value, defaultValue = "01001234567", onChange, error: errorProp, hint,
  disabled, required, actions = true, id: idProp, locale, lang = locale ?? "ar", dir, className,
}: PhoneFieldProps) {
  const [digits, setDigits] = useControllable(value !== undefined ? normalizeEgyptianPhone(value) : undefined,
    normalizeEgyptianPhone(defaultValue),
    (d) => onChange?.(d, toInternational(d), isValidEgyptianPhone(d)));
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const { toasts, push, dismiss, pause, resume } = useToasts();

  const valid = isValidEgyptianPhone(digits);
  const operator = operatorOf(digits);
  const error = errorProp ?? (touched && digits.length > 0 && !valid
    ? digits.length < 11
      ? t(lang, `Missing ${11 - digits.length} digit(s) — Egyptian mobiles are 11 digits`,
          `ناقص ${11 - digits.length} رقم — الموبايل المصري 11 رقم`)
      : t(lang, "Must start with 010, 011, 012 or 015", "لازم يبدأ بـ010 أو 011 أو 012 أو 015")
    : touched && required && !digits
      ? t(lang, "Mobile number is required", "رقم الموبايل مطلوب")
      : undefined);

  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const inputId = idProp ?? `gui-phone-${autoId}`;

  const control = (
    <div className="grid min-w-0 gap-2">
      <div className="gui-input flex min-w-0 items-stretch gap-0 overflow-hidden p-0" dir="ltr"
        style={{ minHeight: "2.875rem", padding: 0,
          borderColor: error ? "var(--gui-danger)" : focused ? "var(--gui-brand)" : valid && touched ? "var(--gui-success)" : undefined,
          boxShadow: focused ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)" : undefined,
          opacity: disabled ? .55 : 1 }}>
        {/* Text segment, not a flag emoji (flags render as letters on Windows). */}
        <span className="flex flex-none items-center gap-1.5 self-stretch px-3 font-extrabold"
          style={{ background: "var(--gui-surface-2)", borderInlineEnd: "1px solid var(--gui-line)" }}>
          <span aria-hidden className="text-xs tracking-wide gui-muted">EG</span>
          <span className="gui-num text-sm">+20</span>
        </span>
        <input
          id={inputId}
          type="tel" inputMode="tel" dir="ltr" autoComplete="tel" disabled={disabled}
          value={formatEgyptianPhone(digits)}
          onChange={(e) => setDigits(normalizeEgyptianPhone(e.target.value))}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); setTouched(true); }}
          placeholder="0100 123 4567"
          aria-label={label ?? t(lang, "Egyptian mobile number", "رقم موبايل مصري")}
          aria-invalid={!!error} aria-required={required || undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className="gui-num min-w-0 flex-1 bg-transparent px-3 py-2.5 text-start text-base font-extrabold tracking-[.02em] outline-none placeholder:font-semibold placeholder:text-[var(--gui-faint)]" />
        {operator && digits.length >= 3 && (
          <span className="gui-pop me-2 hidden flex-none items-center gap-1.5 self-center rounded-full px-2.5 py-1 text-xs font-extrabold min-[480px]:inline-flex"
            style={{ background: `color-mix(in srgb, ${operator.color} 13%, transparent)`, color: operator.color }}>
            {lang === "ar" ? operator.ar : operator.name}
          </span>
        )}
        {valid && (
          <CheckCircle2 size={20} aria-hidden className="me-3 flex-none self-center" style={{ color: "var(--gui-success)" }} />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {digits.length > 0 && !valid && digits.length < 11 && (
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-24 overflow-hidden rounded-full" aria-hidden
              style={{ background: "var(--gui-line)" }}>
              <span className="block h-full rounded-full transition-all"
                style={{ width: `${(digits.length / 11) * 100}%`, background: "var(--gui-brand)" }} />
            </span>
            <span className="text-xs font-bold gui-muted">
              {t(lang, `${11 - digits.length} digits to go`, `باقي ${11 - digits.length} أرقام`)}
            </span>
          </span>
        )}
        {operator && digits.length >= 3 && (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold min-[480px]:hidden">
            <span className="size-2.5 rounded-full" style={{ background: operator.color }} aria-hidden />
            {lang === "ar" ? operator.ar : operator.name}
          </span>
        )}
        {valid && (
          <span className="text-sm gui-muted" role="status">
            {t(lang, "International:", "الدولي:")}{" "}
            <code dir="ltr" className="gui-num font-bold" style={{ color: "var(--gui-ink)" }}>
              {toInternational(digits)}
            </code>
          </span>
        )}
        {actions && valid && !disabled && (
          <span className="ms-auto flex gap-1.5">
            <a href={`https://wa.me/${toInternational(digits).replace("+", "")}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold transition-transform hover:-translate-y-px"
              style={{ background: "#25d366", color: "#07331a" }}>
              <MessageCircle size={14} aria-hidden />واتساب
            </a>
            <a href={`tel:${toInternational(digits)}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold"
              style={{ background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }}>
              <Phone size={14} aria-hidden />{t(lang, "Call", "اتصال")}
            </a>
            <button type="button"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold"
              style={{ border: "1.5px solid var(--gui-line)", color: "var(--gui-muted)" }}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(toInternational(digits));
                  push({ title: t(lang, "Number copied", "اتنسخ الرقم") });
                } catch {
                  push({ title: t(lang, "Copy failed — copy it manually", "النسخ فشل — انسخه يدويًا"), tone: "danger" });
                }
              }}>
              <Copy size={14} aria-hidden />{t(lang, "Copy", "نسخ")}
            </button>
          </span>
        )}
      </div>
    </div>
  );

  return (
    <GuiRoot lang={lang} dir={dir} className={cn(className)}>
      {label
        ? <Field label={label} error={error} hint={hint} required={required} htmlFor={inputId}>{control}</Field>
        : <>{control}{error && (
            <p id={`${inputId}-error`} role="alert" className="mt-2 text-[13px] font-semibold leading-relaxed"
              style={{ color: "var(--gui-danger)" }}>{error}</p>)}</>}
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}
