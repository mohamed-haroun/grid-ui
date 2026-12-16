/**
 * @gridui
 * name: app-suite
 * title: App suite — auth, forms, dashboard, reports & settings
 * titleAr: مجموعة التطبيق — دخول ونماذج وداشبورد وتقارير وإعدادات
 * description: Nine independent free blocks, each testable on its own with zero props: RegisterForm, LoginForm, MultiStepForm, UploadForm, PaymentForm, SettingsForm, DashboardOverview, ReportsOverview and SettingsOverview. Real local interaction (validation, password strength, wizard steps, drag-and-drop upload with progress, card formatting + Luhn, dirty tracking, period/search/filter, sortable report table with real CSV export, settings sections with danger zone), callbacks for every action, loading/empty/error/success via the state prop plus internal submit states, mobile layouts, full keyboard support, Arabic RTL and English LTR via lang/locale/dir. تسع كتل مجانية مستقلة، كل واحدة تتختبر لوحدها من غير props: تسجيل، دخول، نموذج متعدد الخطوات، رفع ملفات، دفع، إعدادات نموذج، داشبورد، تقارير وإعدادات. تفاعل محلي حقيقي وcallbacks لكل إجراء، وحالات تحميل/فراغ/خطأ/نجاح، وموبايل وكيبورد، وعربي RTL وإنجليزي LTR.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: forms, auth, data, settings
 * variants: register, login, multi-step, upload, payment, settings-form, dashboard, reports, settings
 */
import {
  useEffect, useId, useMemo, useRef, useState,
  type DragEvent, type FormEvent, type KeyboardEvent, type ReactNode,
} from "react";
import {
  AlertTriangle, ArrowLeft, ArrowRight, BarChart3, Bell, Building2, CalendarDays,
  Check, CircleCheck, CreditCard, Download, Eye, EyeOff, File, FileImage, FileText,
  Gauge, KeyRound, Lock, LogIn, Pause, Phone, Play, RefreshCw,
  RotateCcw, Save, Search, Settings2, ShieldCheck, ShoppingBag, Sparkles, Trash2,
  TrendingDown, TrendingUp, UploadCloud, UserPlus, UserRound, Users, Wallet, X,
  type LucideIcon,
} from "lucide-react";
import {
  AsyncBoundary, Avatar, Button, Card, Checkbox, EmptyState, Field, GuiRoot,
  IconButton, Input, ProgressBar, SegmentedControl, Select, Switch, Textarea,
  ToastStack, cn, download, fmtMoney, fmtNum, t, toCsv, useToasts,
  type AsyncState, type GuiCommonProps, type Lang,
} from "./primitives";

/* ================================================================== shared */

export type AppSuiteState = AsyncState | "success";
export interface AppSuiteCommonProps extends GuiCommonProps {
  /** loading / empty / error / success / ready — drive it from your fetch state. */
  state?: AppSuiteState;
  title?: string;
  subtitle?: string;
  onRetry?: () => void;
}

const usePrefix = () => useId().replace(/[^a-zA-Z0-9_-]/g, "");
const delay = (ms = 650) => new Promise<void>((r) => setTimeout(r, ms));
/** Eastern Arabic digits → Western, so ٠١٠… validates like 010… */
const westernDigits = (v: string) =>
  v.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const normalizePhone = (v: string) => westernDigits(v).replace(/[\s\-()]/g, "").replace(/^\+20/, "0").replace(/^0020/, "0");
const isEgyptianPhone = (v: string) => /^01[0125]\d{8}$/.test(normalizePhone(v));
const focusField = (prefix: string, key: string) =>
  requestAnimationFrame(() => document.getElementById(`${prefix}-${key}`)?.focus());

type Errors = Record<string, string>;

/** loading/empty/error gate; "success" and "ready" render children. */
function StateGate({ state, lang, onRetry, children, emptyTitle, emptyHint }: {
  state?: AppSuiteState; lang: Lang; onRetry?: () => void; children: ReactNode;
  emptyTitle?: string; emptyHint?: string;
}) {
  if (state === "loading" || state === "error" || state === "empty") {
    return (
      <AsyncBoundary state={state} lang={lang} onRetry={onRetry}
        emptyTitle={emptyTitle} emptyHint={emptyHint}
        emptyAction={onRetry && (
          <Button variant="ghost" size="sm" onClick={onRetry}>
            <RotateCcw size={15} aria-hidden />{t(lang, "Reload", "حمّل تاني")}
          </Button>
        )}>{null}</AsyncBoundary>
    );
  }
  return <>{children}</>;
}

function SuccessBanner({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <p role="status" className="mb-4 flex items-start gap-2 rounded-[.85rem] px-4 py-3 text-sm font-bold"
      style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }}>
      <CircleCheck size={18} aria-hidden className="mt-0.5 flex-none" />
      <span>{children ?? t(lang, "Done successfully.", "تم بنجاح.")}</span>
    </p>
  );
}

function ErrorBanner({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="flex items-start gap-2 rounded-[.85rem] px-4 py-3 text-sm font-bold"
      style={{ background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
      <AlertTriangle size={18} aria-hidden className="mt-0.5 flex-none" /><span>{children}</span>
    </p>
  );
}

/** Clickable error summary: each item focuses its field. */
function ErrorSummary({ lang, prefix, errors, labels }: {
  lang: Lang; prefix: string; errors: Errors; labels: Record<string, string>;
}) {
  const entries = Object.entries(errors);
  if (!entries.length) return null;
  return (
    <div role="alert" className="rounded-[.85rem] px-4 py-3"
      style={{ background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
      <p className="text-sm font-extrabold">
        {t(lang, `Fix ${entries.length} field${entries.length === 1 ? "" : "s"}:`,
          `صلّح ${fmtNum(entries.length, lang)} ${entries.length === 1 ? "حقل" : "حقول"}:`)}
      </p>
      <ul className="mt-1 grid gap-0.5" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {entries.map(([key, message]) => (
          <li key={key}>
            <button type="button" onClick={() => focusField(prefix, key)}
              className="min-h-9 text-start text-sm font-semibold underline-offset-2 hover:underline">
              {labels[key] ? `${labels[key]}: ` : ""}{message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SuccessPanel({ lang, title, hint, children }: {
  lang: Lang; title: string; hint?: string; children?: ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="grid place-items-center gap-2.5 px-4 py-10 text-center">
      <span className="gui-pop grid size-16 place-items-center rounded-full"
        style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }}>
        <CircleCheck size={30} aria-hidden />
      </span>
      <h3 ref={ref} tabIndex={-1} role="status" className="text-lg font-extrabold outline-none">{title}</h3>
      {hint && <p className="max-w-sm text-sm leading-relaxed gui-muted">{hint}</p>}
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
      <span className="sr-only">{t(lang, "Success", "نجاح")}</span>
    </div>
  );
}

function BlockHeader({ icon: Icon, title, subtitle, action }: {
  icon: LucideIcon; title: string; subtitle?: string; action?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-start gap-3">
      <span className="grid size-11 flex-none place-items-center rounded-[.85rem]"
        style={{ background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }}>
        <Icon size={21} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg font-extrabold leading-snug">{title}</h3>
        {subtitle && <p className="text-[13px] leading-relaxed gui-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

/** Password input with show/hide; optional strength meter. */
function PasswordField({ lang, id, label, value, onChange, error, required, autoComplete, strength, hint }: {
  lang: Lang; id: string; label: string; value: string; onChange: (v: string) => void;
  error?: string; required?: boolean; autoComplete?: string; strength?: boolean; hint?: string;
}) {
  const [shown, setShown] = useState(false);
  const score = useMemo(() => {
    let s = 0;
    if (value.length >= 8) s++;
    if (value.length >= 12) s++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) s++;
    if (/\d/.test(value)) s++;
    if (/[^\w\s]/.test(value)) s++;
    return Math.min(s, 4);
  }, [value]);
  const strengthLabel = [
    t(lang, "Very weak", "ضعيفة جدًا"), t(lang, "Weak", "ضعيفة"),
    t(lang, "Okay", "مقبولة"), t(lang, "Strong", "قوية"), t(lang, "Excellent", "ممتازة"),
  ][score];
  return (
    <Field label={label} required={required} htmlFor={id} error={error}
      hint={!error && strength && value
        ? t(lang, `Password strength: ${strengthLabel}`, `قوة كلمة السر: ${strengthLabel}`)
        : hint}>
      <div className="relative">
        <Input id={id} type={shown ? "text" : "password"} value={value} autoComplete={autoComplete}
          aria-invalid={!!error} className="pe-12"
          onChange={(e) => onChange(e.target.value)} />
        <span className="absolute inset-y-0 end-1 grid place-items-center">
          <IconButton label={shown ? t(lang, "Hide password", "اخفي كلمة السر") : t(lang, "Show password", "اظهر كلمة السر")}
            aria-pressed={shown} onClick={() => setShown((s) => !s)}>
            {shown ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
          </IconButton>
        </span>
      </div>
      {strength && value && (
        <div className="mt-1.5" aria-hidden>
          <ProgressBar value={(score / 4) * 100} label={strengthLabel}
            tone={score <= 1 ? "var(--gui-danger)" : score === 2 ? "var(--gui-warning)" : "var(--gui-success)"} />
        </div>
      )}
    </Field>
  );
}

/** Shared submit lifecycle: idle → submitting → success | error (entries kept). */
function useSubmit(lang: Lang) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const run = async (fn?: () => void | Promise<void>) => {
    setStatus("submitting"); setSubmitError(null);
    try {
      await (fn ? fn() : delay());
      setStatus("success");
      return true;
    } catch {
      setStatus("idle");
      setSubmitError(t(lang,
        "Something failed — your entries are still here. Check the connection and try again.",
        "حصلت مشكلة — بياناتك لسه موجودة. اتأكد من الاتصال وحاول تاني."));
      return false;
    }
  };
  return { status, setStatus, submitError, setSubmitError, run, submitting: status === "submitting" };
}

/* ============================================================ RegisterForm */

export interface RegisterValues {
  name: string; email: string; phone: string; password: string;
  accountType: "personal" | "business"; newsletter: boolean;
}
export interface RegisterFormProps extends AppSuiteCommonProps {
  initialValues?: Partial<RegisterValues>;
  onSubmit?: (values: RegisterValues) => void | Promise<void>;
  onLogin?: () => void;
  onCancel?: () => void;
}

export function RegisterForm({
  state, title, subtitle, onRetry, initialValues, onSubmit, onLogin, onCancel,
  locale, lang = locale ?? "ar", dir, className,
}: RegisterFormProps) {
  const prefix = usePrefix();
  const [values, setValues] = useState({
    name: "", email: "", phone: "", password: "", confirm: "",
    accountType: "personal" as RegisterValues["accountType"], newsletter: true, terms: false,
    ...initialValues,
  });
  const [errors, setErrors] = useState<Errors>({});
  const { status, setStatus, submitError, run, submitting } = useSubmit(lang);
  const set = <K extends keyof typeof values>(key: K, v: (typeof values)[K]) => {
    setValues((p) => ({ ...p, [key]: v }));
    setErrors((p) => { const n = { ...p }; delete n[key as string]; return n; });
  };
  const labels = {
    name: t(lang, "Full name", "الاسم بالكامل"), email: t(lang, "Email", "البريد الإلكتروني"),
    phone: t(lang, "Mobile", "رقم الموبايل"), password: t(lang, "Password", "كلمة السر"),
    confirm: t(lang, "Confirm password", "تأكيد كلمة السر"), terms: t(lang, "Terms", "الشروط"),
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (values.name.trim().length < 3) errs.name = t(lang, "Write your full name", "اكتب اسمك بالكامل");
    if (!isEmail(values.email)) errs.email = t(lang, "Enter a valid email", "ادخل بريد إلكتروني صحيح");
    if (values.phone && !isEgyptianPhone(values.phone))
      errs.phone = t(lang, "Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)");
    if (values.password.length < 8) errs.password = t(lang, "At least 8 characters", "8 حروف على الأقل");
    if (values.confirm !== values.password) errs.confirm = t(lang, "Passwords don't match", "كلمتين السر مش زي بعض");
    if (!values.terms) errs.terms = t(lang, "Accept the terms to continue", "وافق على الشروط عشان تكمل");
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { focusField(prefix, first); return; }
    await run(() => onSubmit?.({
      name: values.name.trim(), email: values.email.trim(), phone: normalizePhone(values.phone),
      password: values.password, accountType: values.accountType, newsletter: values.newsletter,
    }));
  };
  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="mx-auto w-full max-w-xl p-5 sm:p-6">
        <BlockHeader icon={UserPlus}
          title={title ?? t(lang, "Create your account", "اعمل حسابك")}
          subtitle={subtitle ?? t(lang, "Fields marked * are required.", "الحقول اللي عليها * مطلوبة.")} />
        <StateGate state={state} lang={lang} onRetry={onRetry}
          emptyTitle={t(lang, "Registration is closed right now", "التسجيل مقفول دلوقتي")}
          emptyHint={t(lang, "Try again later or contact support.", "حاول بعدين أو كلم الدعم.")}>
          {status === "success" || state === "success" ? (
            <SuccessPanel lang={lang}
              title={t(lang, "Account created 🎉", "الحساب اتعمل 🎉")}
              hint={t(lang, `We sent a confirmation link to ${values.email || "your email"}.`,
                `بعتنا رابط تأكيد على ${values.email || "بريدك"}.`)}>
              {onLogin && <Button onClick={onLogin}>{t(lang, "Go to login", "روح لتسجيل الدخول")}</Button>}
              <Button variant="ghost" onClick={() => setStatus("idle")}>
                <RotateCcw size={15} aria-hidden />{t(lang, "Register another", "سجّل حساب تاني")}
              </Button>
            </SuccessPanel>
          ) : (
            <form noValidate onSubmit={submit} className="grid gap-4">
              {submitError && <ErrorBanner>{submitError}</ErrorBanner>}
              <ErrorSummary lang={lang} prefix={prefix} errors={errors} labels={labels} />
              <SegmentedControl value={values.accountType} label={t(lang, "Account type", "نوع الحساب")}
                onChange={(v) => set("accountType", v)}
                options={[
                  { value: "personal", label: t(lang, "Personal", "شخصي"), icon: <UserRound size={15} aria-hidden /> },
                  { value: "business", label: t(lang, "Business", "تجاري"), icon: <Building2 size={15} aria-hidden /> },
                ]} />
              <Field label={labels.name} required htmlFor={`${prefix}-name`} error={errors.name}>
                <Input id={`${prefix}-name`} autoComplete="name" value={values.name}
                  aria-invalid={!!errors.name} onChange={(e) => set("name", e.target.value)}
                  placeholder={t(lang, "e.g. Ahmed Samy", "مثال: أحمد سامي")} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={labels.email} required htmlFor={`${prefix}-email`} error={errors.email}>
                  <Input id={`${prefix}-email`} type="email" autoComplete="email" dir="ltr" value={values.email}
                    aria-invalid={!!errors.email} onChange={(e) => set("email", e.target.value)}
                    placeholder="name@example.com" />
                </Field>
                <Field label={labels.phone} htmlFor={`${prefix}-phone`} error={errors.phone}
                  hint={t(lang, "Optional — for WhatsApp updates.", "اختياري — لتحديثات واتساب.")}>
                  <Input id={`${prefix}-phone`} type="tel" autoComplete="tel" dir="ltr" inputMode="tel"
                    value={values.phone} aria-invalid={!!errors.phone}
                    onChange={(e) => set("phone", e.target.value)} placeholder="01xxxxxxxxx" />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <PasswordField lang={lang} id={`${prefix}-password`} label={labels.password} required strength
                  autoComplete="new-password" value={values.password} error={errors.password}
                  onChange={(v) => set("password", v)} />
                <PasswordField lang={lang} id={`${prefix}-confirm`} label={labels.confirm} required
                  autoComplete="new-password" value={values.confirm} error={errors.confirm}
                  onChange={(v) => set("confirm", v)} />
              </div>
              <div className="gui-inset grid gap-1 px-4 py-2">
                <Switch checked={values.newsletter} onChange={(v) => set("newsletter", v)}
                  label={t(lang, "Email me offers and tips", "ابعتلي العروض والنصايح بالإيميل")} />
              </div>
              <div>
                <Checkbox id={`${prefix}-terms`} checked={values.terms}
                  aria-invalid={!!errors.terms}
                  onChange={(e) => set("terms", e.target.checked)}
                  label={t(lang, "I agree to the terms and privacy policy", "موافق على الشروط وسياسة الخصوصية")} />
                {errors.terms && (
                  <p role="alert" className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold"
                    style={{ color: "var(--gui-danger)" }}>
                    <AlertTriangle size={14} aria-hidden />{errors.terms}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="submit" loading={submitting} className="flex-1 sm:flex-none">
                  <UserPlus size={16} aria-hidden />
                  {submitting ? t(lang, "Creating…", "بيتعمل…") : t(lang, "Create account", "اعمل الحساب")}
                </Button>
                {onCancel && <Button variant="quiet" onClick={onCancel}>{t(lang, "Cancel", "إلغاء")}</Button>}
                {onLogin && (
                  <span className="ms-auto text-sm gui-muted">
                    {t(lang, "Already have an account?", "عندك حساب؟")}{" "}
                    <button type="button" onClick={onLogin}
                      className="min-h-11 font-extrabold underline-offset-2 hover:underline"
                      style={{ color: "var(--gui-brand-strong)" }}>
                      {t(lang, "Log in", "سجّل دخول")}
                    </button>
                  </span>
                )}
              </div>
            </form>
          )}
        </StateGate>
      </Card>
    </GuiRoot>
  );
}

/* =============================================================== LoginForm */

export interface LoginValues { identifier: string; password: string; remember: boolean }
export interface LoginFormProps extends AppSuiteCommonProps {
  initialValues?: Partial<LoginValues>;
  onSubmit?: (values: LoginValues) => void | Promise<void>;
  onRegister?: () => void;
  onForgotPassword?: (identifier: string) => void;
  onSocial?: (provider: "google" | "facebook" | "apple") => void;
}

export function LoginForm({
  state, title, subtitle, onRetry, initialValues, onSubmit, onRegister, onForgotPassword, onSocial,
  locale, lang = locale ?? "ar", dir, className,
}: LoginFormProps) {
  const prefix = usePrefix();
  const [values, setValues] = useState<LoginValues>({
    identifier: "", password: "", remember: true, ...initialValues,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [caps, setCaps] = useState(false);
  const { status, setStatus, submitError, run, submitting } = useSubmit(lang);
  const set = <K extends keyof LoginValues>(key: K, v: LoginValues[K]) => {
    setValues((p) => ({ ...p, [key]: v }));
    setErrors((p) => { const n = { ...p }; delete n[key as string]; return n; });
  };
  const labels = {
    identifier: t(lang, "Email or mobile", "البريد أو الموبايل"),
    password: t(lang, "Password", "كلمة السر"),
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    const id = values.identifier.trim();
    if (!isEmail(id) && !isEgyptianPhone(id))
      errs.identifier = t(lang, "Enter a valid email or Egyptian mobile", "ادخل بريد صحيح أو رقم موبايل مصري");
    if (!values.password) errs.password = t(lang, "Enter your password", "ادخل كلمة السر");
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { focusField(prefix, first); return; }
    await run(() => onSubmit?.({ ...values, identifier: isEmail(id) ? id : normalizePhone(id) }));
  };
  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="mx-auto w-full max-w-md p-5 sm:p-6">
        <BlockHeader icon={LogIn}
          title={title ?? t(lang, "Welcome back", "أهلًا بيك تاني")}
          subtitle={subtitle ?? t(lang, "Log in to continue to your dashboard.", "سجّل دخول عشان تكمل للداشبورد.")} />
        <StateGate state={state} lang={lang} onRetry={onRetry}
          emptyTitle={t(lang, "Login is unavailable", "تسجيل الدخول مش متاح")}
          emptyHint={t(lang, "Maintenance in progress — try again soon.", "في صيانة — حاول بعد شوية.")}>
          {status === "success" || state === "success" ? (
            <SuccessPanel lang={lang} title={t(lang, "You're in 👋", "دخلت خلاص 👋")}
              hint={t(lang, "Redirecting you to your dashboard…", "بنحوّلك للداشبورد…")}>
              <Button variant="ghost" onClick={() => setStatus("idle")}>
                <RotateCcw size={15} aria-hidden />{t(lang, "Log in again", "سجّل دخول تاني")}
              </Button>
            </SuccessPanel>
          ) : (
            <form noValidate onSubmit={submit} className="grid gap-4">
              {submitError && <ErrorBanner>{submitError}</ErrorBanner>}
              <ErrorSummary lang={lang} prefix={prefix} errors={errors} labels={labels} />
              <Field label={labels.identifier} required htmlFor={`${prefix}-identifier`} error={errors.identifier}>
                <Input id={`${prefix}-identifier`} autoComplete="username" dir="ltr" value={values.identifier}
                  aria-invalid={!!errors.identifier} onChange={(e) => set("identifier", e.target.value)}
                  placeholder={t(lang, "name@example.com or 01xxxxxxxxx", "name@example.com أو 01xxxxxxxxx")} />
              </Field>
              <div onKeyUp={(e) => setCaps(e.getModifierState?.("CapsLock") ?? false)}
                onKeyDown={(e) => setCaps(e.getModifierState?.("CapsLock") ?? false)}>
                <PasswordField lang={lang} id={`${prefix}-password`} label={labels.password} required
                  autoComplete="current-password" value={values.password} error={errors.password}
                  hint={caps ? t(lang, "⚠ Caps Lock is on", "⚠ زرار Caps Lock شغال") : undefined}
                  onChange={(v) => set("password", v)} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Checkbox checked={values.remember} onChange={(e) => set("remember", e.target.checked)}
                  label={t(lang, "Remember me", "افتكرني")} />
                {onForgotPassword && (
                  <button type="button" onClick={() => onForgotPassword(values.identifier.trim())}
                    className="ms-auto min-h-11 text-sm font-extrabold underline-offset-2 hover:underline"
                    style={{ color: "var(--gui-brand-strong)" }}>
                    {t(lang, "Forgot password?", "نسيت كلمة السر؟")}
                  </button>
                )}
              </div>
              <Button type="submit" loading={submitting} className="w-full">
                <LogIn size={16} aria-hidden />
                {submitting ? t(lang, "Logging in…", "بيسجّل دخول…") : t(lang, "Log in", "سجّل دخول")}
              </Button>
              {onSocial && (
                <>
                  <div className="flex items-center gap-3" aria-hidden>
                    <hr className="gui-divider flex-1" />
                    <span className="text-[13px] font-bold gui-muted">{t(lang, "or continue with", "أو كمّل بـ")}</span>
                    <hr className="gui-divider flex-1" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(["google", "facebook", "apple"] as const).map((p) => (
                      <Button key={p} variant="ghost" onClick={() => onSocial(p)}
                        aria-label={t(lang, `Continue with ${p}`, `كمّل بـ ${p}`)}>
                        <span className="capitalize">{p}</span>
                      </Button>
                    ))}
                  </div>
                </>
              )}
              {onRegister && (
                <p className="text-center text-sm gui-muted">
                  {t(lang, "New here?", "جديد هنا؟")}{" "}
                  <button type="button" onClick={onRegister}
                    className="min-h-11 font-extrabold underline-offset-2 hover:underline"
                    style={{ color: "var(--gui-brand-strong)" }}>
                    {t(lang, "Create an account", "اعمل حساب")}
                  </button>
                </p>
              )}
            </form>
          )}
        </StateGate>
      </Card>
    </GuiRoot>
  );
}

/* =========================================================== MultiStepForm */

export interface MultiStepValues {
  name: string; email: string; phone: string;
  storeName: string; category: string; city: string; teamSize: string;
  plan: "starter" | "growth" | "pro"; whatsappAlerts: boolean; emailReports: boolean; notes: string;
}
export interface MultiStepFormProps extends AppSuiteCommonProps {
  initialValues?: Partial<MultiStepValues>;
  initialStep?: number;
  onSubmit?: (values: MultiStepValues) => void | Promise<void>;
  onStepChange?: (step: number) => void;
  onCancel?: () => void;
}

const CATEGORIES = [
  { value: "fashion", en: "Fashion", ar: "ملابس" }, { value: "food", en: "Food & grocery", ar: "أكل وبقالة" },
  { value: "electronics", en: "Electronics", ar: "إلكترونيات" }, { value: "beauty", en: "Beauty", ar: "تجميل" },
  { value: "services", en: "Services", ar: "خدمات" }, { value: "other", en: "Other", ar: "غير كده" },
];
const CITIES = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط", "الزقازيق", "بنها", "الأقصر", "أسوان"];

export function MultiStepForm({
  state, title, subtitle, onRetry, initialValues, initialStep = 0, onSubmit, onStepChange, onCancel,
  locale, lang = locale ?? "ar", dir, className,
}: MultiStepFormProps) {
  const prefix = usePrefix();
  const [values, setValues] = useState<MultiStepValues>({
    name: "", email: "", phone: "", storeName: "", category: "", city: "", teamSize: "1-5",
    plan: "growth", whatsappAlerts: true, emailReports: false, notes: "", ...initialValues,
  });
  const [step, setStepState] = useState(Math.min(Math.max(initialStep, 0), 3));
  const [errors, setErrors] = useState<Errors>({});
  const { status, setStatus, submitError, run, submitting } = useSubmit(lang);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const set = <K extends keyof MultiStepValues>(key: K, v: MultiStepValues[K]) => {
    setValues((p) => ({ ...p, [key]: v }));
    setErrors((p) => { const n = { ...p }; delete n[key as string]; return n; });
  };
  const goTo = (s: number) => {
    setStepState(s); onStepChange?.(s);
    requestAnimationFrame(() => headingRef.current?.focus());
  };
  const stepsMeta = [
    { icon: UserRound, en: "About you", ar: "عنك" },
    { icon: Building2, en: "Your store", ar: "متجرك" },
    { icon: Sparkles, en: "Plan & alerts", ar: "الباقة والتنبيهات" },
    { icon: Check, en: "Review", ar: "مراجعة" },
  ];
  const labels: Record<string, string> = {
    name: t(lang, "Full name", "الاسم بالكامل"), email: t(lang, "Email", "البريد الإلكتروني"),
    phone: t(lang, "Mobile", "رقم الموبايل"), storeName: t(lang, "Store name", "اسم المتجر"),
    category: t(lang, "Category", "النشاط"), city: t(lang, "City", "المدينة"),
  };
  const validateStep = (s: number): Errors => {
    const errs: Errors = {};
    if (s === 0) {
      if (values.name.trim().length < 3) errs.name = t(lang, "Write your full name", "اكتب اسمك بالكامل");
      if (!isEmail(values.email)) errs.email = t(lang, "Enter a valid email", "ادخل بريد إلكتروني صحيح");
      if (!isEgyptianPhone(values.phone)) errs.phone = t(lang, "Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)");
    }
    if (s === 1) {
      if (values.storeName.trim().length < 2) errs.storeName = t(lang, "Store name is required", "اسم المتجر مطلوب");
      if (!values.category) errs.category = t(lang, "Pick a category", "اختر النشاط");
      if (!values.city) errs.city = t(lang, "Pick a city", "اختر المدينة");
    }
    return errs;
  };
  const next = () => {
    const errs = validateStep(step);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { focusField(prefix, first); return; }
    goTo(Math.min(3, step + 1));
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (step < 3) { next(); return; } // Enter advances, never submits early
    for (let s = 0; s < 2; s++) {
      const errs = validateStep(s);
      if (Object.keys(errs).length) { setErrors(errs); goTo(s); return; }
    }
    await run(() => onSubmit?.({ ...values, phone: normalizePhone(values.phone) }));
  };
  const plans = [
    { value: "starter" as const, en: "Starter", ar: "البداية", price: 299, hintEn: "Up to 100 orders/mo", hintAr: "لحد 100 طلب/شهر" },
    { value: "growth" as const, en: "Growth", ar: "النمو", price: 599, hintEn: "Up to 1,000 orders/mo", hintAr: "لحد 1,000 طلب/شهر" },
    { value: "pro" as const, en: "Pro", ar: "الاحترافية", price: 1199, hintEn: "Unlimited orders", hintAr: "طلبات بلا حدود" },
  ];
  const reviewRows: Array<[string, string, number]> = [
    [labels.name, values.name || "—", 0], [labels.email, values.email || "—", 0],
    [labels.phone, values.phone || "—", 0], [labels.storeName, values.storeName || "—", 1],
    [labels.category, CATEGORIES.find((c) => c.value === values.category)
      ? t(lang, CATEGORIES.find((c) => c.value === values.category)!.en, CATEGORIES.find((c) => c.value === values.category)!.ar) : "—", 1],
    [labels.city, values.city || "—", 1],
    [t(lang, "Plan", "الباقة"), t(lang, plans.find((p) => p.value === values.plan)!.en, plans.find((p) => p.value === values.plan)!.ar), 2],
  ];
  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="mx-auto w-full max-w-2xl p-5 sm:p-6">
        <BlockHeader icon={Sparkles}
          title={title ?? t(lang, "Set up your store", "جهّز متجرك")}
          subtitle={subtitle ?? t(lang, "Four short steps — you can go back any time.", "أربع خطوات قصيرة — وتقدر ترجع في أي وقت.")}
          action={<span className="gui-tag"><span className="gui-num">
            {t(lang, `Step ${step + 1} of 4`, `خطوة ${step + 1} من 4`)}</span></span>} />
        <StateGate state={state} lang={lang} onRetry={onRetry}
          emptyTitle={t(lang, "Nothing to set up", "مفيش حاجة تتجهز")}
          emptyHint={t(lang, "Your store is already configured.", "متجرك متجهز أصلًا.")}>
          {status === "success" || state === "success" ? (
            <SuccessPanel lang={lang} title={t(lang, "Your store is ready 🎉", "متجرك جاهز 🎉")}
              hint={t(lang, `${values.storeName || "Your store"} · ${values.city || ""} — check WhatsApp for the next steps.`,
                `${values.storeName || "متجرك"} · ${values.city || ""} — شوف واتساب للخطوات الجاية.`)}>
              <Button variant="ghost" onClick={() => { setStatus("idle"); goTo(0); }}>
                <RotateCcw size={15} aria-hidden />{t(lang, "Start over", "ابدأ من الأول")}
              </Button>
            </SuccessPanel>
          ) : (
            <>
              <ol className="mb-2 flex items-center gap-1.5 sm:gap-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {stepsMeta.map((s, i) => (
                  <li key={s.en} className="flex flex-1 items-center gap-1.5 sm:gap-2">
                    <button type="button" disabled={i > step} onClick={() => i < step && goTo(i)}
                      aria-current={i === step ? "step" : undefined}
                      aria-label={t(lang, `Step ${i + 1} of 4: ${s.en}${i < step ? " (done)" : i === step ? " (current)" : ""}`,
                        `خطوة ${i + 1} من 4: ${s.ar}${i < step ? " (خلصت)" : i === step ? " (الحالية)" : ""}`)}
                      className="flex min-h-11 items-center gap-2 text-sm font-extrabold disabled:opacity-50"
                      style={{ color: i <= step ? "var(--gui-brand-strong)" : "var(--gui-faint)" }}>
                      <span className="grid size-9 flex-none place-items-center rounded-full"
                        style={i < step
                          ? { background: "var(--gui-success)", color: "#fff" }
                          : i === step
                            ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)" }
                            : { background: "var(--gui-surface-2)", border: "1.5px solid var(--gui-line)" }}>
                        {i < step ? <Check size={16} aria-hidden /> : <s.icon size={16} aria-hidden />}
                      </span>
                      <span className="hidden md:inline">{t(lang, s.en, s.ar)}</span>
                    </button>
                    {i < 3 && <span aria-hidden className="h-0.5 flex-1 rounded-full"
                      style={{ background: i < step ? "var(--gui-success)" : "var(--gui-line)" }} />}
                  </li>
                ))}
              </ol>
              <div className="mb-5"><ProgressBar value={((step + 1) / 4) * 100}
                label={t(lang, `Progress: step ${step + 1} of 4`, `التقدم: خطوة ${step + 1} من 4`)} /></div>
              <form noValidate onSubmit={submit} className="grid gap-4">
                {submitError && <ErrorBanner>{submitError}</ErrorBanner>}
                <ErrorSummary lang={lang} prefix={prefix} errors={errors} labels={labels} />
                <h4 ref={headingRef} tabIndex={-1} className="text-base font-extrabold outline-none">
                  {t(lang, stepsMeta[step].en, stepsMeta[step].ar)}
                </h4>
                <div key={step} className="gui-rise grid gap-4">
                  {step === 0 && (
                    <>
                      <Field label={labels.name} required htmlFor={`${prefix}-name`} error={errors.name}>
                        <Input id={`${prefix}-name`} autoComplete="name" value={values.name}
                          aria-invalid={!!errors.name} onChange={(e) => set("name", e.target.value)} />
                      </Field>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label={labels.email} required htmlFor={`${prefix}-email`} error={errors.email}>
                          <Input id={`${prefix}-email`} type="email" autoComplete="email" dir="ltr" value={values.email}
                            aria-invalid={!!errors.email} onChange={(e) => set("email", e.target.value)} placeholder="name@example.com" />
                        </Field>
                        <Field label={labels.phone} required htmlFor={`${prefix}-phone`} error={errors.phone}>
                          <Input id={`${prefix}-phone`} type="tel" autoComplete="tel" dir="ltr" inputMode="tel" value={values.phone}
                            aria-invalid={!!errors.phone} onChange={(e) => set("phone", e.target.value)} placeholder="01xxxxxxxxx" />
                        </Field>
                      </div>
                    </>
                  )}
                  {step === 1 && (
                    <>
                      <Field label={labels.storeName} required htmlFor={`${prefix}-storeName`} error={errors.storeName}>
                        <Input id={`${prefix}-storeName`} value={values.storeName} aria-invalid={!!errors.storeName}
                          onChange={(e) => set("storeName", e.target.value)}
                          placeholder={t(lang, "e.g. Nile Fashion", "مثال: نايل فاشون")} />
                      </Field>
                      <div className="grid gap-4 sm:grid-cols-3">
                        <Field label={labels.category} required htmlFor={`${prefix}-category`} error={errors.category}>
                          <Select id={`${prefix}-category`} value={values.category} aria-invalid={!!errors.category}
                            onChange={(e) => set("category", e.target.value)}>
                            <option value="">{t(lang, "Choose…", "اختر…")}</option>
                            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{t(lang, c.en, c.ar)}</option>)}
                          </Select>
                        </Field>
                        <Field label={labels.city} required htmlFor={`${prefix}-city`} error={errors.city}>
                          <Select id={`${prefix}-city`} value={values.city} aria-invalid={!!errors.city}
                            onChange={(e) => set("city", e.target.value)}>
                            <option value="">{t(lang, "Choose…", "اختر…")}</option>
                            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </Select>
                        </Field>
                        <Field label={t(lang, "Team size", "حجم الفريق")} htmlFor={`${prefix}-teamSize`}>
                          <Select id={`${prefix}-teamSize`} value={values.teamSize}
                            onChange={(e) => set("teamSize", e.target.value)}>
                            {["1-5", "6-20", "21-50", "50+"].map((v) => <option key={v} value={v}>{v}</option>)}
                          </Select>
                        </Field>
                      </div>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
                        <legend className="mb-2 text-sm font-bold">{t(lang, "Choose a plan", "اختر الباقة")}</legend>
                        <div className="grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label={t(lang, "Plan", "الباقة")}>
                          {plans.map((p) => {
                            const active = values.plan === p.value;
                            return (
                              <button key={p.value} type="button" role="radio" aria-checked={active}
                                onClick={() => set("plan", p.value)}
                                className="grid min-h-11 gap-0.5 rounded-[.85rem] p-3.5 text-start transition"
                                style={{
                                  border: `1.5px solid ${active ? "var(--gui-brand)" : "var(--gui-line)"}`,
                                  background: active ? "var(--gui-brand-soft)" : "var(--gui-surface)",
                                }}>
                                <span className="flex items-center justify-between font-extrabold">
                                  {t(lang, p.en, p.ar)}
                                  {active && <Check size={16} aria-hidden style={{ color: "var(--gui-brand-strong)" }} />}
                                </span>
                                <span className="gui-num text-lg font-black">{fmtMoney(p.price, lang)}
                                  <span className="text-[13px] font-bold gui-muted">{t(lang, "/mo", "/شهر")}</span></span>
                                <span className="text-[13px] gui-muted">{t(lang, p.hintEn, p.hintAr)}</span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                      <div className="gui-inset grid gap-1 px-4 py-2 sm:grid-cols-2 sm:gap-x-5">
                        <Switch checked={values.whatsappAlerts} onChange={(v) => set("whatsappAlerts", v)}
                          label={t(lang, "WhatsApp order alerts", "تنبيهات الطلبات واتساب")} />
                        <Switch checked={values.emailReports} onChange={(v) => set("emailReports", v)}
                          label={t(lang, "Weekly email report", "تقرير أسبوعي بالإيميل")} />
                      </div>
                      <Field label={t(lang, "Anything we should know? (optional)", "في حاجة نعرفها؟ (اختياري)")}
                        htmlFor={`${prefix}-notes`}>
                        <Textarea id={`${prefix}-notes`} rows={2} value={values.notes}
                          onChange={(e) => set("notes", e.target.value)} />
                      </Field>
                    </>
                  )}
                  {step === 3 && (
                    <dl className="gui-inset grid gap-0 p-2" style={{ margin: 0 }}>
                      {reviewRows.map(([label, value, s]) => (
                        <div key={label} className="flex items-center gap-3 border-b px-3 py-2.5 last:border-b-0"
                          style={{ borderColor: "var(--gui-line)" }}>
                          <dt className="w-28 flex-none text-sm font-bold gui-muted">{label}</dt>
                          <dd className="min-w-0 flex-1 break-words text-sm font-semibold" style={{ margin: 0 }}>{value}</dd>
                          <button type="button" onClick={() => goTo(s)}
                            aria-label={t(lang, `Edit ${label}`, `عدّل ${label}`)}
                            className="min-h-11 flex-none px-2 text-sm font-extrabold underline-offset-2 hover:underline"
                            style={{ color: "var(--gui-brand-strong)" }}>
                            {t(lang, "Edit", "تعديل")}
                          </button>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 border-t pt-4" style={{ borderColor: "var(--gui-line)" }}>
                  {step > 0 && (
                    <Button variant="ghost" onClick={() => goTo(step - 1)}>
                      <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />{t(lang, "Back", "رجوع")}
                    </Button>
                  )}
                  <span className="ms-auto flex flex-wrap gap-2">
                    {onCancel && <Button variant="quiet" onClick={onCancel}>{t(lang, "Cancel", "إلغاء")}</Button>}
                    {step < 3 ? (
                      <Button type="submit">
                        {t(lang, "Continue", "كمّل")}
                        <ArrowRight size={16} aria-hidden className="rtl:rotate-180" />
                      </Button>
                    ) : (
                      <Button type="submit" loading={submitting}>
                        <Check size={16} aria-hidden />
                        {submitting ? t(lang, "Creating…", "بيتعمل…") : t(lang, "Create my store", "اعمل متجري")}
                      </Button>
                    )}
                  </span>
                </div>
              </form>
            </>
          )}
        </StateGate>
      </Card>
    </GuiRoot>
  );
}

/* ============================================================== UploadForm */

export interface UploadItem {
  id: string; file: File; progress: number;
  status: "queued" | "uploading" | "paused" | "done" | "error";
  error?: string;
}
export interface UploadFormProps extends AppSuiteCommonProps {
  /** e.g. "image/*,.pdf" — passed to the file input and checked on drop. */
  accept?: string;
  maxFiles?: number;
  maxSizeMB?: number;
  multiple?: boolean;
  /** Wire your real upload here; progress animates while it runs. */
  onUpload?: (file: File) => void | Promise<void>;
  onSubmit?: (files: File[]) => void | Promise<void>;
  onChange?: (items: UploadItem[]) => void;
  onCancel?: () => void;
}

const fmtBytes = (bytes: number, lang: Lang) => {
  if (bytes < 1024) return `${fmtNum(bytes, lang)} B`;
  if (bytes < 1024 ** 2) return `${fmtNum(Math.round(bytes / 102.4) / 10, lang)} KB`;
  return `${fmtNum(Math.round(bytes / 1024 ** 2 * 10) / 10, lang)} MB`;
};
const acceptMatches = (file: File, accept?: string) => {
  if (!accept) return true;
  return accept.split(",").map((a) => a.trim().toLowerCase()).some((a) =>
    a.startsWith(".") ? file.name.toLowerCase().endsWith(a)
      : a.endsWith("/*") ? file.type.startsWith(a.slice(0, -1))
        : file.type === a);
};

export function UploadForm({
  state, title, subtitle, onRetry, accept = "image/*,.pdf,.xlsx,.csv", maxFiles = 8, maxSizeMB = 10,
  multiple = true, onUpload, onSubmit, onChange, onCancel,
  locale, lang = locale ?? "ar", dir, className,
}: UploadFormProps) {
  const prefix = usePrefix();
  const [items, setItemsState] = useState<UploadItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef(new Map<string, ReturnType<typeof setInterval>>());
  const { status, setStatus, submitError, run, submitting } = useSubmit(lang);
  const setItems = (next: UploadItem[] | ((p: UploadItem[]) => UploadItem[])) => {
    setItemsState((p) => {
      const v = typeof next === "function" ? (next as (p: UploadItem[]) => UploadItem[])(p) : next;
      onChange?.(v);
      return v;
    });
  };
  useEffect(() => () => { timers.current.forEach(clearInterval); }, []);

  const addFiles = (files: FileList | File[]) => {
    const incoming = Array.from(files);
    const problems: string[] = [];
    setItems((prev) => {
      const next = [...prev];
      for (const file of incoming) {
        if (next.length >= maxFiles) {
          problems.push(t(lang, `Max ${maxFiles} files — extra files were skipped.`,
            `الحد الأقصى ${fmtNum(maxFiles, lang)} ملفات — الزيادة اتخطت.`));
          break;
        }
        if (next.some((i) => i.file.name === file.name && i.file.size === file.size)) {
          problems.push(t(lang, `“${file.name}” is already in the list.`, `«${file.name}» موجود أصلًا في القايمة.`));
          continue;
        }
        const error = !acceptMatches(file, accept)
          ? t(lang, "File type not allowed", "نوع الملف مش مسموح")
          : file.size > maxSizeMB * 1024 ** 2
            ? t(lang, `Bigger than ${maxSizeMB} MB`, `أكبر من ${fmtNum(maxSizeMB, lang)} MB`)
            : undefined;
        next.push({
          id: `${file.name}-${file.size}-${next.length}-${Date.now()}`,
          file, progress: 0, status: error ? "error" : "queued", error,
        });
      }
      return next;
    });
    setNotice(problems[0] ?? null);
  };

  const stopTimer = (id: string) => {
    const timer = timers.current.get(id);
    if (timer) clearInterval(timer);
    timers.current.delete(id);
  };
  const uploadOne = (item: UploadItem) => {
    stopTimer(item.id);
    setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: "uploading", error: undefined } : i));
    let realDone = !onUpload;
    let realError: string | undefined;
    if (onUpload) {
      Promise.resolve(onUpload(item.file))
        .then(() => { realDone = true; })
        .catch(() => { realError = t(lang, "Upload failed — retry", "الرفع فشل — حاول تاني"); });
    }
    const timer = setInterval(() => {
      setItems((p) => p.map((i) => {
        if (i.id !== item.id) return i;
        if (realError) { stopTimer(item.id); return { ...i, status: "error", error: realError }; }
        const cap = realDone ? 100 : 92;
        const progress = Math.min(cap, i.progress + 4 + Math.random() * 9);
        if (progress >= 100) { stopTimer(item.id); return { ...i, progress: 100, status: "done" }; }
        return { ...i, progress };
      }));
    }, 160);
    timers.current.set(item.id, timer);
  };
  const pauseOne = (id: string) => {
    stopTimer(id);
    setItems((p) => p.map((i) => i.id === id ? { ...i, status: "paused" } : i));
  };
  const removeOne = (id: string) => {
    stopTimer(id);
    setItems((p) => p.filter((i) => i.id !== id));
  };
  const uploadAll = () => items.filter((i) => i.status === "queued" || i.status === "paused")
    .forEach(uploadOne);
  const done = items.filter((i) => i.status === "done");
  const overall = items.length
    ? Math.round(items.reduce((s, i) => s + i.progress, 0) / items.length) : 0;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!done.length) {
      setNotice(t(lang, "Upload at least one file first.", "ارفع ملف واحد على الأقل الأول."));
      return;
    }
    await run(() => onSubmit?.(done.map((i) => i.file)));
  };
  const fileIcon = (file: File) =>
    file.type.startsWith("image/") ? FileImage : file.type.includes("pdf") || file.type.startsWith("text/") ? FileText : File;
  const statusLabel = (i: UploadItem) => ({
    queued: t(lang, "Queued", "في الانتظار"), uploading: t(lang, "Uploading…", "بيترفع…"),
    paused: t(lang, "Paused", "متوقف"), done: t(lang, "Done", "خلص"), error: i.error ?? t(lang, "Error", "خطأ"),
  }[i.status]);

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="mx-auto w-full max-w-2xl p-5 sm:p-6">
        <BlockHeader icon={UploadCloud}
          title={title ?? t(lang, "Upload files", "ارفع ملفات")}
          subtitle={subtitle ?? t(lang,
            `Up to ${maxFiles} files, ${maxSizeMB} MB each.`,
            `لحد ${fmtNum(maxFiles, lang)} ملفات، كل ملف ${fmtNum(maxSizeMB, lang)} MB.`)} />
        <StateGate state={state} lang={lang} onRetry={onRetry}
          emptyTitle={t(lang, "No uploads yet", "لسه مفيش ملفات مرفوعة")}
          emptyHint={t(lang, "Files you upload will appear here.", "الملفات اللي ترفعها هتظهر هنا.")}>
          {status === "success" || state === "success" ? (
            <SuccessPanel lang={lang} title={t(lang, "Files received 🎉", "الملفات وصلت 🎉")}
              hint={t(lang, `${done.length} file${done.length === 1 ? "" : "s"} uploaded successfully.`,
                `اترفع ${fmtNum(done.length, lang)} ${done.length === 1 ? "ملف" : "ملفات"} بنجاح.`)}>
              <Button variant="ghost" onClick={() => { setStatus("idle"); setItems([]); }}>
                <RotateCcw size={15} aria-hidden />{t(lang, "Upload more", "ارفع تاني")}
              </Button>
            </SuccessPanel>
          ) : (
            <form noValidate onSubmit={submit} className="grid gap-4">
              {submitError && <ErrorBanner>{submitError}</ErrorBanner>}
              {notice && (
                <p role="status" className="flex items-start gap-2 rounded-[.85rem] px-4 py-3 text-sm font-bold"
                  style={{ background: "var(--gui-warning-soft)", color: "var(--gui-warning)" }}>
                  <AlertTriangle size={17} aria-hidden className="mt-0.5 flex-none" />{notice}
                </p>
              )}
              <div
                role="button" tabIndex={0}
                aria-label={t(lang, "Choose files or drop them here", "اختر ملفات أو اسحبها هنا")}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e: KeyboardEvent) => {
                  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); }
                }}
                onDragOver={(e: DragEvent) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e: DragEvent) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
                className="grid cursor-pointer place-items-center gap-1.5 rounded-[var(--gui-radius)] px-4 py-9 text-center transition"
                style={{
                  border: `2px dashed ${dragging ? "var(--gui-brand)" : "var(--gui-line-strong)"}`,
                  background: dragging ? "var(--gui-brand-soft)" : "var(--gui-surface-2)",
                }}>
                <UploadCloud size={34} aria-hidden style={{ color: "var(--gui-brand-strong)" }} />
                <p className="font-extrabold">{t(lang, "Drag files here, or tap to choose", "اسحب الملفات هنا، أو دوس عشان تختار")}</p>
                <p className="text-[13px] gui-muted">
                  {t(lang, "Images, PDF, Excel or CSV", "صور أو PDF أو Excel أو CSV")}
                  {" · "}<span className="gui-num">{fmtNum(items.length, lang)}/{fmtNum(maxFiles, lang)}</span>
                </p>
                <input ref={inputRef} id={`${prefix}-files`} type="file" className="sr-only"
                  accept={accept} multiple={multiple} aria-hidden tabIndex={-1}
                  onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
              </div>

              {items.length === 0 ? (
                <EmptyState lang={lang} icon={<UploadCloud size={28} aria-hidden />}
                  title={t(lang, "No files selected", "مفيش ملفات مختارة")}
                  hint={t(lang, "Selected files will show here with their progress.", "الملفات المختارة هتظهر هنا بتقدمها.")} />
              ) : (
                <>
                  <div aria-live="polite">
                    <ProgressBar value={overall}
                      label={t(lang, `Overall progress ${overall}%`, `التقدم الكلي ${fmtNum(overall, lang)}٪`)} />
                  </div>
                  <ul className="grid gap-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                    {items.map((item) => {
                      const Icon = fileIcon(item.file);
                      return (
                        <li key={item.id} className="gui-inset grid gap-2 p-3">
                          <div className="flex items-center gap-3">
                            <span className="grid size-10 flex-none place-items-center rounded-[.65rem]"
                              style={{ background: "var(--gui-surface)", color: "var(--gui-brand-strong)" }}>
                              <Icon size={19} aria-hidden />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-bold" title={item.file.name} dir="auto">{item.file.name}</p>
                              <p className="text-[13px] gui-muted">
                                <span className="gui-num">{fmtBytes(item.file.size, lang)}</span>
                                {" · "}
                                <span style={item.status === "error" ? { color: "var(--gui-danger)", fontWeight: 700 } : undefined}>
                                  {statusLabel(item)}
                                </span>
                                {item.status === "uploading" && <> · <span className="gui-num">{fmtNum(Math.round(item.progress), lang)}%</span></>}
                              </p>
                            </div>
                            {item.status === "uploading" && (
                              <IconButton label={t(lang, `Pause ${item.file.name}`, `وقّف ${item.file.name}`)}
                                onClick={() => pauseOne(item.id)}><Pause size={16} aria-hidden /></IconButton>
                            )}
                            {(item.status === "queued" || item.status === "paused") && (
                              <IconButton label={t(lang, `Upload ${item.file.name}`, `ارفع ${item.file.name}`)}
                                onClick={() => uploadOne(item)}><Play size={16} aria-hidden /></IconButton>
                            )}
                            {item.status === "error" && !item.error?.includes("MB") && acceptMatches(item.file, accept) && (
                              <IconButton label={t(lang, `Retry ${item.file.name}`, `حاول تاني ${item.file.name}`)}
                                onClick={() => uploadOne({ ...item, progress: 0 })}>
                                <RotateCcw size={16} aria-hidden />
                              </IconButton>
                            )}
                            {item.status === "done" && (
                              <CircleCheck size={20} aria-hidden style={{ color: "var(--gui-success)" }} className="flex-none" />
                            )}
                            <IconButton label={t(lang, `Remove ${item.file.name}`, `شيل ${item.file.name}`)}
                              onClick={() => removeOne(item.id)}><X size={16} aria-hidden /></IconButton>
                          </div>
                          {(item.status === "uploading" || item.status === "paused") && (
                            <ProgressBar value={item.progress}
                              label={t(lang, `${item.file.name} progress`, `تقدم ${item.file.name}`)} />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="ghost" disabled={!items.some((i) => i.status === "queued" || i.status === "paused")}
                  onClick={uploadAll}>
                  <UploadCloud size={16} aria-hidden />{t(lang, "Upload all", "ارفع الكل")}
                </Button>
                {done.length > 0 && (
                  <Button variant="quiet" onClick={() => setItems((p) => p.filter((i) => i.status !== "done"))}>
                    {t(lang, "Clear finished", "نضّف اللي خلص")}
                  </Button>
                )}
                <span className="ms-auto flex flex-wrap gap-2">
                  {onCancel && <Button variant="quiet" onClick={onCancel}>{t(lang, "Cancel", "إلغاء")}</Button>}
                  <Button type="submit" loading={submitting} disabled={!done.length}>
                    <Check size={16} aria-hidden />
                    {submitting ? t(lang, "Sending…", "بيتبعت…")
                      : t(lang, `Send ${done.length || ""} file${done.length === 1 ? "" : "s"}`.trim(),
                          `ابعت ${fmtNum(done.length, lang)} ${done.length === 1 ? "ملف" : "ملفات"}`)}
                  </Button>
                </span>
              </div>
            </form>
          )}
        </StateGate>
      </Card>
    </GuiRoot>
  );
}

/* ============================================================= PaymentForm */

export type PaymentMethod = "card" | "wallet" | "cod";
export interface PaymentValues {
  method: PaymentMethod; amount: number; currency: string;
  /** Never the full number — only brand + last 4 leave this component. */
  cardBrand?: string; cardLast4?: string; expiry?: string; holderName?: string;
  walletPhone?: string; saveCard: boolean;
}
export interface PaymentItem { label: string; amount: number }
export interface PaymentFormProps extends AppSuiteCommonProps {
  amount?: number;
  shipping?: number;
  currency?: string;
  items?: PaymentItem[];
  methods?: PaymentMethod[];
  onSubmit?: (values: PaymentValues) => void | Promise<{ reference?: string } | void>;
  onCancel?: () => void;
}

const cardBrandOf = (digits: string) =>
  /^4/.test(digits) ? "Visa" : /^(5[1-5]|2[2-7])/.test(digits) ? "Mastercard"
    : /^3[47]/.test(digits) ? "Amex" : /^5078|^6390/.test(digits) ? "Meeza" : "";
const luhnOk = (digits: string) => {
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0, alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d; alt = !alt;
  }
  return sum % 10 === 0;
};
const formatCard = (raw: string) =>
  westernDigits(raw).replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
const formatExpiry = (raw: string) => {
  const d = westernDigits(raw).replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export function PaymentForm({
  state, title, subtitle, onRetry, amount = 1450, shipping = 60, currency = "EGP",
  items, methods = ["card", "wallet", "cod"], onSubmit, onCancel,
  locale, lang = locale ?? "ar", dir, className,
}: PaymentFormProps) {
  const prefix = usePrefix();
  const [method, setMethod] = useState<PaymentMethod>(methods[0] ?? "card");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", holder: "", save: false });
  const [walletPhone, setWalletPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState<string | null>(null);
  const { status, setStatus, submitError, setSubmitError, submitting } = useSubmit(lang);
  const lineItems = items ?? [
    { label: t(lang, "Order total", "إجمالي الطلب"), amount },
    ...(shipping > 0 ? [{ label: t(lang, "Shipping", "الشحن"), amount: shipping }] : []),
  ];
  const total = lineItems.reduce((s, i) => s + i.amount, 0);
  const digits = card.number.replace(/\D/g, "");
  const brand = cardBrandOf(digits);
  const labels: Record<string, string> = {
    number: t(lang, "Card number", "رقم البطاقة"), expiry: t(lang, "Expiry", "تاريخ الانتهاء"),
    cvc: "CVC", holder: t(lang, "Name on card", "الاسم على البطاقة"),
    walletPhone: t(lang, "Wallet mobile", "رقم محفظة الموبايل"),
  };
  const clearErr = (key: string) => setErrors((p) => { const n = { ...p }; delete n[key]; return n; });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (method === "card") {
      if (!luhnOk(digits)) errs.number = t(lang, "Enter a valid card number", "ادخل رقم بطاقة صحيح");
      const [mm, yy] = card.expiry.split("/").map(Number);
      const now = new Date();
      if (!mm || mm < 1 || mm > 12 || !yy
        || new Date(2000 + yy, mm, 0) < new Date(now.getFullYear(), now.getMonth(), 1))
        errs.expiry = t(lang, "Enter a future expiry (MM/YY)", "ادخل تاريخ انتهاء جاي (شهر/سنة)");
      if (!/^\d{3,4}$/.test(card.cvc)) errs.cvc = t(lang, "3–4 digits on the back", "3–4 أرقام على ضهر البطاقة");
      if (card.holder.trim().length < 3) errs.holder = t(lang, "Write the name on the card", "اكتب الاسم اللي على البطاقة");
    }
    if (method === "wallet" && !isEgyptianPhone(walletPhone))
      errs.walletPhone = t(lang, "Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)");
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { focusField(prefix, first); return; }
    setStatus("submitting"); setSubmitError(null);
    try {
      const values: PaymentValues = {
        method, amount: total, currency, saveCard: card.save,
        ...(method === "card" ? {
          cardBrand: brand || t(lang, "Card", "بطاقة"), cardLast4: digits.slice(-4),
          expiry: card.expiry, holderName: card.holder.trim(),
        } : {}),
        ...(method === "wallet" ? { walletPhone: normalizePhone(walletPhone) } : {}),
      };
      const result = onSubmit ? await onSubmit(values) : (await delay(800), undefined);
      setReference(result?.reference ?? `PAY-${Math.floor(100000 + Math.random() * 900000)}`);
      setStatus("success");
    } catch {
      setStatus("idle");
      setSubmitError(t(lang,
        "Payment didn't go through — nothing was charged. Check the details and try again.",
        "الدفع ما تمش — ما اتخصمش حاجة. راجع البيانات وحاول تاني."));
    }
  };
  const methodMeta: Record<PaymentMethod, { icon: LucideIcon; en: string; ar: string }> = {
    card: { icon: CreditCard, en: "Card", ar: "بطاقة" },
    wallet: { icon: Wallet, en: "Mobile wallet", ar: "محفظة موبايل" },
    cod: { icon: ShoppingBag, en: "Cash on delivery", ar: "كاش عند الاستلام" },
  };
  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="mx-auto w-full max-w-2xl p-5 sm:p-6">
        <BlockHeader icon={CreditCard}
          title={title ?? t(lang, "Payment", "الدفع")}
          subtitle={subtitle ?? t(lang, "Encrypted and secure — we never store your full card number.",
            "مشفر وآمن — مش بنخزن رقم بطاقتك كامل أبدًا.")}
          action={<span className="gui-tag"><Lock size={13} aria-hidden />{t(lang, "Secure", "آمن")}</span>} />
        <StateGate state={state} lang={lang} onRetry={onRetry}
          emptyTitle={t(lang, "Nothing to pay", "مفيش حاجة تتدفع")}
          emptyHint={t(lang, "Your cart is empty.", "سلتك فاضية.")}>
          {status === "success" || state === "success" ? (
            <SuccessPanel lang={lang} title={t(lang, "Payment confirmed 🎉", "الدفع اتأكد 🎉")}
              hint={t(lang,
                `${fmtMoney(total, lang, currency)} · ${t(lang, methodMeta[method].en, methodMeta[method].ar)}${reference ? ` · Ref ${reference}` : ""}`,
                `${fmtMoney(total, lang, currency)} · ${methodMeta[method].ar}${reference ? ` · مرجع ${reference}` : ""}`)}>
              <Button variant="ghost" onClick={() => { setStatus("idle"); setReference(null); }}>
                <RotateCcw size={15} aria-hidden />{t(lang, "Pay again (demo)", "ادفع تاني (تجربة)")}
              </Button>
            </SuccessPanel>
          ) : (
            <form noValidate onSubmit={submit} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
              <div className="grid min-w-0 content-start gap-4">
                {submitError && <ErrorBanner>{submitError}</ErrorBanner>}
                <ErrorSummary lang={lang} prefix={prefix} errors={errors} labels={labels} />
                <div role="radiogroup" aria-label={t(lang, "Payment method", "طريقة الدفع")}
                  className="grid grid-cols-3 gap-2">
                  {methods.map((m) => {
                    const meta = methodMeta[m];
                    const active = method === m;
                    return (
                      <button key={m} type="button" role="radio" aria-checked={active}
                        onClick={() => { setMethod(m); setErrors({}); }}
                        className="grid min-h-11 place-items-center gap-1 rounded-[.85rem] px-2 py-3 text-center text-[13px] font-extrabold leading-snug transition"
                        style={{
                          border: `1.5px solid ${active ? "var(--gui-brand)" : "var(--gui-line)"}`,
                          background: active ? "var(--gui-brand-soft)" : "var(--gui-surface)",
                          color: active ? "var(--gui-brand-strong)" : "var(--gui-muted)",
                        }}>
                        <meta.icon size={20} aria-hidden />
                        {t(lang, meta.en, meta.ar)}
                      </button>
                    );
                  })}
                </div>
                {method === "card" && (
                  <div key="card" className="gui-rise grid gap-4">
                    <Field label={labels.number} required htmlFor={`${prefix}-number`} error={errors.number}
                      hint={brand ? t(lang, `${brand} detected`, `اتعرفنا عليها: ${brand}`) : undefined}>
                      <div className="relative">
                        <Input id={`${prefix}-number`} dir="ltr" inputMode="numeric" autoComplete="cc-number"
                          value={card.number} aria-invalid={!!errors.number} className="pe-16"
                          placeholder="4242 4242 4242 4242"
                          onChange={(e) => { setCard((p) => ({ ...p, number: formatCard(e.target.value) })); clearErr("number"); }} />
                        {brand && (
                          <span className="gui-tag absolute inset-y-0 end-2 my-auto h-fit" aria-hidden>{brand}</span>
                        )}
                      </div>
                    </Field>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label={t(lang, "Expiry (MM/YY)", "الانتهاء (شهر/سنة)")} required
                        htmlFor={`${prefix}-expiry`} error={errors.expiry}>
                        <Input id={`${prefix}-expiry`} dir="ltr" inputMode="numeric" autoComplete="cc-exp"
                          value={card.expiry} aria-invalid={!!errors.expiry} placeholder="12/28"
                          onChange={(e) => { setCard((p) => ({ ...p, expiry: formatExpiry(e.target.value) })); clearErr("expiry"); }} />
                      </Field>
                      <Field label="CVC" required htmlFor={`${prefix}-cvc`} error={errors.cvc}>
                        <Input id={`${prefix}-cvc`} dir="ltr" inputMode="numeric" autoComplete="cc-csc"
                          value={card.cvc} aria-invalid={!!errors.cvc} placeholder="123" maxLength={4}
                          onChange={(e) => { setCard((p) => ({ ...p, cvc: westernDigits(e.target.value).replace(/\D/g, "").slice(0, 4) })); clearErr("cvc"); }} />
                      </Field>
                    </div>
                    <Field label={labels.holder} required htmlFor={`${prefix}-holder`} error={errors.holder}>
                      <Input id={`${prefix}-holder`} autoComplete="cc-name" value={card.holder}
                        aria-invalid={!!errors.holder}
                        onChange={(e) => { setCard((p) => ({ ...p, holder: e.target.value })); clearErr("holder"); }} />
                    </Field>
                    <div className="gui-inset px-4 py-1">
                      <Switch checked={card.save} onChange={(v) => setCard((p) => ({ ...p, save: v }))}
                        label={t(lang, "Save card for next time", "احفظ البطاقة للمرة الجاية")} />
                    </div>
                  </div>
                )}
                {method === "wallet" && (
                  <div key="wallet" className="gui-rise grid gap-3">
                    <Field label={labels.walletPhone} required htmlFor={`${prefix}-walletPhone`}
                      error={errors.walletPhone}
                      hint={t(lang, "Vodafone Cash, Orange Cash, Etisalat Cash or WE Pay — we'll send a payment request.",
                        "فودافون كاش أو أورانج كاش أو اتصالات كاش أو WE Pay — هنبعتلك طلب دفع.")}>
                      <Input id={`${prefix}-walletPhone`} type="tel" dir="ltr" inputMode="tel" autoComplete="tel"
                        value={walletPhone} aria-invalid={!!errors.walletPhone} placeholder="01xxxxxxxxx"
                        onChange={(e) => { setWalletPhone(e.target.value); clearErr("walletPhone"); }} />
                    </Field>
                  </div>
                )}
                {method === "cod" && (
                  <p key="cod" className="gui-rise gui-inset px-4 py-3 text-sm leading-relaxed">
                    {t(lang,
                      `Pay ${fmtMoney(total, lang, currency)} in cash when your order arrives. Please keep the exact amount ready if you can.`,
                      `ادفع ${fmtMoney(total, lang, currency)} كاش لما طلبك يوصل. جهّز المبلغ بالظبط لو تقدر.`)}
                  </p>
                )}
              </div>
              <aside aria-label={t(lang, "Order summary", "ملخص الطلب")}
                className="gui-inset grid content-start gap-2.5 self-start p-4 text-sm">
                <h4 className="font-extrabold">{t(lang, "Summary", "الملخص")}</h4>
                {lineItems.map((i) => (
                  <p key={i.label} className="flex items-baseline gap-2">
                    <span className="gui-muted">{i.label}</span>
                    <span aria-hidden className="mx-1 flex-1 border-b border-dotted" style={{ borderColor: "var(--gui-line-strong)" }} />
                    <strong className="gui-num">{fmtMoney(i.amount, lang, currency)}</strong>
                  </p>
                ))}
                <hr className="gui-divider" />
                <p className="flex items-baseline justify-between gap-3" aria-live="polite">
                  <span className="font-extrabold">{t(lang, "Total", "الإجمالي")}</span>
                  <span className="gui-num text-xl font-black" style={{ color: "var(--gui-brand-strong)" }}>
                    {fmtMoney(total, lang, currency)}
                  </span>
                </p>
                <Button type="submit" loading={submitting} className="mt-1 w-full">
                  <Lock size={15} aria-hidden />
                  {submitting ? t(lang, "Processing…", "بيتعالج…")
                    : method === "cod" ? t(lang, "Confirm order", "أكّد الطلب")
                      : t(lang, `Pay ${fmtMoney(total, lang, currency)}`, `ادفع ${fmtMoney(total, lang, currency)}`)}
                </Button>
                {onCancel && (
                  <Button variant="quiet" className="w-full" onClick={onCancel}>{t(lang, "Cancel", "إلغاء")}</Button>
                )}
                <p className="flex items-center justify-center gap-1.5 text-[13px] gui-muted">
                  <ShieldCheck size={14} aria-hidden />
                  {t(lang, "256-bit encrypted checkout", "دفع مشفر 256-bit")}
                </p>
              </aside>
            </form>
          )}
        </StateGate>
      </Card>
    </GuiRoot>
  );
}

/* ============================================================ SettingsForm */

export interface SettingsFormValues {
  storeName: string; email: string; phone: string; city: string;
  currency: string; language: Lang; description: string;
  storeOpen: boolean; whatsappAlerts: boolean; emailReports: boolean;
}
export interface SettingsFormProps extends AppSuiteCommonProps {
  initialValues?: Partial<SettingsFormValues>;
  onSubmit?: (values: SettingsFormValues) => void | Promise<void>;
  onChange?: (values: SettingsFormValues, dirty: boolean) => void;
  onCancel?: () => void;
}

export function SettingsForm({
  state, title, subtitle, onRetry, initialValues, onSubmit, onChange, onCancel,
  locale, lang = locale ?? "ar", dir, className,
}: SettingsFormProps) {
  const prefix = usePrefix();
  const defaults: SettingsFormValues = {
    storeName: t(lang, "Nile Fashion", "نايل فاشون"), email: "hello@nilefashion.example",
    phone: "01001234567", city: "القاهرة", currency: "EGP", language: lang,
    description: "", storeOpen: true, whatsappAlerts: true, emailReports: false,
    ...initialValues,
  };
  const [values, setValues] = useState(defaults);
  const [savedValues, setSavedValues] = useState(defaults);
  const [errors, setErrors] = useState<Errors>({});
  const { status, setStatus, submitError, run, submitting } = useSubmit(lang);
  const dirty = JSON.stringify(values) !== JSON.stringify(savedValues);
  const set = <K extends keyof SettingsFormValues>(key: K, v: SettingsFormValues[K]) => {
    setValues((p) => {
      const next = { ...p, [key]: v };
      onChange?.(next, JSON.stringify(next) !== JSON.stringify(savedValues));
      return next;
    });
    setErrors((p) => { const n = { ...p }; delete n[key as string]; return n; });
    if (status === "success") setStatus("idle");
  };
  const labels: Record<string, string> = {
    storeName: t(lang, "Store name", "اسم المتجر"), email: t(lang, "Contact email", "بريد التواصل"),
    phone: t(lang, "Mobile", "رقم الموبايل"),
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (values.storeName.trim().length < 2) errs.storeName = t(lang, "Store name is required", "اسم المتجر مطلوب");
    if (!isEmail(values.email)) errs.email = t(lang, "Enter a valid email", "ادخل بريد إلكتروني صحيح");
    if (!isEgyptianPhone(values.phone)) errs.phone = t(lang, "Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)");
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { focusField(prefix, first); return; }
    const ok = await run(() => onSubmit?.({ ...values, phone: normalizePhone(values.phone) }));
    if (ok) setSavedValues(values);
  };
  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="mx-auto w-full max-w-2xl p-5 sm:p-6">
        <BlockHeader icon={Settings2}
          title={title ?? t(lang, "Store settings", "إعدادات المتجر")}
          subtitle={subtitle ?? t(lang, "Changes apply after you save.", "التعديلات بتتطبق بعد الحفظ.")}
          action={dirty ? (
            <span className="gui-tag" role="status"
              style={{ background: "var(--gui-warning-soft)", color: "var(--gui-warning)", borderColor: "transparent" }}>
              {t(lang, "Unsaved changes", "تعديلات مش محفوظة")}
            </span>
          ) : status === "success" || state === "success" ? (
            <span className="gui-tag" role="status"
              style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)", borderColor: "transparent" }}>
              <Check size={13} aria-hidden />{t(lang, "Saved", "اتحفظ")}
            </span>
          ) : undefined} />
        <StateGate state={state} lang={lang} onRetry={onRetry}
          emptyTitle={t(lang, "No settings yet", "لسه مفيش إعدادات")}
          emptyHint={t(lang, "Set up your store first, then tune it here.", "جهّز متجرك الأول، وبعدين ظبطه هنا.")}>
          <form noValidate onSubmit={submit} className="grid gap-4">
            {submitError && <ErrorBanner>{submitError}</ErrorBanner>}
            {(status === "success" || state === "success") && !dirty && (
              <SuccessBanner lang={lang}>{t(lang, "Settings saved.", "الإعدادات اتحفظت.")}</SuccessBanner>
            )}
            <ErrorSummary lang={lang} prefix={prefix} errors={errors} labels={labels} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={labels.storeName} required htmlFor={`${prefix}-storeName`} error={errors.storeName}>
                <Input id={`${prefix}-storeName`} value={values.storeName} aria-invalid={!!errors.storeName}
                  onChange={(e) => set("storeName", e.target.value)} />
              </Field>
              <Field label={labels.email} required htmlFor={`${prefix}-email`} error={errors.email}>
                <Input id={`${prefix}-email`} type="email" dir="ltr" autoComplete="email" value={values.email}
                  aria-invalid={!!errors.email} onChange={(e) => set("email", e.target.value)} />
              </Field>
              <Field label={labels.phone} required htmlFor={`${prefix}-phone`} error={errors.phone}>
                <Input id={`${prefix}-phone`} type="tel" dir="ltr" inputMode="tel" autoComplete="tel"
                  value={values.phone} aria-invalid={!!errors.phone}
                  onChange={(e) => set("phone", e.target.value)} />
              </Field>
              <Field label={t(lang, "City", "المدينة")} htmlFor={`${prefix}-city`}>
                <Select id={`${prefix}-city`} value={values.city} onChange={(e) => set("city", e.target.value)}>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
              </Field>
              <Field label={t(lang, "Currency", "العملة")} htmlFor={`${prefix}-currency`}>
                <Select id={`${prefix}-currency`} value={values.currency}
                  onChange={(e) => set("currency", e.target.value)}>
                  <option value="EGP">{t(lang, "Egyptian pound (EGP)", "جنيه مصري (EGP)")}</option>
                  <option value="SAR">{t(lang, "Saudi riyal (SAR)", "ريال سعودي (SAR)")}</option>
                  <option value="AED">{t(lang, "UAE dirham (AED)", "درهم إماراتي (AED)")}</option>
                  <option value="USD">{t(lang, "US dollar (USD)", "دولار أمريكي (USD)")}</option>
                </Select>
              </Field>
              <Field label={t(lang, "Default language", "اللغة الافتراضية")} htmlFor={`${prefix}-language`}>
                <Select id={`${prefix}-language`} value={values.language}
                  onChange={(e) => set("language", e.target.value as Lang)}>
                  <option value="ar">العربية (RTL)</option>
                  <option value="en">English (LTR)</option>
                </Select>
              </Field>
            </div>
            <Field label={t(lang, "Store description", "وصف المتجر")} htmlFor={`${prefix}-description`}
              hint={t(lang, "Shown on your storefront and invoices.", "بيظهر في واجهة المتجر والفواتير.")}>
              <Textarea id={`${prefix}-description`} rows={3} value={values.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder={t(lang, "What do you sell, and who is it for?", "بتبيع إيه، ولمين؟")} />
            </Field>
            <fieldset className="gui-inset grid gap-1 px-4 py-2 sm:grid-cols-3 sm:gap-x-5"
              style={{ border: undefined, margin: 0 }}>
              <legend className="sr-only">{t(lang, "Preferences", "التفضيلات")}</legend>
              <Switch checked={values.storeOpen} onChange={(v) => set("storeOpen", v)}
                label={t(lang, "Store is open", "المتجر مفتوح")} />
              <Switch checked={values.whatsappAlerts} onChange={(v) => set("whatsappAlerts", v)}
                label={t(lang, "WhatsApp alerts", "تنبيهات واتساب")} />
              <Switch checked={values.emailReports} onChange={(v) => set("emailReports", v)}
                label={t(lang, "Email reports", "تقارير بالإيميل")} />
            </fieldset>
            <div className="flex flex-wrap items-center gap-2 border-t pt-4" style={{ borderColor: "var(--gui-line)" }}>
              <Button type="submit" loading={submitting} disabled={!dirty}>
                <Save size={16} aria-hidden />
                {submitting ? t(lang, "Saving…", "بيتحفظ…") : t(lang, "Save settings", "احفظ الإعدادات")}
              </Button>
              <Button variant="ghost" disabled={!dirty}
                onClick={() => { setValues(savedValues); setErrors({}); onChange?.(savedValues, false); }}>
                <RotateCcw size={15} aria-hidden />{t(lang, "Discard changes", "ارجع عن التعديلات")}
              </Button>
              {onCancel && (
                <span className="ms-auto"><Button variant="quiet" onClick={onCancel}>{t(lang, "Cancel", "إلغاء")}</Button></span>
              )}
            </div>
          </form>
        </StateGate>
      </Card>
    </GuiRoot>
  );
}

/* ========================================================= DashboardOverview */

export type DashboardPeriod = "7d" | "30d" | "90d";
export interface DashboardOrder {
  id: string; customer: string; total: number;
  status: "new" | "preparing" | "shipped" | "delivered" | "cancelled";
}
export interface DashboardOverviewProps extends AppSuiteCommonProps {
  orders?: DashboardOrder[];
  initialPeriod?: DashboardPeriod;
  onPeriodChange?: (period: DashboardPeriod) => void;
  onOrderSelect?: (order: DashboardOrder) => void;
  onRefresh?: () => void | Promise<void>;
}

const DEMO_ORDERS: DashboardOrder[] = [
  { id: "ORD-1043", customer: "أحمد سامي", total: 1450, status: "new" },
  { id: "ORD-1042", customer: "سارة محمود", total: 890, status: "preparing" },
  { id: "ORD-1041", customer: "محمد علي", total: 2340, status: "shipped" },
  { id: "ORD-1040", customer: "نورهان خالد", total: 620, status: "delivered" },
  { id: "ORD-1039", customer: "كريم حسن", total: 1180, status: "delivered" },
  { id: "ORD-1038", customer: "منى إبراهيم", total: 450, status: "cancelled" },
];
const ORDER_STATUS: Record<DashboardOrder["status"], { en: string; ar: string; tone: string }> = {
  new: { en: "New", ar: "جديد", tone: "info" },
  preparing: { en: "Preparing", ar: "بيتجهز", tone: "warning" },
  shipped: { en: "Shipped", ar: "اتشحن", tone: "brand" },
  delivered: { en: "Delivered", ar: "اتسلم", tone: "success" },
  cancelled: { en: "Cancelled", ar: "اتلغى", tone: "danger" },
};
const toneStyle = (tone: string) => tone === "brand"
  ? { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }
  : { background: `var(--gui-${tone}-soft)`, color: `var(--gui-${tone})` };

export function DashboardOverview({
  state, title, subtitle, onRetry, orders = DEMO_ORDERS, initialPeriod = "30d",
  onPeriodChange, onOrderSelect, onRefresh,
  locale, lang = locale ?? "ar", dir, className,
}: DashboardOverviewProps) {
  const prefix = usePrefix();
  const [period, setPeriod] = useState<DashboardPeriod>(initialPeriod);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | DashboardOrder["status"]>("all");
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tasks, setTasks] = useState([
    { id: "t1", en: "Confirm 3 new orders", ar: "أكّد 3 طلبات جديدة", done: false },
    { id: "t2", en: "Reply to WhatsApp messages", ar: "رد على رسايل واتساب", done: false },
    { id: "t3", en: "Check low-stock products", ar: "راجع المنتجات اللي قربت تخلص", done: true },
  ]);
  const { toasts, push, dismiss, pause, resume } = useToasts();
  const factor = period === "7d" ? 0.26 : period === "90d" ? 2.9 : 1;
  const kpis = [
    { icon: ShoppingBag, en: "Revenue", ar: "الإيرادات", value: fmtMoney(Math.round(48650 * factor), lang), delta: 12.4 },
    { icon: Users, en: "Orders", ar: "الطلبات", value: fmtNum(Math.round(342 * factor), lang), delta: 8.1 },
    { icon: UserRound, en: "New customers", ar: "عملاء جداد", value: fmtNum(Math.round(96 * factor), lang), delta: -3.2 },
    { icon: Wallet, en: "Avg. order", ar: "متوسط الطلب", value: fmtMoney(142, lang), delta: 4.6 },
  ];
  const week = useMemo(() => {
    const base = [4200, 5100, 3800, 6400, 7200, 9800, 8600];
    const daysEn = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
    const daysAr = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
    return base.map((v, i) => ({
      label: t(lang, daysEn[i], daysAr[i]),
      value: Math.round(v * (period === "7d" ? 0.9 : period === "90d" ? 1.35 : 1)),
    }));
  }, [lang, period]);
  const maxDay = Math.max(...week.map((d) => d.value), 1);
  const filtered = orders.filter((o) =>
    (statusFilter === "all" || o.status === statusFilter)
    && (!query.trim() || `${o.id} ${o.customer}`.toLowerCase().includes(query.trim().toLowerCase())));
  const refresh = async () => {
    setRefreshing(true);
    try {
      await (onRefresh ? onRefresh() : delay(700));
      push({ title: t(lang, "Dashboard updated", "الداشبورد اتحدثت") });
    } catch {
      push({ title: t(lang, "Refresh failed", "التحديث فشل"), tone: "danger" });
    } finally { setRefreshing(false); }
  };
  const exportOrders = () => {
    download("orders.csv", toCsv(filtered.map((o) => ({
      id: o.id, customer: o.customer, total: o.total,
      status: t(lang, ORDER_STATUS[o.status].en, ORDER_STATUS[o.status].ar),
    }))), "text/csv;charset=utf-8");
    push({ title: t(lang, "Orders exported as CSV", "الطلبات اتصدرت CSV") });
  };
  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-2 text-xl font-black">
              <Gauge size={22} aria-hidden style={{ color: "var(--gui-brand-strong)" }} />
              {title ?? t(lang, "Dashboard", "الداشبورد")}
            </h3>
            <p className="text-sm gui-muted">
              {subtitle ?? t(lang, "Your store at a glance.", "متجرك في نظرة واحدة.")}
            </p>
          </div>
          <SegmentedControl value={period} label={t(lang, "Period", "الفترة")}
            onChange={(v) => { setPeriod(v); setSelectedDay(null); onPeriodChange?.(v); }}
            options={[
              { value: "7d", label: t(lang, "7 days", "7 أيام") },
              { value: "30d", label: t(lang, "30 days", "30 يوم") },
              { value: "90d", label: t(lang, "90 days", "90 يوم") },
            ]} />
          <Button variant="ghost" loading={refreshing} onClick={refresh}>
            <RefreshCw size={15} aria-hidden className={refreshing ? "gui-spin" : undefined} />
            {t(lang, "Refresh", "حدّث")}
          </Button>
        </div>
        {state === "success" && (
          <SuccessBanner lang={lang}>{t(lang, "Everything is up to date.", "كل حاجة محدثة.")}</SuccessBanner>
        )}
        <StateGate state={state} lang={lang} onRetry={onRetry ?? refresh}
          emptyTitle={t(lang, "No data yet", "لسه مفيش بيانات")}
          emptyHint={t(lang, "Once orders come in, your numbers will show here.", "أول ما تيجي طلبات، أرقامك هتظهر هنا.")}>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-busy={refreshing}>
            {kpis.map((k) => {
              const up = k.delta >= 0;
              return (
                <Card key={k.en} className="p-4">
                  <p className="flex items-center justify-between gap-2 text-[13px] font-bold gui-muted">
                    <span>{t(lang, k.en, k.ar)}</span>
                    <k.icon size={17} aria-hidden style={{ color: "var(--gui-brand-strong)" }} />
                  </p>
                  <p className="gui-num mt-1 break-words text-xl font-black sm:text-2xl">{k.value}</p>
                  <p className="mt-1.5 flex items-center gap-1 text-[13px] font-bold"
                    style={{ color: up ? "var(--gui-success)" : "var(--gui-danger)" }}
                    aria-label={t(lang, `${up ? "Up" : "Down"} ${Math.abs(k.delta)}% vs previous period`,
                      `${up ? "زيادة" : "نقصان"} ${fmtNum(Math.abs(k.delta), lang)}٪ عن الفترة اللي فاتت`)}>
                    {up ? <TrendingUp size={14} aria-hidden /> : <TrendingDown size={14} aria-hidden />}
                    <span className="gui-num">{fmtNum(Math.abs(k.delta), lang)}%</span>
                    <span className="font-semibold gui-muted">{t(lang, "vs before", "عن قبل كده")}</span>
                  </p>
                </Card>
              );
            })}
          </div>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <Card className="p-5">
              <h4 className="mb-1 flex items-center gap-2 font-extrabold">
                <BarChart3 size={18} aria-hidden style={{ color: "var(--gui-brand-strong)" }} />
                {t(lang, "Revenue by day", "الإيرادات باليوم")}
              </h4>
              <p className="mb-4 text-[13px] gui-muted" aria-live="polite">
                {selectedDay !== null
                  ? t(lang, `${week[selectedDay].label}: ${fmtMoney(week[selectedDay].value, lang)}`,
                      `${week[selectedDay].label}: ${fmtMoney(week[selectedDay].value, lang)}`)
                  : t(lang, "Tap a bar to see the exact amount.", "دوس على عمود عشان تشوف الرقم بالظبط.")}
              </p>
              <div className="flex h-44 items-end gap-2 sm:gap-3" role="group"
                aria-label={t(lang, "Revenue by day chart", "رسم الإيرادات باليوم")}>
                {week.map((d, i) => (
                  <button key={d.label} type="button" aria-pressed={selectedDay === i}
                    aria-label={t(lang, `${d.label}: ${fmtMoney(d.value, lang)}`, `${d.label}: ${fmtMoney(d.value, lang)}`)}
                    onClick={() => setSelectedDay(selectedDay === i ? null : i)}
                    onFocus={() => setSelectedDay(i)}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5 rounded-lg">
                    <span className="gui-num text-[11px] font-extrabold gui-muted">
                      {fmtNum(Math.round(d.value / 100) / 10, lang)}k
                    </span>
                    <span aria-hidden className="w-full max-w-12 rounded-t-xl transition-all duration-500"
                      style={{
                        height: `${Math.max((d.value / maxDay) * 68, 4)}%`,
                        background: selectedDay === i
                          ? "var(--gui-accent)"
                          : "linear-gradient(180deg,var(--gui-brand),color-mix(in srgb,var(--gui-brand) 55%,transparent))",
                      }} />
                    <span className="w-full truncate text-center text-xs font-bold gui-muted">{d.label}</span>
                  </button>
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <h4 className="mb-3 font-extrabold">{t(lang, "Today's tasks", "مهام النهاردة")}</h4>
              <div className="mb-3">
                <ProgressBar value={(tasks.filter((x) => x.done).length / tasks.length) * 100}
                  label={t(lang, "Tasks done", "المهام اللي خلصت")} />
                <p className="mt-1.5 text-[13px] gui-muted" aria-live="polite">
                  {t(lang, `${tasks.filter((x) => x.done).length} of ${tasks.length} done`,
                    `خلص ${fmtNum(tasks.filter((x) => x.done).length, lang)} من ${fmtNum(tasks.length, lang)}`)}
                </p>
              </div>
              <ul className="grid gap-1" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {tasks.map((task) => (
                  <li key={task.id}>
                    <Checkbox checked={task.done}
                      onChange={(e) => setTasks((p) => p.map((x) =>
                        x.id === task.id ? { ...x, done: e.target.checked } : x))}
                      label={<span style={task.done
                        ? { textDecoration: "line-through", color: "var(--gui-muted)" } : undefined}>
                        {t(lang, task.en, task.ar)}
                      </span>} />
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <Card className="p-5">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <h4 className="me-auto font-extrabold">{t(lang, "Recent orders", "أحدث الطلبات")}</h4>
              <div className="relative min-w-0 flex-1 sm:max-w-64">
                <Search size={16} aria-hidden className="pointer-events-none absolute inset-y-0 start-3 my-auto gui-muted" />
                <Input id={`${prefix}-search`} type="search" value={query} className="ps-9"
                  aria-label={t(lang, "Search orders", "دوّر في الطلبات")}
                  placeholder={t(lang, "Search by name or order…", "دوّر بالاسم أو رقم الطلب…")}
                  onChange={(e) => setQuery(e.target.value)} />
              </div>
              <Button variant="ghost" size="sm" onClick={exportOrders} disabled={!filtered.length}>
                <Download size={15} aria-hidden />CSV
              </Button>
            </div>
            <div className="mb-4 flex gap-2 overflow-x-auto pb-1" role="group"
              aria-label={t(lang, "Filter by status", "فلتر بالحالة")}>
              {(["all", "new", "preparing", "shipped", "delivered", "cancelled"] as const).map((s) => (
                <button key={s} type="button" className="gui-chip flex-none" data-active={statusFilter === s}
                  aria-pressed={statusFilter === s} onClick={() => setStatusFilter(s)}>
                  {s === "all" ? t(lang, "All", "الكل") : t(lang, ORDER_STATUS[s].en, ORDER_STATUS[s].ar)}
                  <span className="gui-count gui-num">
                    {fmtNum(s === "all" ? orders.length : orders.filter((o) => o.status === s).length, lang)}
                  </span>
                </button>
              ))}
            </div>
            {filtered.length === 0 ? (
              <EmptyState lang={lang} icon={<Search size={28} aria-hidden />}
                title={t(lang, "No orders match", "مفيش طلبات مطابقة")}
                hint={t(lang, "Try a different search or filter.", "جرّب بحث أو فلتر تاني.")}
                action={<Button variant="ghost" size="sm"
                  onClick={() => { setQuery(""); setStatusFilter("all"); }}>
                  {t(lang, "Clear filters", "امسح الفلاتر")}
                </Button>} />
            ) : (
              <ul className="grid gap-1" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {filtered.map((o) => (
                  <li key={o.id}>
                    <button type="button" onClick={() => onOrderSelect?.(o)}
                      aria-label={t(lang, `Order ${o.id}, ${o.customer}, ${fmtMoney(o.total, lang)}, ${ORDER_STATUS[o.status].en}`,
                        `طلب ${o.id}، ${o.customer}، ${fmtMoney(o.total, lang)}، ${ORDER_STATUS[o.status].ar}`)}
                      className="flex min-h-11 w-full items-center gap-3 rounded-[.85rem] px-3 py-2.5 text-start transition hover:bg-[var(--gui-surface-2)]">
                      <Avatar name={o.customer} size={36} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold" dir="auto">{o.customer}</span>
                        <span className="gui-num block text-[13px] gui-muted">{o.id}</span>
                      </span>
                      <span className="gui-tag flex-none" style={{ ...toneStyle(ORDER_STATUS[o.status].tone), borderColor: "transparent" }}>
                        {t(lang, ORDER_STATUS[o.status].en, ORDER_STATUS[o.status].ar)}
                      </span>
                      <strong className="gui-num flex-none">{fmtMoney(o.total, lang)}</strong>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </StateGate>
      </div>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}

/* =========================================================== ReportsOverview */

export type ReportType = "sales" | "products" | "customers";
export interface ReportRow { name: string; orders: number; revenue: number; change: number }
export interface ReportsOverviewProps extends AppSuiteCommonProps {
  rows?: ReportRow[];
  initialType?: ReportType;
  onGenerate?: (type: ReportType, from: string, to: string) => void | Promise<void>;
  onExport?: (rows: ReportRow[]) => void;
}

const DEMO_REPORTS: Record<ReportType, ReportRow[]> = {
  sales: [
    { name: "القاهرة", orders: 128, revenue: 18450, change: 14 },
    { name: "الجيزة", orders: 96, revenue: 13200, change: 9 },
    { name: "الإسكندرية", orders: 74, revenue: 9870, change: -4 },
    { name: "المنصورة", orders: 41, revenue: 5630, change: 21 },
    { name: "طنطا", orders: 33, revenue: 4210, change: 6 },
    { name: "أسيوط", orders: 27, revenue: 3380, change: -2 },
    { name: "الزقازيق", orders: 22, revenue: 2910, change: 11 },
    { name: "بنها", orders: 18, revenue: 2240, change: 3 },
    { name: "الأقصر", orders: 12, revenue: 1690, change: 17 },
    { name: "أسوان", orders: 9, revenue: 1240, change: -6 },
  ],
  products: [
    { name: "تيشيرت قطن أبيض", orders: 214, revenue: 10700, change: 18 },
    { name: "بنطلون جينز", orders: 156, revenue: 14040, change: 7 },
    { name: "هودي شتوي", orders: 98, revenue: 11760, change: 25 },
    { name: "كوتشي رياضي", orders: 87, revenue: 13050, change: -3 },
    { name: "شنطة جلد", orders: 45, revenue: 9000, change: 12 },
    { name: "نضارة شمس", orders: 63, revenue: 5040, change: 4 },
  ],
  customers: [
    { name: "عملاء جداد", orders: 96, revenue: 12480, change: 15 },
    { name: "عملاء راجعين", orders: 188, revenue: 29140, change: 10 },
    { name: "VIP", orders: 34, revenue: 15640, change: 22 },
    { name: "من واتساب", orders: 142, revenue: 19880, change: 19 },
    { name: "من الموقع", orders: 121, revenue: 16940, change: 5 },
  ],
};

export function ReportsOverview({
  state, title, subtitle, onRetry, rows, initialType = "sales", onGenerate, onExport,
  locale, lang = locale ?? "ar", dir, className,
}: ReportsOverviewProps) {
  const prefix = usePrefix();
  const today = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const [type, setType] = useState<ReportType>(initialType);
  const [from, setFrom] = useState(iso(new Date(today.getFullYear(), today.getMonth(), 1)));
  const [to, setTo] = useState(iso(today));
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: keyof ReportRow; dir: 1 | -1 }>({ key: "revenue", dir: -1 });
  const [visible, setVisible] = useState(6);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [rangeError, setRangeError] = useState<string | null>(null);
  const { toasts, push, dismiss, pause, resume } = useToasts();
  const source = rows ?? DEMO_REPORTS[type];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return source
      .filter((r) => !q || r.name.toLowerCase().includes(q))
      .sort((a, b) => {
        const av = a[sort.key], bv = b[sort.key];
        return (typeof av === "string" ? av.localeCompare(String(bv), lang) : Number(av) - Number(bv)) * sort.dir;
      });
  }, [source, query, sort, lang]);
  const totals = {
    orders: filtered.reduce((s, r) => s + r.orders, 0),
    revenue: filtered.reduce((s, r) => s + r.revenue, 0),
  };
  const avgOrder = totals.orders ? Math.round(totals.revenue / totals.orders) : 0;
  const typeMeta: Record<ReportType, { en: string; ar: string; nameEn: string; nameAr: string }> = {
    sales: { en: "Sales by city", ar: "المبيعات بالمدينة", nameEn: "City", nameAr: "المدينة" },
    products: { en: "Top products", ar: "أفضل المنتجات", nameEn: "Product", nameAr: "المنتج" },
    customers: { en: "Customers", ar: "العملاء", nameEn: "Segment", nameAr: "الشريحة" },
  };
  const generate = async () => {
    if (from > to) {
      setRangeError(t(lang, "Start date must be before end date.", "تاريخ البداية لازم يكون قبل النهاية."));
      focusField(prefix, "from");
      return;
    }
    setRangeError(null); setGenerating(true);
    try {
      await (onGenerate ? onGenerate(type, from, to) : delay(700));
      setGenerated(true); setVisible(6);
      push({ title: t(lang, "Report ready", "التقرير جاهز"),
        hint: t(lang, typeMeta[type].en, typeMeta[type].ar) });
    } catch {
      push({ title: t(lang, "Couldn't generate the report", "معرفناش نعمل التقرير"), tone: "danger" });
    } finally { setGenerating(false); }
  };
  const exportCsv = () => {
    if (onExport) { onExport(filtered); return; }
    download(`report-${type}.csv`, toCsv(filtered.map((r) => ({
      [t(lang, typeMeta[type].nameEn, typeMeta[type].nameAr)]: r.name,
      [t(lang, "Orders", "الطلبات")]: r.orders,
      [t(lang, "Revenue (EGP)", "الإيرادات (ج.م)")]: r.revenue,
      [t(lang, "Change %", "التغير ٪")]: r.change,
    }))), "text/csv;charset=utf-8");
    push({ title: t(lang, "Report exported as CSV", "التقرير اتصدر CSV") });
  };
  const sortButton = (key: keyof ReportRow, label: string) => {
    const active = sort.key === key;
    return (
      <button type="button" aria-label={t(lang,
        `Sort by ${label}${active ? (sort.dir === 1 ? ", ascending" : ", descending") : ""}`,
        `رتّب حسب ${label}${active ? (sort.dir === 1 ? "، تصاعدي" : "، تنازلي") : ""}`)}
        onClick={() => setSort((p) => p.key === key ? { key, dir: p.dir === 1 ? -1 : 1 } : { key, dir: key === "name" ? 1 : -1 })}
        className="inline-flex min-h-11 items-center gap-1 font-extrabold">
        {label}
        <span aria-hidden style={{ color: active ? "var(--gui-brand-strong)" : "var(--gui-faint)" }}>
          {active ? (sort.dir === 1 ? "↑" : "↓") : "↕"}
        </span>
      </button>
    );
  };
  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-2 text-xl font-black">
              <BarChart3 size={22} aria-hidden style={{ color: "var(--gui-brand-strong)" }} />
              {title ?? t(lang, "Reports", "التقارير")}
            </h3>
            <p className="text-sm gui-muted">
              {subtitle ?? t(lang, "Pick a report and a period, then export it.", "اختر تقرير وفترة، وبعدين صدّره.")}
            </p>
          </div>
          <Button variant="ghost" onClick={exportCsv} disabled={!filtered.length}>
            <Download size={15} aria-hidden />{t(lang, "Export CSV", "صدّر CSV")}
          </Button>
        </div>
        {state === "success" && (
          <SuccessBanner lang={lang}>{t(lang, "Latest report is ready below.", "أحدث تقرير جاهز تحت.")}</SuccessBanner>
        )}
        <Card className="p-5">
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto_auto_auto] md:items-end">
            <div>
              <p className="mb-2 text-sm font-bold" id={`${prefix}-type-label`}>
                {t(lang, "Report type", "نوع التقرير")}
              </p>
              <SegmentedControl value={type} label={t(lang, "Report type", "نوع التقرير")}
                onChange={(v) => { setType(v); setVisible(6); setGenerated(false); }}
                options={(Object.keys(typeMeta) as ReportType[]).map((v) => ({
                  value: v, label: t(lang, typeMeta[v].en, typeMeta[v].ar),
                }))} />
            </div>
            <Field label={t(lang, "From", "من")} htmlFor={`${prefix}-from`} error={rangeError ?? undefined}>
              <Input id={`${prefix}-from`} type="date" dir="ltr" value={from} max={to}
                aria-invalid={!!rangeError}
                onChange={(e) => { setFrom(e.target.value); setRangeError(null); }} />
            </Field>
            <Field label={t(lang, "To", "لحد")} htmlFor={`${prefix}-to`}>
              <Input id={`${prefix}-to`} type="date" dir="ltr" value={to} min={from}
                onChange={(e) => { setTo(e.target.value); setRangeError(null); }} />
            </Field>
            <Button loading={generating} onClick={generate}>
              <CalendarDays size={16} aria-hidden />
              {generating ? t(lang, "Generating…", "بيتعمل…") : t(lang, "Generate", "اعمل التقرير")}
            </Button>
          </div>
        </Card>
        <StateGate state={generating ? "loading" : state} lang={lang} onRetry={onRetry ?? generate}
          emptyTitle={t(lang, "No report data", "مفيش بيانات تقرير")}
          emptyHint={t(lang, "Generate a report for a period with orders.", "اعمل تقرير لفترة فيها طلبات.")}>
          <div className="grid grid-cols-3 gap-3">
            {[
              { en: "Total orders", ar: "إجمالي الطلبات", value: fmtNum(totals.orders, lang) },
              { en: "Total revenue", ar: "إجمالي الإيرادات", value: fmtMoney(totals.revenue, lang) },
              { en: "Avg. order", ar: "متوسط الطلب", value: fmtMoney(avgOrder, lang) },
            ].map((k) => (
              <Card key={k.en} className="p-4">
                <p className="text-[13px] font-bold gui-muted">{t(lang, k.en, k.ar)}</p>
                <p className="gui-num mt-1 break-words text-lg font-black sm:text-2xl">{k.value}</p>
              </Card>
            ))}
          </div>
          <Card className="p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h4 className="me-auto font-extrabold">
                {t(lang, typeMeta[type].en, typeMeta[type].ar)}
                {generated && (
                  <span className="gui-tag ms-2" role="status"
                    style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)", borderColor: "transparent" }}>
                    <Check size={13} aria-hidden />{t(lang, "Updated", "اتحدث")}
                  </span>
                )}
              </h4>
              <div className="relative min-w-0 flex-1 sm:max-w-64">
                <Search size={16} aria-hidden className="pointer-events-none absolute inset-y-0 start-3 my-auto gui-muted" />
                <Input type="search" value={query} className="ps-9"
                  aria-label={t(lang, "Search report rows", "دوّر في صفوف التقرير")}
                  placeholder={t(lang, "Search…", "دوّر…")}
                  onChange={(e) => { setQuery(e.target.value); setVisible(6); }} />
              </div>
            </div>
            {filtered.length === 0 ? (
              <EmptyState lang={lang} icon={<Search size={28} aria-hidden />}
                title={t(lang, "No rows match", "مفيش صفوف مطابقة")}
                hint={t(lang, "Try a different search.", "جرّب بحث تاني.")}
                action={<Button variant="ghost" size="sm" onClick={() => setQuery("")}>
                  {t(lang, "Clear search", "امسح البحث")}
                </Button>} />
            ) : (
              <>
                {/* Desktop table */}
                <div className="gui-scroll hidden sm:block">
                  <table className="gui-table">
                    <thead>
                      <tr>
                        <th scope="col" aria-sort={sort.key === "name" ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                          {sortButton("name", t(lang, typeMeta[type].nameEn, typeMeta[type].nameAr))}
                        </th>
                        <th scope="col" aria-sort={sort.key === "orders" ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                          {sortButton("orders", t(lang, "Orders", "الطلبات"))}
                        </th>
                        <th scope="col" aria-sort={sort.key === "revenue" ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                          {sortButton("revenue", t(lang, "Revenue", "الإيرادات"))}
                        </th>
                        <th scope="col" aria-sort={sort.key === "change" ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                          {sortButton("change", t(lang, "Change", "التغير"))}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.slice(0, visible).map((r) => (
                        <tr key={r.name}>
                          <td className="font-bold" dir="auto">{r.name}</td>
                          <td className="gui-num">{fmtNum(r.orders, lang)}</td>
                          <td className="gui-num font-bold">{fmtMoney(r.revenue, lang)}</td>
                          <td>
                            <span className="gui-tag" style={{
                              ...toneStyle(r.change >= 0 ? "success" : "danger"), borderColor: "transparent",
                            }}>
                              {r.change >= 0 ? <TrendingUp size={13} aria-hidden /> : <TrendingDown size={13} aria-hidden />}
                              <span className="gui-num">{fmtNum(Math.abs(r.change), lang)}%</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Mobile cards */}
                <ul className="grid gap-2 sm:hidden" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {filtered.slice(0, visible).map((r) => (
                    <li key={r.name} className="gui-inset grid gap-1 p-3.5">
                      <p className="flex items-center justify-between gap-2">
                        <strong dir="auto">{r.name}</strong>
                        <span className="gui-tag" style={{
                          ...toneStyle(r.change >= 0 ? "success" : "danger"), borderColor: "transparent",
                        }}>
                          <span className="gui-num">{fmtNum(Math.abs(r.change), lang)}%</span>
                        </span>
                      </p>
                      <p className="text-sm gui-muted">
                        <span className="gui-num">{fmtNum(r.orders, lang)}</span> {t(lang, "orders", "طلب")}
                        {" · "}<strong className="gui-num" style={{ color: "var(--gui-ink)" }}>{fmtMoney(r.revenue, lang)}</strong>
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <p className="text-sm gui-muted" aria-live="polite">
                    {t(lang, `Showing ${Math.min(visible, filtered.length)} of ${filtered.length}`,
                      `بيعرض ${fmtNum(Math.min(visible, filtered.length), lang)} من ${fmtNum(filtered.length, lang)}`)}
                  </p>
                  {visible < filtered.length && (
                    <Button variant="ghost" size="sm" className="ms-auto"
                      onClick={() => setVisible((v) => v + 6)}>
                      {t(lang, "Show more", "شوف أكتر")}
                    </Button>
                  )}
                </div>
              </>
            )}
          </Card>
        </StateGate>
      </div>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}

/* ========================================================= SettingsOverview */

export type SettingsSection = "profile" | "notifications" | "security" | "billing" | "danger";
export interface SettingsOverviewProps extends AppSuiteCommonProps {
  initialSection?: SettingsSection;
  onSectionChange?: (section: SettingsSection) => void;
  /** section + that section's values. Throw to show the error state. */
  onSave?: (section: SettingsSection, values: Record<string, unknown>) => void | Promise<void>;
  onDeleteAccount?: () => void | Promise<void>;
}

export function SettingsOverview({
  state, title, subtitle, onRetry, initialSection = "profile", onSectionChange, onSave, onDeleteAccount,
  locale, lang = locale ?? "ar", dir, className,
}: SettingsOverviewProps) {
  const prefix = usePrefix();
  const [section, setSection] = useState<SettingsSection>(initialSection);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { toasts, push, dismiss, pause, resume } = useToasts();
  const [profile, setProfile] = useState({
    name: t(lang, "Ahmed Samy", "أحمد سامي"), email: "ahmed@example.com",
    phone: "01001234567", city: "القاهرة", bio: "",
  });
  const [profileErrors, setProfileErrors] = useState<Errors>({});
  const [notifs, setNotifs] = useState({
    orders: true, whatsapp: true, emailDigest: false, offers: false, lowStock: true,
  });
  const [security, setSecurity] = useState({ current: "", next: "", confirm: "", twoFactor: false });
  const [securityErrors, setSecurityErrors] = useState<Errors>({});
  const [sessions, setSessions] = useState([
    { id: "s1", deviceEn: "This device · Chrome", deviceAr: "الجهاز ده · Chrome", place: "القاهرة", current: true },
    { id: "s2", deviceEn: "Android app", deviceAr: "تطبيق أندرويد", place: "الجيزة", current: false },
    { id: "s3", deviceEn: "Safari · iPhone", deviceAr: "Safari · آيفون", place: "الإسكندرية", current: false },
  ]);
  const [plan, setPlan] = useState<"starter" | "growth" | "pro">("growth");
  const [deleteText, setDeleteText] = useState("");
  const [saving, setSaving] = useState<SettingsSection | null>(null);
  const [deleted, setDeleted] = useState(false);

  const sections: Array<{ id: SettingsSection; icon: LucideIcon; en: string; ar: string }> = [
    { id: "profile", icon: UserRound, en: "Profile", ar: "الملف الشخصي" },
    { id: "notifications", icon: Bell, en: "Notifications", ar: "التنبيهات" },
    { id: "security", icon: ShieldCheck, en: "Security", ar: "الأمان" },
    { id: "billing", icon: CreditCard, en: "Billing", ar: "الفواتير والباقة" },
    { id: "danger", icon: Trash2, en: "Danger zone", ar: "منطقة الخطر" },
  ];
  const select = (s: SettingsSection) => { setSection(s); onSectionChange?.(s); };
  const onTabKey = (e: KeyboardEvent, index: number) => {
    const rtl = dir === "rtl" || (!dir && lang === "ar");
    let next: number | null = null;
    if (e.key === "ArrowDown") next = (index + 1) % sections.length;
    if (e.key === "ArrowUp") next = (index - 1 + sections.length) % sections.length;
    if (e.key === "ArrowRight") next = (index + (rtl ? -1 : 1) + sections.length) % sections.length;
    if (e.key === "ArrowLeft") next = (index + (rtl ? 1 : -1) + sections.length) % sections.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = sections.length - 1;
    if (next !== null) {
      e.preventDefault();
      select(sections[next].id);
      tabRefs.current[next]?.focus();
    }
  };
  const save = async (s: SettingsSection, values: Record<string, unknown>, doneMsg: string) => {
    setSaving(s);
    try {
      await (onSave ? onSave(s, values) : delay());
      push({ title: doneMsg });
      return true;
    } catch {
      push({ title: t(lang, "Saving failed — try again", "الحفظ فشل — حاول تاني"), tone: "danger" });
      return false;
    } finally { setSaving(null); }
  };
  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (profile.name.trim().length < 3) errs.name = t(lang, "Write your full name", "اكتب اسمك بالكامل");
    if (!isEmail(profile.email)) errs.email = t(lang, "Enter a valid email", "ادخل بريد إلكتروني صحيح");
    if (!isEgyptianPhone(profile.phone)) errs.phone = t(lang, "Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)");
    setProfileErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { focusField(prefix, `profile-${first}`); return; }
    await save("profile", { ...profile, phone: normalizePhone(profile.phone) },
      t(lang, "Profile saved", "الملف الشخصي اتحفظ"));
  };
  const saveSecurity = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (security.next || security.confirm || security.current) {
      if (!security.current) errs.current = t(lang, "Enter your current password", "ادخل كلمة السر الحالية");
      if (security.next.length < 8) errs.next = t(lang, "At least 8 characters", "8 حروف على الأقل");
      if (security.next && security.next === security.current)
        errs.next = t(lang, "New password must differ from the current one", "الجديدة لازم تختلف عن الحالية");
      if (security.confirm !== security.next) errs.confirm = t(lang, "Passwords don't match", "كلمتين السر مش زي بعض");
    }
    setSecurityErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { focusField(prefix, `security-${first}`); return; }
    const ok = await save("security",
      { twoFactor: security.twoFactor, passwordChanged: !!security.next },
      t(lang, "Security settings saved", "إعدادات الأمان اتحفظت"));
    if (ok) setSecurity((p) => ({ ...p, current: "", next: "", confirm: "" }));
  };
  const deleteWord = t(lang, "DELETE", "احذف");
  const canDelete = deleteText.trim().toUpperCase() === deleteWord.toUpperCase();
  const doDelete = async () => {
    if (!canDelete) return;
    setSaving("danger");
    try {
      await (onDeleteAccount ? onDeleteAccount() : delay());
      setDeleted(true);
    } catch {
      push({ title: t(lang, "Deletion failed — try again", "الحذف فشل — حاول تاني"), tone: "danger" });
    } finally { setSaving(null); }
  };
  const invoices = [
    { id: "INV-2026-11", dateEn: "1 Nov 2026", dateAr: "1 نوفمبر 2026", amount: 599 },
    { id: "INV-2026-10", dateEn: "1 Oct 2026", dateAr: "1 أكتوبر 2026", amount: 599 },
    { id: "INV-2026-09", dateEn: "1 Sep 2026", dateAr: "1 سبتمبر 2026", amount: 299 },
  ];
  const plans = [
    { value: "starter" as const, en: "Starter", ar: "البداية", price: 299 },
    { value: "growth" as const, en: "Growth", ar: "النمو", price: 599 },
    { value: "pro" as const, en: "Pro", ar: "الاحترافية", price: 1199 },
  ];

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <div className="grid gap-4">
        <div>
          <h3 className="flex items-center gap-2 text-xl font-black">
            <Settings2 size={22} aria-hidden style={{ color: "var(--gui-brand-strong)" }} />
            {title ?? t(lang, "Settings", "الإعدادات")}
          </h3>
          <p className="text-sm gui-muted">
            {subtitle ?? t(lang, "Profile, notifications, security and billing in one place.",
              "الملف والتنبيهات والأمان والفواتير في مكان واحد.")}
          </p>
        </div>
        {state === "success" && !deleted && (
          <SuccessBanner lang={lang}>{t(lang, "All settings are saved.", "كل الإعدادات محفوظة.")}</SuccessBanner>
        )}
        <StateGate state={state} lang={lang} onRetry={onRetry}
          emptyTitle={t(lang, "No settings yet", "لسه مفيش إعدادات")}
          emptyHint={t(lang, "Create your account first, then tune it here.", "اعمل حسابك الأول، وبعدين ظبطه هنا.")}>
          {deleted ? (
            <Card className="p-5">
              <SuccessPanel lang={lang} title={t(lang, "Account scheduled for deletion", "الحساب اتجدول للحذف")}
                hint={t(lang, "You have 30 days to change your mind by logging in again.",
                  "قدامك 30 يوم ترجع في كلامك لو سجلت دخول تاني.")}>
                <Button variant="ghost" onClick={() => { setDeleted(false); setDeleteText(""); }}>
                  <RotateCcw size={15} aria-hidden />{t(lang, "Undo (demo)", "ارجع (تجربة)")}
                </Button>
              </SuccessPanel>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-[13.5rem_minmax(0,1fr)]">
              <div role="tablist" aria-orientation="vertical"
                aria-label={t(lang, "Settings sections", "أقسام الإعدادات")}
                className="flex gap-1.5 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
                {sections.map((s, i) => {
                  const active = section === s.id;
                  const danger = s.id === "danger";
                  return (
                    <button key={s.id} type="button" role="tab"
                      id={`${prefix}-tab-${s.id}`} aria-selected={active}
                      aria-controls={`${prefix}-panel-${s.id}`}
                      tabIndex={active ? 0 : -1}
                      ref={(el) => { tabRefs.current[i] = el; }}
                      onClick={() => select(s.id)} onKeyDown={(e) => onTabKey(e, i)}
                      className="flex min-h-11 flex-none items-center gap-2.5 rounded-[.85rem] px-3.5 py-2.5 text-start text-sm font-extrabold transition md:w-full"
                      style={active
                        ? danger
                          ? { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }
                          : { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }
                        : { color: danger ? "var(--gui-danger)" : "var(--gui-muted)" }}>
                      <s.icon size={17} aria-hidden className="flex-none" />
                      {t(lang, s.en, s.ar)}
                    </button>
                  );
                })}
              </div>

              <Card className="min-w-0 p-5 sm:p-6">
                <div role="tabpanel" id={`${prefix}-panel-${section}`}
                  aria-labelledby={`${prefix}-tab-${section}`} key={section} className="gui-rise">
                  {section === "profile" && (
                    <form noValidate onSubmit={saveProfile} className="grid gap-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={profile.name || "?"} size={52} />
                        <div className="min-w-0">
                          <p className="truncate font-extrabold" dir="auto">{profile.name || "—"}</p>
                          <p className="truncate text-sm gui-muted" dir="ltr">{profile.email}</p>
                        </div>
                      </div>
                      <ErrorSummary lang={lang} prefix={`${prefix}-profile`} errors={profileErrors}
                        labels={{
                          name: t(lang, "Full name", "الاسم بالكامل"),
                          email: t(lang, "Email", "البريد الإلكتروني"),
                          phone: t(lang, "Mobile", "رقم الموبايل"),
                        }} />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label={t(lang, "Full name", "الاسم بالكامل")} required
                          htmlFor={`${prefix}-profile-name`} error={profileErrors.name}>
                          <Input id={`${prefix}-profile-name`} autoComplete="name" value={profile.name}
                            aria-invalid={!!profileErrors.name}
                            onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
                        </Field>
                        <Field label={t(lang, "Email", "البريد الإلكتروني")} required
                          htmlFor={`${prefix}-profile-email`} error={profileErrors.email}>
                          <Input id={`${prefix}-profile-email`} type="email" dir="ltr" autoComplete="email"
                            value={profile.email} aria-invalid={!!profileErrors.email}
                            onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} />
                        </Field>
                        <Field label={t(lang, "Mobile", "رقم الموبايل")} required
                          htmlFor={`${prefix}-profile-phone`} error={profileErrors.phone}>
                          <Input id={`${prefix}-profile-phone`} type="tel" dir="ltr" inputMode="tel"
                            autoComplete="tel" value={profile.phone} aria-invalid={!!profileErrors.phone}
                            onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
                        </Field>
                        <Field label={t(lang, "City", "المدينة")} htmlFor={`${prefix}-profile-city`}>
                          <Select id={`${prefix}-profile-city`} value={profile.city}
                            onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}>
                            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </Select>
                        </Field>
                      </div>
                      <Field label={t(lang, "Bio (optional)", "نبذة (اختياري)")} htmlFor={`${prefix}-profile-bio`}>
                        <Textarea id={`${prefix}-profile-bio`} rows={2} value={profile.bio}
                          onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))} />
                      </Field>
                      <div>
                        <Button type="submit" loading={saving === "profile"}>
                          <Save size={16} aria-hidden />
                          {saving === "profile" ? t(lang, "Saving…", "بيتحفظ…") : t(lang, "Save profile", "احفظ الملف")}
                        </Button>
                      </div>
                    </form>
                  )}

                  {section === "notifications" && (
                    <div className="grid gap-4">
                      <h4 className="font-extrabold">{t(lang, "What should we tell you about?", "نبلّغك بإيه؟")}</h4>
                      <div className="gui-inset grid gap-1 px-4 py-2">
                        {([
                          ["orders", "New orders", "طلبات جديدة"],
                          ["whatsapp", "WhatsApp alerts", "تنبيهات واتساب"],
                          ["lowStock", "Low-stock warnings", "تحذيرات قرب نفاد المخزون"],
                          ["emailDigest", "Weekly email digest", "ملخص أسبوعي بالإيميل"],
                          ["offers", "Offers and tips", "عروض ونصايح"],
                        ] as const).map(([key, en, ar]) => (
                          <Switch key={key} checked={notifs[key]}
                            onChange={(v) => setNotifs((p) => ({ ...p, [key]: v }))}
                            label={t(lang, en, ar)} />
                        ))}
                      </div>
                      <div>
                        <Button loading={saving === "notifications"}
                          onClick={() => save("notifications", { ...notifs },
                            t(lang, "Notification preferences saved", "تفضيلات التنبيهات اتحفظت"))}>
                          <Save size={16} aria-hidden />
                          {saving === "notifications" ? t(lang, "Saving…", "بيتحفظ…") : t(lang, "Save preferences", "احفظ التفضيلات")}
                        </Button>
                      </div>
                    </div>
                  )}

                  {section === "security" && (
                    <form noValidate onSubmit={saveSecurity} className="grid gap-4">
                      <h4 className="flex items-center gap-2 font-extrabold">
                        <KeyRound size={18} aria-hidden style={{ color: "var(--gui-brand-strong)" }} />
                        {t(lang, "Change password", "غيّر كلمة السر")}
                      </h4>
                      <ErrorSummary lang={lang} prefix={`${prefix}-security`} errors={securityErrors}
                        labels={{
                          current: t(lang, "Current password", "كلمة السر الحالية"),
                          next: t(lang, "New password", "كلمة السر الجديدة"),
                          confirm: t(lang, "Confirm", "التأكيد"),
                        }} />
                      <PasswordField lang={lang} id={`${prefix}-security-current`}
                        label={t(lang, "Current password", "كلمة السر الحالية")}
                        autoComplete="current-password" value={security.current} error={securityErrors.current}
                        onChange={(v) => setSecurity((p) => ({ ...p, current: v }))} />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <PasswordField lang={lang} id={`${prefix}-security-next`} strength
                          label={t(lang, "New password", "كلمة السر الجديدة")}
                          autoComplete="new-password" value={security.next} error={securityErrors.next}
                          onChange={(v) => setSecurity((p) => ({ ...p, next: v }))} />
                        <PasswordField lang={lang} id={`${prefix}-security-confirm`}
                          label={t(lang, "Confirm new password", "أكّد كلمة السر الجديدة")}
                          autoComplete="new-password" value={security.confirm} error={securityErrors.confirm}
                          onChange={(v) => setSecurity((p) => ({ ...p, confirm: v }))} />
                      </div>
                      <div className="gui-inset px-4 py-1">
                        <Switch checked={security.twoFactor}
                          onChange={(v) => setSecurity((p) => ({ ...p, twoFactor: v }))}
                          label={t(lang, "Two-factor authentication (WhatsApp code)",
                            "التحقق بخطوتين (كود واتساب)")} />
                      </div>
                      <div>
                        <Button type="submit" loading={saving === "security"}>
                          <ShieldCheck size={16} aria-hidden />
                          {saving === "security" ? t(lang, "Saving…", "بيتحفظ…") : t(lang, "Save security", "احفظ الأمان")}
                        </Button>
                      </div>
                      <hr className="gui-divider" />
                      <h4 className="font-extrabold">{t(lang, "Active sessions", "الجلسات الشغالة")}</h4>
                      {sessions.length === 0 ? (
                        <EmptyState lang={lang} title={t(lang, "No other sessions", "مفيش جلسات تانية")} />
                      ) : (
                        <ul className="grid gap-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                          {sessions.map((s) => (
                            <li key={s.id} className="gui-inset flex items-center gap-3 p-3.5">
                              <Phone size={18} aria-hidden className="flex-none gui-muted" />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-bold">{t(lang, s.deviceEn, s.deviceAr)}</span>
                                <span className="block text-[13px] gui-muted">{s.place}</span>
                              </span>
                              {s.current ? (
                                <span className="gui-tag flex-none"
                                  style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)", borderColor: "transparent" }}>
                                  {t(lang, "This device", "الجهاز ده")}
                                </span>
                              ) : (
                                <Button variant="danger-soft" size="sm"
                                  aria-label={t(lang, `Sign out ${s.deviceEn}`, `سجّل خروج ${s.deviceAr}`)}
                                  onClick={() => {
                                    setSessions((p) => p.filter((x) => x.id !== s.id));
                                    push({ title: t(lang, "Session signed out", "الجلسة اتقفلت") });
                                  }}>
                                  {t(lang, "Sign out", "سجّل خروج")}
                                </Button>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </form>
                  )}

                  {section === "billing" && (
                    <div className="grid gap-4">
                      <h4 className="font-extrabold">{t(lang, "Your plan", "باقتك")}</h4>
                      <div className="grid gap-2.5 sm:grid-cols-3" role="radiogroup"
                        aria-label={t(lang, "Plan", "الباقة")}>
                        {plans.map((p) => {
                          const active = plan === p.value;
                          return (
                            <button key={p.value} type="button" role="radio" aria-checked={active}
                              onClick={() => setPlan(p.value)}
                              className="grid min-h-11 gap-0.5 rounded-[.85rem] p-3.5 text-start transition"
                              style={{
                                border: `1.5px solid ${active ? "var(--gui-brand)" : "var(--gui-line)"}`,
                                background: active ? "var(--gui-brand-soft)" : "var(--gui-surface)",
                              }}>
                              <span className="flex items-center justify-between font-extrabold">
                                {t(lang, p.en, p.ar)}
                                {active && <Check size={16} aria-hidden style={{ color: "var(--gui-brand-strong)" }} />}
                              </span>
                              <span className="gui-num text-lg font-black">{fmtMoney(p.price, lang)}
                                <span className="text-[13px] font-bold gui-muted">{t(lang, "/mo", "/شهر")}</span></span>
                            </button>
                          );
                        })}
                      </div>
                      <div>
                        <Button loading={saving === "billing"}
                          onClick={() => save("billing", { plan }, t(lang, "Plan updated", "الباقة اتحدثت"))}>
                          <Save size={16} aria-hidden />
                          {saving === "billing" ? t(lang, "Saving…", "بيتحفظ…") : t(lang, "Save plan", "احفظ الباقة")}
                        </Button>
                      </div>
                      <hr className="gui-divider" />
                      <h4 className="font-extrabold">{t(lang, "Invoices", "الفواتير")}</h4>
                      <ul className="grid gap-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                        {invoices.map((inv) => (
                          <li key={inv.id} className="gui-inset flex items-center gap-3 p-3.5">
                            <FileText size={18} aria-hidden className="flex-none gui-muted" />
                            <span className="min-w-0 flex-1">
                              <span className="gui-num block text-sm font-bold">{inv.id}</span>
                              <span className="block text-[13px] gui-muted">{t(lang, inv.dateEn, inv.dateAr)}</span>
                            </span>
                            <strong className="gui-num flex-none">{fmtMoney(inv.amount, lang)}</strong>
                            <Button variant="ghost" size="sm"
                              aria-label={t(lang, `Download invoice ${inv.id}`, `نزّل فاتورة ${inv.id}`)}
                              onClick={() => {
                                download(`${inv.id}.csv`, toCsv([{
                                  invoice: inv.id, date: t(lang, inv.dateEn, inv.dateAr),
                                  amount: inv.amount, currency: "EGP",
                                }]), "text/csv;charset=utf-8");
                                push({ title: t(lang, `Invoice ${inv.id} downloaded`, `فاتورة ${inv.id} اتنزلت`) });
                              }}>
                              <Download size={15} aria-hidden />{t(lang, "Download", "نزّل")}
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {section === "danger" && (
                    <div className="grid gap-4">
                      <div className="rounded-[var(--gui-radius)] p-4"
                        style={{ border: "1.5px solid var(--gui-danger)", background: "var(--gui-danger-soft)" }}>
                        <h4 className="flex items-center gap-2 font-extrabold" style={{ color: "var(--gui-danger)" }}>
                          <AlertTriangle size={18} aria-hidden />
                          {t(lang, "Delete this account", "احذف الحساب ده")}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed">
                          {t(lang,
                            "Your store, orders and reports will be deleted after 30 days. This can't be undone after that.",
                            "متجرك وطلباتك وتقاريرك هيتحذفوا بعد 30 يوم. وبعد كده مفيش رجوع.")}
                        </p>
                      </div>
                      <Field htmlFor={`${prefix}-delete-confirm`}
                        label={t(lang, `Type ${deleteWord} to confirm`, `اكتب «${deleteWord}» للتأكيد`)}>
                        <Input id={`${prefix}-delete-confirm`} value={deleteText} autoComplete="off"
                          aria-invalid={deleteText.length > 0 && !canDelete}
                          placeholder={deleteWord}
                          onChange={(e) => setDeleteText(e.target.value)} />
                      </Field>
                      <div>
                        <Button variant="danger" disabled={!canDelete} loading={saving === "danger"}
                          onClick={doDelete}>
                          <Trash2 size={16} aria-hidden />
                          {saving === "danger" ? t(lang, "Deleting…", "بيتحذف…")
                            : t(lang, "Delete my account", "احذف حسابي")}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}
        </StateGate>
      </div>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}

/** All nine blocks, for catalogs/tests that iterate the suite. */
export const APP_SUITE_COMPONENTS = [
  "RegisterForm", "LoginForm", "MultiStepForm", "UploadForm", "PaymentForm",
  "SettingsForm", "DashboardOverview", "ReportsOverview", "SettingsOverview",
] as const;
