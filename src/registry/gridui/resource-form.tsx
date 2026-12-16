/**
 * @gridui
 * name: resource-form
 * title: Resource form
 * titleAr: نموذج إدخال كامل
 * description: Validated order form composing async-select, money, phone and error-summary, with live summary. نموذج طلب بتحقق كامل يركّب الاختيار البحثي والفلوس والموبايل وملخص الأخطاء مع ملخص حي.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: async-select, error-summary, money-field, phone-field, primitives
 * categories: forms
 * variants: single, two-column, steps
 */
import { useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft, ArrowRight, Check, PartyPopper, RotateCcw, Save, Truck, UserRound, Wallet,
} from "lucide-react";
import {
  Button, Card, Field, GuiRoot, Input, Select, Switch, Textarea,
  ToastStack, cn, fmtMoney, t, useToasts, type GuiCommonProps,
} from "./primitives";
import { AsyncSelect } from "./async-select";
import { MoneyField } from "./money-field";
import { PhoneField, isValidEgyptianPhone } from "./phone-field";
import { ErrorSummary, type FieldError } from "./error-summary";

export interface OrderFormValues {
  customerId: string | null;
  phone: string;
  city: string;
  address: string;
  amount: number | null;
  payment: "cash" | "card" | "transfer" | "wallet";
  deposit: number | null;
  notes: string;
  notifyWhatsApp: boolean;
  giftWrap: boolean;
}
export const EMPTY_ORDER_FORM: OrderFormValues = {
  customerId: null, phone: "", city: "", address: "", amount: null,
  payment: "cash", deposit: null, notes: "", notifyWhatsApp: true, giftWrap: false,
};

export interface ResourceFormProps extends GuiCommonProps {
  /** single = one column · two-column = paired fields · steps = 3-step wizard */
  variant?: "single" | "two-column" | "steps";
  title?: string;
  initialValues?: Partial<OrderFormValues>;
  onSubmit?: (values: OrderFormValues) => void | Promise<void>;
  onCancel?: () => void;
}

const CITIES = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط", "الزقازيق", "بنها"];

export function ResourceForm({
  variant = "two-column", title, initialValues, onSubmit, onCancel,
  locale, lang = locale ?? "ar", dir, className,
}: ResourceFormProps) {
  const [values, setValues] = useState<OrderFormValues>({ ...EMPTY_ORDER_FORM, ...initialValues });
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [submitCount, setSubmitCount] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const savedHeadingRef = useRef<HTMLHeadingElement>(null);
  const { toasts, push, dismiss, pause, resume } = useToasts();

  const set = <K extends keyof OrderFormValues>(key: K, v: OrderFormValues[K]) => {
    setValues((p) => ({ ...p, [key]: v }));
    setErrors((p) => p.filter((e) => e.fieldId !== `gui-form-${key}`));
  };

  const validate = (onlyStep?: number): FieldError[] => {
    const errs: FieldError[] = [];
    const add = (key: string, label: string, message: string, section: string, s: number) => {
      if (onlyStep === undefined || onlyStep === s)
        errs.push({ fieldId: `gui-form-${key}`, label, message, section });
    };
    if (!values.customerId)
      add("customerId", t(lang, "Customer", "العميل"), t(lang, "Pick a customer or create one", "اختر عميل أو اعمل واحد جديد"), t(lang, "Customer", "بيانات العميل"), 0);
    if (!isValidEgyptianPhone(values.phone))
      add("phone", t(lang, "Mobile", "رقم الموبايل"), t(lang, "Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)"), t(lang, "Customer", "بيانات العميل"), 0);
    if (!values.city)
      add("city", t(lang, "City", "المدينة"), t(lang, "City is required for shipping fees", "المدينة مطلوبة لحساب الشحن"), t(lang, "Delivery", "التوصيل"), 1);
    if (values.address.trim().length < 8)
      add("address", t(lang, "Address", "العنوان"), t(lang, "Write the full address (street, building, flat)", "اكتب العنوان كامل (شارع، عمارة، شقة)"), t(lang, "Delivery", "التوصيل"), 1);
    if (values.amount == null || values.amount <= 0)
      add("amount", t(lang, "Order total", "إجمالي الطلب"), t(lang, "Total must be more than zero", "الإجمالي لازم يكون أكبر من صفر"), t(lang, "Payment", "الدفع"), 2);
    if (values.deposit != null && values.amount != null && values.deposit > values.amount)
      add("deposit", t(lang, "Deposit", "العربون"), t(lang, "Deposit can't exceed the total", "العربون مينفعش يزيد عن الإجمالي"), t(lang, "Payment", "الدفع"), 2);
    return errs;
  };

  const submit = async () => {
    const errs = validate();
    setErrors(errs);
    setSubmitCount((n) => n + 1);
    if (errs.length) {
      if (variant === "steps") {
        const firstSection = errs[0].section;
        setStep(firstSection === t(lang, "Customer", "بيانات العميل") ? 0
          : firstSection === t(lang, "Delivery", "التوصيل") ? 1 : 2);
      }
      return;
    }
    setSaving(true);
    setSubmitError(null);
    try {
      await (onSubmit ? onSubmit(values) : new Promise((r) => setTimeout(r, 1100)));
      setSaved(true);
      requestAnimationFrame(() => savedHeadingRef.current?.focus());
      push({ title: t(lang, "Order ORD-1043 created", "اتعمل طلب ORD-1043"),
        hint: values.notifyWhatsApp
          ? t(lang, "Confirmation sent on WhatsApp.", "اتأكيد اتبعت على واتساب.")
          : undefined });
    } catch {
      setSubmitError(t(lang,
        "Saving failed — your entries are still here. Check the connection and try again.",
        "الحفظ فشل — بياناتك لسه موجودة. اتأكد من الاتصال وحاول تاني."));
    } finally { setSaving(false); }
  };

  const nextStep = () => {
    const errs = validate(step);
    setErrors(errs);
    if (!errs.length) setStep((s) => Math.min(2, s + 1));
  };

  const remaining = (values.amount ?? 0) - (values.deposit ?? 0);
  const stepsMeta = [
    { icon: <UserRound size={17} aria-hidden />, en: "Customer", ar: "العميل" },
    { icon: <Truck size={17} aria-hidden />, en: "Delivery", ar: "التوصيل" },
    { icon: <Wallet size={17} aria-hidden />, en: "Payment", ar: "الدفع" },
  ];

  const customerFields = (
    <>
      <div className="min-w-0">
        <AsyncSelect id="gui-form-customerId" lang={lang} label={t(lang, "Customer", "العميل")} required
          value={values.customerId}
          onChange={(v) => set("customerId", typeof v === "string" ? v : null)}
          error={errors.find((e) => e.fieldId === "gui-form-customerId")?.message}
          hint={t(lang, "Search by name or phone — or type a new name to create.",
            "دوّر بالاسم أو الموبايل — أو اكتب اسم جديد عشان تعمله.")} />
      </div>
      <PhoneField id="gui-form-phone" lang={lang} label={t(lang, "Mobile (WhatsApp)", "رقم الموبايل (واتساب)")} required
        value={values.phone} defaultValue=""
        onChange={(local) => set("phone", local)}
        error={errors.find((e) => e.fieldId === "gui-form-phone")?.message} />
    </>
  );
  const deliveryFields = (
    <>
      <Field label={t(lang, "City", "المدينة")} required htmlFor="gui-form-city"
        error={errors.find((e) => e.fieldId === "gui-form-city")?.message}>
        <Select id="gui-form-city" autoComplete="address-level2" value={values.city} onChange={(e) => set("city", e.target.value)}
          aria-invalid={errors.some((e) => e.fieldId === "gui-form-city")}>
          <option value="">{t(lang, "Choose a city…", "اختر المدينة…")}</option>
          {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
      </Field>
      <Field label={t(lang, "Full address", "العنوان بالتفصيل")} required htmlFor="gui-form-address"
        error={errors.find((e) => e.fieldId === "gui-form-address")?.message}>
        <Input id="gui-form-address" autoComplete="street-address" value={values.address}
          onChange={(e) => set("address", e.target.value)}
          placeholder={t(lang, "Street, building, flat, landmark…", "شارع، عمارة، شقة، علامة مميزة…")}
          aria-invalid={errors.some((e) => e.fieldId === "gui-form-address")} />
      </Field>
    </>
  );
  const paymentFields = (
    <>
      <div className="min-w-0">
        <MoneyField id="gui-form-amount" lang={lang} label={t(lang, "Order total", "إجمالي الطلب")} required
          value={values.amount} defaultValue={null}
          onChange={(v) => set("amount", v)}
          error={errors.find((e) => e.fieldId === "gui-form-amount")?.message} />
      </div>
      <Field label={t(lang, "Payment method", "طريقة الدفع")} htmlFor="gui-form-payment">
        <Select id="gui-form-payment" value={values.payment}
          onChange={(e) => set("payment", e.target.value as OrderFormValues["payment"])}>
          <option value="cash">{t(lang, "Cash on delivery", "كاش عند الاستلام")}</option>
          <option value="card">{t(lang, "Card", "بطاقة")}</option>
          <option value="transfer">{t(lang, "Bank transfer", "تحويل بنكي")}</option>
          <option value="wallet">{t(lang, "Mobile wallet", "محفظة موبايل")}</option>
        </Select>
      </Field>
      <div className="min-w-0">
        <MoneyField id="gui-form-deposit" lang={lang} label={t(lang, "Deposit paid now (optional)", "عربون مدفوع دلوقتي (اختياري)")}
          value={values.deposit} defaultValue={null} quickAmounts={[]}
          onChange={(v) => set("deposit", v)}
          error={errors.find((e) => e.fieldId === "gui-form-deposit")?.message}
          hint={values.amount != null && values.deposit != null && remaining >= 0
            ? t(lang,
                `${fmtMoney(remaining + (values.giftWrap ? 50 : 0), lang)} left on delivery`,
                `باقي ${fmtMoney(remaining + (values.giftWrap ? 50 : 0), lang)} عند الاستلام`)
            : undefined} />
      </div>
    </>
  );
  const extras = (
    <>
      <Field label={t(lang, "Order notes", "ملحوظات الطلب")} htmlFor="gui-form-notes"
        hint={t(lang, "Shown to the courier and warehouse.", "بتظهر للمندوب والمخزن.")}>
        <Textarea id="gui-form-notes" rows={2} value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          placeholder={t(lang, "e.g. Call before arriving, gift wrap…", "مثال: اتصل قبل الوصول، تغليف هدية…")} />
      </Field>
      <div className="gui-inset grid gap-x-5 gap-y-1 p-4 sm:grid-cols-2">
        <Switch checked={values.notifyWhatsApp} onChange={(v) => set("notifyWhatsApp", v)}
          label={t(lang, "Send WhatsApp confirmation", "ابعت تأكيد واتساب للعميل")} />
        <Switch checked={values.giftWrap} onChange={(v) => set("giftWrap", v)}
          label={t(lang, "Gift wrap (+50 EGP)", "تغليف هدية (\u2066+50 ج.م\u2069)")} />
      </div>
    </>
  );

  const section = (heading: string, fields: ReactNode, cols: boolean) => (
    <fieldset className="grid min-w-0 gap-3 border-t pt-5 first:border-t-0 first:pt-0"
      style={{ borderColor: "var(--gui-line)", margin: 0, paddingInline: 0, paddingBottom: 0 }}>
      <legend className="gui-eyebrow float-start mb-2 w-full">{heading}</legend>
      <div className={cn("grid min-w-0 gap-4", cols && "sm:grid-cols-2")}>{fields}</div>
    </fieldset>
  );

  const due = Math.max(0, remaining) + (values.giftWrap ? 50 : 0);
  const summaryRow = (label: string, value: string | null, sign = "") => (
    <p key={label} className="flex items-baseline gap-2">
      <span className="gui-muted">{label}</span>
      <span aria-hidden className="mx-1 flex-1 border-b border-dotted" style={{ borderColor: "var(--gui-line-strong)" }} />
      {value === null
        ? <span className="gui-muted" aria-label={t(lang, "Not entered yet", "لسه ما اتدخلش")}>—</span>
        : <strong className="gui-num text-end">{sign}{value}</strong>}
    </p>
  );
  const summaryAside = (
    <aside aria-label={t(lang, "Order summary", "ملخص الطلب")}
      className="gui-inset grid content-start gap-3 self-start p-5 text-sm lg:sticky lg:top-4">
      <h3 className="text-base font-extrabold">{t(lang, "Order summary", "ملخص الطلب")}</h3>
      {summaryRow(t(lang, "Order total", "إجمالي الطلب"),
        values.amount != null ? fmtMoney(values.amount, lang) : null)}
      {summaryRow(t(lang, "Gift wrap", "تغليف هدية"),
        values.giftWrap ? fmtMoney(50, lang) : null, "+ ")}
      {summaryRow(t(lang, "Deposit paid", "عربون مدفوع"),
        values.deposit != null && values.deposit > 0 ? fmtMoney(values.deposit, lang) : null, "− ")}
      <hr className="gui-divider" />
      <p className="grid grid-cols-[1fr_auto] items-baseline gap-3" aria-live="polite">
        <span className="font-extrabold">{t(lang, "Due on delivery", "المطلوب عند الاستلام")}</span>
        {values.amount != null
          ? <span className="gui-num text-end text-xl font-black" style={{ color: "var(--gui-brand-strong)" }}>
              {fmtMoney(due, lang)}
            </span>
          : <span className="gui-muted" aria-label={t(lang, "Enter the total first", "ادخل الإجمالي الأول")}>—</span>}
      </p>
      <p className="text-[13px] leading-relaxed gui-muted">
        {values.amount == null
          ? t(lang, "Enter the order total and the amount due will appear here.",
              "ادخل إجمالي الطلب وهيظهر هنا المطلوب عند الاستلام.")
          : t(lang, "Shipping is calculated from the city after saving.",
              "الشحن بيتحسب حسب المدينة بعد الحفظ.")}
      </p>
    </aside>
  );

  if (saved) {
    return (
      <GuiRoot lang={lang} dir={dir} className={className}>
        <Card className="grid place-items-center gap-2.5 px-6 py-12 text-center">
          <span className="gui-pop grid size-16 place-items-center rounded-full"
            style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }}>
            <PartyPopper size={29} aria-hidden />
          </span>
          <h3 ref={savedHeadingRef} tabIndex={-1} role="status" className="text-lg font-extrabold outline-none">
            {t(lang, "Order ORD-1043 is in", "طلب ORD-1043 اتسجل")}
          </h3>
          <p className="max-w-sm text-sm gui-muted">
            {t(lang,
              `${fmtMoney(values.amount ?? 0, lang)} · ${values.city} · ${fmtMoney(due, lang)} due on delivery.`,
              `${fmtMoney(values.amount ?? 0, lang)} · ${values.city} · باقي ${fmtMoney(due, lang)} عند الاستلام.`)}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Button variant="ghost" onClick={() => { setSaved(false); setValues(EMPTY_ORDER_FORM); setStep(0); }}>
              <RotateCcw size={15} aria-hidden />{t(lang, "New order", "طلب جديد")}
            </Button>
            <Button onClick={() => setSaved(false)}>{t(lang, "View order", "شوف الطلب")}</Button>
          </div>
        </Card>
        <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
      </GuiRoot>
    );
  }

  const actions = (
    <div className="flex flex-wrap items-center gap-2 border-t pt-4" style={{ borderColor: "var(--gui-line)" }}>
      {variant === "steps" && step > 0 && (
        <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
          <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
          {t(lang, "Back", "رجوع")}
        </Button>
      )}
      <span className="ms-auto flex flex-wrap items-center gap-2">
        {errors.length > 0 && (
          <span className="text-sm font-bold" style={{ color: "var(--gui-danger)" }} aria-live="polite">
            {t(lang, `${errors.length} to fix`, `باقي ${errors.length} يتصلحوا`)}
          </span>
        )}
        <Button variant="quiet" onClick={onCancel}>{t(lang, "Cancel", "إلغاء")}</Button>
        {variant === "steps" && step < 2 ? (
          <Button variant="accent" onClick={nextStep}>
            {t(lang, "Continue", "كمّل")}
            <ArrowRight size={16} aria-hidden className="rtl:rotate-180" />
          </Button>
        ) : (
          <Button loading={saving} onClick={submit}>
            <Save size={16} aria-hidden />
            {saving ? t(lang, "Saving…", "بيتحفظ…") : t(lang, "Save order", "احفظ الطلب")}
          </Button>
        )}
      </span>
    </div>
  );

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="p-5 sm:p-6">
        <header className="mb-6 flex flex-wrap items-center gap-3">
          <div className="me-auto">
            <h3 className="text-lg font-extrabold">{title ?? t(lang, "New order", "طلب جديد")}</h3>
            <p className="text-[13px] gui-muted">
              {t(lang, "Fields marked * are required.", "الحقول اللي عليها * مطلوبة.")}
            </p>
          </div>
          {variant === "steps" && (
            <span className="gui-tag"><span className="gui-num">
              {t(lang, `Step ${step + 1} of 3`, `خطوة ${step + 1} من 3`)}</span>
            </span>
          )}
        </header>

        {variant === "steps" && (
          <div className="mb-6 grid gap-3">
            <ol className="flex items-center gap-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {stepsMeta.map((s, i) => (
                <li key={s.en} className="flex flex-1 items-center gap-2">
                  <button type="button" disabled={i > step}
                    onClick={() => i < step && setStep(i)}
                    aria-current={i === step ? "step" : undefined}
                    aria-label={t(lang,
                      `Step ${i + 1} of 3: ${s.en}${i < step ? " (done)" : i === step ? " (current)" : ""}`,
                      `خطوة ${i + 1} من 3: ${s.ar}${i < step ? " (خلصت)" : i === step ? " (الحالية)" : ""}`)}
                    className="flex min-h-11 items-center gap-2 text-sm font-extrabold disabled:opacity-50"
                    style={{ color: i <= step ? "var(--gui-brand-strong)" : "var(--gui-faint)" }}>
                    <span className="grid size-9 place-items-center rounded-full transition-all"
                      style={i < step
                        ? { background: "var(--gui-success)", color: "#fff" }
                        : i === step
                          ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)", boxShadow: "0 6px 14px -6px var(--gui-brand)" }
                          : { background: "var(--gui-surface-2)", border: "1.5px solid var(--gui-line)" }}>
                      {i < step ? <Check size={16} aria-hidden /> : s.icon}
                    </span>
                    <span className="hidden sm:inline">{t(lang, s.en, s.ar)}</span>
                  </button>
                  {i < 2 && <span className="h-0.5 flex-1 rounded-full"
                    style={{ background: i < step ? "var(--gui-success)" : "var(--gui-line)" }} aria-hidden />}
                </li>
              ))}
            </ol>
          </div>
        )}

        {submitError && (
          <p role="alert" className="mb-5 rounded-[.85rem] px-4 py-3 text-sm font-bold"
            style={{ background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
            {submitError}
          </p>
        )}
        {errors.length > 0 && submitCount > 0 && (
          <div className="mb-5">
            <ErrorSummary key={submitCount} lang={lang} errors={errors} autoFocus />
          </div>
        )}

        <form noValidate onSubmit={(e) => {
            e.preventDefault();
            // Enter inside a field must advance the wizard, not submit early.
            if (variant === "steps" && step < 2) nextStep();
            else void submit();
          }}
          className="grid gap-6">
          {variant === "steps" ? (
            <div key={step} className="gui-rise grid min-w-0 gap-4 sm:grid-cols-2">
              {step === 0 && customerFields}
              {step === 1 && <>{deliveryFields}<div className="sm:col-span-2">{extras}</div></>}
              {step === 2 && <>{paymentFields}{summaryAside}</>}
            </div>
          ) : variant === "two-column" ? (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18.5rem]">
              <div className="grid min-w-0 content-start gap-6">
                {section(t(lang, "Customer", "بيانات العميل"), customerFields, true)}
                {section(t(lang, "Delivery", "التوصيل"), deliveryFields, true)}
                {section(t(lang, "Payment", "الدفع"), paymentFields, true)}
                {extras}
              </div>
              {summaryAside}
            </div>
          ) : (
            <div className="mx-auto grid w-full max-w-xl gap-6">
              {section(t(lang, "Customer", "بيانات العميل"), customerFields, false)}
              {section(t(lang, "Delivery", "التوصيل"), deliveryFields, false)}
              {section(t(lang, "Payment", "الدفع"), paymentFields, false)}
              {extras}
            </div>
          )}
          {actions}
        </form>
      </Card>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}
