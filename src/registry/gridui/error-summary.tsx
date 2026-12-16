/**
 * @gridui
 * name: error-summary
 * title: Error summary
 * titleAr: ملخص أخطاء
 * description: Grouped, clickable errors that scroll to and flash the offending field. أخطاء مجمعة قابلة للضغط تنقلك للحقل وتومض حوله.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: feedback
 * variants: error, success, grouped
 */
import { useEffect, useRef, useState } from "react";
import { AlertOctagon, ArrowUpRight, CheckCircle2, ChevronDown, X } from "lucide-react";
import { Button, GuiRoot, cn, fmtNum, t, type GuiCommonProps } from "./primitives";

export interface FieldError {
  /** id of the input element — clicking scrolls to and focuses it. */
  fieldId: string;
  label: string;
  message: string;
  section?: string;
}
export const DEMO_ERRORS: FieldError[] = [
  { fieldId: "gui-demo-name", label: "اسم العميل", message: "الاسم مطلوب", section: "بيانات العميل" },
  { fieldId: "gui-demo-phone", label: "رقم الموبايل", message: "الرقم ناقص رقمين — الموبايل المصري 11 رقم", section: "بيانات العميل" },
  { fieldId: "gui-demo-amount", label: "المبلغ", message: "المبلغ أكبر من حد الائتمان المتاح (5,000 ج.م)", section: "الدفع" },
  { fieldId: "gui-demo-date", label: "تاريخ التوصيل", message: "التاريخ في الماضي — اختر بكرة أو بعده", section: "التوصيل" },
];

export interface ErrorSummaryProps extends GuiCommonProps {
  errors?: FieldError[];
  title?: string;
  /** success = green confirmation summary (e.g. after a clean submit) */
  variant?: "error" | "success";
  dismissible?: boolean;
  /** Focus the summary when it appears (screen-reader friendly submit flow). */
  autoFocus?: boolean;
  onDismiss?: () => void;
  onJump?: (error: FieldError) => void;
}

export function ErrorSummary({
  errors = DEMO_ERRORS, title, variant = "error", dismissible = true,
  autoFocus, onDismiss, onJump, locale, lang = locale ?? "ar", dir, className,
}: ErrorSummaryProps) {
  const [dismissed, setDismissed] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const signature = errors.map((e) => `${e.fieldId}:${e.message}`).join("|");
  useEffect(() => {
    if (errors.length) { setDismissed(false); setShakeKey((k) => k + 1); }
    // Shake/reveal only when the actual errors change, not on array identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);
  useEffect(() => {
    if (autoFocus && errors.length) ref.current?.focus();
  }, [autoFocus, errors.length]);

  if (dismissed || errors.length === 0) return null;

  const isError = variant === "error";
  const color = isError ? "var(--gui-danger)" : "var(--gui-success)";
  const bg = isError ? "var(--gui-danger-soft)" : "var(--gui-success-soft)";
  const heading = title ?? (isError
    ? t(lang, `${errors.length} thing${errors.length === 1 ? "" : "s"} to fix before saving`,
        `${fmtNum(errors.length, lang)} ${errors.length === 1 ? "حاجة محتاجة تتصلح" : "حاجات محتاجة تتصلح"} قبل الحفظ`)
    : t(lang, "All good — ready to save", "كله تمام — جاهز للحفظ"));

  const sections = [...new Set(errors.map((e) => e.section ?? ""))];

  const jump = (e: FieldError) => {
    onJump?.(e);
    const found = document.getElementById(e.fieldId);
    // fieldId may point at a wrapper (composite fields): focus its control.
    const el = found && !/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(found.tagName)
      ? found.querySelector<HTMLElement>("input,select,textarea,button,[tabindex]") ?? found
      : found;
    if (el) {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView?.({ behavior: reduced ? "auto" : "smooth", block: "center" });
      setTimeout(() => el.focus({ preventScroll: true }), reduced ? 0 : 350);
      if (!reduced) el.animate(
        [{ boxShadow: "0 0 0 0 transparent" },
         { boxShadow: `0 0 0 4px color-mix(in srgb, ${color} 45%, transparent)` },
         { boxShadow: "0 0 0 0 transparent" }],
        { duration: 1100, iterations: 2 });
    }
  };

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <div key={shakeKey} ref={ref} tabIndex={-1}
        role={isError ? "alert" : "status"} aria-live={isError ? "assertive" : "polite"}
        className={cn("rounded-[var(--gui-radius)] p-4 outline-none sm:p-5", isError && "gui-shake")}
        style={{ background: bg, border: `1.5px solid color-mix(in srgb, ${color} 35%, transparent)` }}>
        <div className="flex items-center gap-2.5">
          <span className="gui-pop grid size-9 flex-none place-items-center rounded-full text-white"
            style={{ background: color }}>
            {isError ? <AlertOctagon size={18} aria-hidden /> : <CheckCircle2 size={18} aria-hidden />}
          </span>
          <h3 className="min-w-0 flex-1 text-[15px] font-extrabold leading-snug" style={{ color }}>{heading}</h3>
          <button type="button" aria-expanded={!collapsed}
            aria-label={collapsed ? t(lang, "Show details", "اعرض التفاصيل") : t(lang, "Hide details", "اخفي التفاصيل")}
            className="-my-1 grid size-10 flex-none place-items-center rounded-full transition-transform hover:bg-[color-mix(in_srgb,var(--gui-surface)_60%,transparent)]"
            style={{ color }} onClick={() => setCollapsed((c) => !c)}>
            <ChevronDown size={17} aria-hidden
              style={{ transition: "transform .2s", transform: collapsed ? undefined : "rotate(180deg)" }} />
          </button>
          {dismissible && (
            <button type="button" aria-label={t(lang, "Dismiss", "إغلاق")}
              className="-my-1 grid size-10 flex-none place-items-center rounded-full hover:bg-[color-mix(in_srgb,var(--gui-surface)_60%,transparent)]" style={{ color }}
              onClick={() => { setDismissed(true); onDismiss?.(); }}>
              <X size={17} aria-hidden />
            </button>
          )}
        </div>

        <div className="grid transition-all duration-300" aria-hidden={collapsed || undefined}
          {...(collapsed ? { inert: true } as Record<string, unknown> : {})}
          style={{ gridTemplateRows: collapsed ? "0fr" : "1fr", opacity: collapsed ? 0 : 1 }}>
          <div className="overflow-hidden">
            <div className="grid gap-3.5 pt-3.5">
              {sections.map((section) => (
                <div key={section || "all"}>
                  {section && sections.length > 1 && (
                    <p className="gui-eyebrow mb-1.5" style={{ color }}>{section}</p>
                  )}
                  <ul className="grid gap-1" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                    {errors.filter((e) => (e.section ?? "") === section).map((e) => (
                      <li key={e.fieldId + e.message}>
                        {e.fieldId ? (
                        <button type="button" onClick={() => jump(e)}
                          className="group flex min-h-11 w-full items-center gap-2 rounded-[.65rem] px-3 py-2 text-start text-sm leading-relaxed transition-colors bg-[color-mix(in_srgb,var(--gui-surface)_55%,transparent)] hover:bg-[color-mix(in_srgb,var(--gui-surface)_88%,transparent)]">
                          <span className="font-extrabold">{e.label}:</span>
                          <span className="min-w-0 flex-1">{e.message}</span>
                          <span className="grid size-7 flex-none place-items-center rounded-full transition-transform group-hover:-translate-y-px"
                            style={{ background: `color-mix(in srgb, ${color} 14%, transparent)`, color }}>
                            <ArrowUpRight size={14} aria-hidden className="rtl:-scale-x-100" />
                          </span>
                        </button>
                        ) : (
                        <p className="flex min-h-11 items-center gap-2 rounded-[.65rem] px-3 py-2 text-sm leading-relaxed bg-[color-mix(in_srgb,var(--gui-surface)_55%,transparent)]">
                          <span className="font-extrabold">{e.label}:</span>
                          <span className="flex-1">{e.message}</span>
                        </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {isError && (
                <p className="text-[13px] gui-muted">
                  {t(lang, "Click any item to jump straight to the field.",
                    "اضغط على أي بند عشان تروح للحقل على طول.")}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </GuiRoot>
  );
}

/** Self-contained demo: summary + the fields it points at, with a fix-all action. */
export function ErrorSummaryDemo({ locale, lang = locale ?? "ar", dir, className }: GuiCommonProps) {
  const [errors, setErrors] = useState<FieldError[]>(DEMO_ERRORS);
  const [values, setValues] = useState({ name: "", phone: "0100 123 45", amount: "7,500", date: "" });
  const field = (
    id: string, label: string, key: keyof typeof values, props: Record<string, string> = {},
  ) => {
    const err = errors.find((e) => e.fieldId === id);
    return (
      <label className="grid gap-1.5 text-sm font-bold">
        {label}
        <input id={id} className="gui-input" value={values[key]} aria-invalid={!!err}
          aria-describedby={err ? `${id}-error` : undefined}
          onChange={(e) => {
            setValues((v) => ({ ...v, [key]: e.target.value }));
            setErrors((p) => p.filter((x) => x.fieldId !== id));
          }} {...props} />
        {err && <span id={`${id}-error`} className="text-[13px] font-semibold leading-relaxed" style={{ color: "var(--gui-danger)" }}>{err.message}</span>}
      </label>
    );
  };
  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <div className="grid gap-4">
        {errors.length > 0
          ? <ErrorSummary lang={lang} errors={errors} />
          : <ErrorSummary lang={lang} variant="success" dismissible={false}
              errors={[{ fieldId: "", label: t(lang, "Form", "النموذج"),
                message: t(lang, "Every field passes validation.", "كل الحقول عدّت التحقق.") }]} />}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("gui-demo-name", t(lang, "Customer name", "اسم العميل"), "name")}
          {field("gui-demo-phone", t(lang, "Mobile", "رقم الموبايل"), "phone", { dir: "ltr" })}
          {field("gui-demo-amount", t(lang, "Amount (EGP)", "المبلغ (ج.م)"), "amount", { dir: "ltr" })}
          {field("gui-demo-date", t(lang, "Delivery date", "تاريخ التوصيل"), "date", { type: "date" })}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => setErrors(DEMO_ERRORS)}>
            {t(lang, "Bring errors back", "رجّع الأخطاء")}
          </Button>
          <Button size="sm" disabled={errors.length > 0}>
            {errors.length > 0
              ? t(lang, `Fix ${errors.length} first`, `صلّح ${fmtNum(errors.length, lang)} الأول`)
              : t(lang, "Save order", "احفظ الطلب")}
          </Button>
        </div>
      </div>
    </GuiRoot>
  );
}
