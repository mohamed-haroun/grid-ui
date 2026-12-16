/**
 * @gridui
 * name: settings-billing
 * title: Settings & billing
 * titleAr: إعدادات وفوترة
 * description: Plans with monthly/yearly pricing, seat maths, usage meters, card form and invoices. خطط بأسعار شهرية وسنوية وحساب مقاعد وعدّادات استخدام وبطاقة وفواتير.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: confirm-action, primitives
 * categories: pages
 * variants: plans, usage, invoices, cancel-flow
 */
import { useMemo, useState } from "react";
import {
  BadgeCheck, Check, CreditCard, Crown, Download, Minus, Plus, ReceiptText, Sparkles,
} from "lucide-react";
import {
  Button, Card, Field, GuiRoot, Input, ProgressBar, SegmentedControl, Switch, ToastStack,
  cn, fmtDate, fmtMoney, fmtNum, t, useToasts, type GuiCommonProps,
} from "./primitives";
import { ConfirmAction } from "./confirm-action";

export interface BillingPlan {
  key: string;
  name: { en: string; ar: string };
  tagline: { en: string; ar: string };
  monthly: number; // EGP
  features: Array<{ en: string; ar: string }>;
  popular?: boolean;
}
export const BILLING_PLANS: BillingPlan[] = [
  { key: "starter", name: { en: "Starter", ar: "البداية" }, monthly: 399,
    tagline: { en: "For a single shop getting organised", ar: "لمحل واحد بيتنظم" },
    features: [
      { en: "300 orders / month", ar: "٣٠٠ طلب شهريًا" },
      { en: "2 team seats", ar: "مقعدين للفريق" },
      { en: "WhatsApp confirmations", ar: "تأكيدات واتساب" },
      { en: "Basic reports", ar: "تقارير أساسية" },
    ] },
  { key: "growth", name: { en: "Growth", ar: "النمو" }, monthly: 899, popular: true,
    tagline: { en: "For stores that live on repeat orders", ar: "لمتاجر عايشة على الطلبات المتكررة" },
    features: [
      { en: "2,000 orders / month", ar: "٢٠٠٠ طلب شهريًا" },
      { en: "8 team seats", ar: "٨ مقاعد للفريق" },
      { en: "Approvals & permissions", ar: "موافقات وصلاحيات" },
      { en: "Import / export + saved views", ar: "استيراد وتصدير وعروض محفوظة" },
      { en: "Profit reports", ar: "تقارير أرباح" },
    ] },
  { key: "pro", name: { en: "Pro", ar: "الاحترافية" }, monthly: 1799,
    tagline: { en: "Multi-branch, no ceilings", ar: "فروع متعددة، من غير سقف" },
    features: [
      { en: "Unlimited orders", ar: "طلبات غير محدودة" },
      { en: "Unlimited seats & branches", ar: "مقاعد وفروع غير محدودة" },
      { en: "API + webhooks", ar: "API وwebhooks" },
      { en: "Priority Arabic support", ar: "دعم عربي أولوية" },
    ] },
];

const INVOICES = [
  { id: "INV-2026-118", date: "2026-12-01", amount: 899, status: "paid" },
  { id: "INV-2026-104", date: "2026-11-01", amount: 899, status: "paid" },
  { id: "INV-2026-091", date: "2026-10-01", amount: 399, status: "paid" },
  { id: "INV-2026-077", date: "2026-09-01", amount: 399, status: "paid" },
];

export interface SettingsBillingProps extends GuiCommonProps {
  currentPlan?: string;
  onPlanChange?: (plan: string, cycle: "monthly" | "yearly", seats: number) => void;
}

export function SettingsBilling({
  currentPlan = "growth", onPlanChange, locale, lang = locale ?? "ar", dir, className,
}: SettingsBillingProps) {
  const [plan, setPlan] = useState(currentPlan);
  const [cycle, setCycle] = useState<"monthly" | "yearly">("monthly");
  const [seats, setSeats] = useState(5);
  const [autoRenew, setAutoRenew] = useState(true);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [cardSaved, setCardSaved] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const { toasts, push, dismiss } = useToasts();

  const priceOf = (p: BillingPlan) => cycle === "yearly" ? Math.round(p.monthly * 10) : p.monthly;
  const selected = BILLING_PLANS.find((p) => p.key === plan)!;
  const extraSeats = Math.max(0, seats - (plan === "starter" ? 2 : plan === "growth" ? 8 : 99));
  const seatCost = extraSeats * 79 * (cycle === "yearly" ? 10 : 1);
  const total = priceOf(selected) + seatCost;

  const cardDigits = card.number.replace(/\D/g, "");
  const cardBrand = cardDigits.startsWith("4") ? "Visa" : cardDigits.startsWith("5") ? "Mastercard"
    : cardDigits.startsWith("5078") || cardDigits.startsWith("639") ? "Meeza" : null;
  const cardValid = cardDigits.length >= 15 && /^\d{2}\/\d{2}$/.test(card.expiry) && card.cvc.length >= 3;

  const usage = useMemo(() => [
    { en: "Orders this month", ar: "طلبات الشهر دا", used: 1472, limit: plan === "starter" ? 300 : plan === "growth" ? 2000 : 10000 },
    { en: "Team seats", ar: "مقاعد الفريق", used: seats, limit: plan === "starter" ? 2 : plan === "growth" ? 8 : 50 },
    { en: "WhatsApp messages", ar: "رسائل واتساب", used: 3860, limit: 5000 },
  ], [plan, seats]);

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <div className="grid gap-5">
        {/* current plan + usage */}
        <Card className="overflow-hidden">
          <div className="p-5 sm:p-6" style={{ background: "linear-gradient(135deg,var(--gui-brand-strong),var(--gui-brand) 55%,color-mix(in srgb,var(--gui-brand) 60%,var(--gui-accent)))", color: "#fff" }}>
            <div className="flex flex-wrap items-start gap-4">
              <div className="me-auto">
                <p className="flex items-center gap-2 text-sm font-bold opacity-85">
                  <Crown size={16} aria-hidden />{t(lang, "Current plan", "الخطة الحالية")}
                </p>
                <h3 className="mt-1 text-2xl font-black">
                  {t(lang, selected.name.en, selected.name.ar)}
                  <span className="gui-num ms-2 text-base font-bold opacity-85">
                    {fmtMoney(priceOf(selected), lang)}/{cycle === "yearly" ? t(lang, "year", "سنة") : t(lang, "month", "شهر")}
                  </span>
                </h3>
                <p className="mt-1 text-sm opacity-85">
                  {cancelled
                    ? t(lang, "Cancels on 1 Jan 2027 — you keep access until then.",
                        "هيتلغي ١ يناير ٢٠٢٧ — وصولك شغال لحد وقتها.")
                    : t(lang, "Renews 1 Jan 2027 · Visa •••• 4242", "بيتجدد ١ يناير ٢٠٢٧ · Visa •••• 4242")}
                </p>
              </div>
              <label className="flex items-center gap-2.5 rounded-full px-3.5 py-2 text-sm font-bold"
                style={{ background: "rgb(255 255 255/.16)" }}>
                {t(lang, "Auto-renew", "تجديد تلقائي")}
                <Switch checked={autoRenew && !cancelled}
                  onChange={(v) => { setAutoRenew(v); if (v) setCancelled(false); }} />
              </label>
            </div>
          </div>
          <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
            {usage.map((u) => {
              const pct = Math.min(100, (u.used / u.limit) * 100);
              const danger = pct > 90;
              return (
                <div key={u.en} className="grid gap-1.5">
                  <p className="flex justify-between text-[13px] font-bold">
                    <span className="gui-muted">{t(lang, u.en, u.ar)}</span>
                    <span className="gui-num" style={{ color: danger ? "var(--gui-danger)" : undefined }}>
                      {fmtNum(u.used, lang)} / {fmtNum(u.limit, lang)}
                    </span>
                  </p>
                  <ProgressBar value={pct} label={t(lang, u.en, u.ar)}
                    tone={danger ? "var(--gui-danger)" : pct > 70 ? "var(--gui-accent)" : undefined} />
                  {danger && (
                    <p className="text-xs font-bold" style={{ color: "var(--gui-danger)" }}>
                      {t(lang, "Almost at the limit — consider upgrading.", "قربت من الحد — فكّر ترقّي.")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* plans */}
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="me-auto font-extrabold">{t(lang, "Change plan", "غيّر الخطة")}</h3>
            <SegmentedControl value={cycle} onChange={setCycle}
              label={t(lang, "Billing cycle", "دورة الفوترة")}
              options={[
                { value: "monthly", label: t(lang, "Monthly", "شهري") },
                { value: "yearly", label: (
                  <span className="inline-flex items-center gap-1.5">
                    {t(lang, "Yearly", "سنوي")}
                    <span className="rounded-full px-1.5 py-0.5 text-[10px] font-black"
                      style={{ background: "var(--gui-accent-soft)", color: "var(--gui-warning)" }}>
                      {t(lang, "2 months free", "شهرين هدية")}
                    </span>
                  </span>) },
              ]} />
          </div>
          <div className="grid gap-3.5 md:grid-cols-3">
            {BILLING_PLANS.map((p) => {
              const active = plan === p.key;
              return (
                <article key={p.key}
                  className={cn("gui-card relative grid content-start gap-3 p-5 transition-all hover:-translate-y-1")}
                  style={active
                    ? { border: "2px solid var(--gui-brand)", boxShadow: "0 18px 36px -18px var(--gui-brand)" }
                    : undefined}>
                  {p.popular && (
                    <span className="absolute -top-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-black"
                      style={{ insetInlineStart: "1.25rem", background: "var(--gui-accent)", color: "var(--gui-accent-ink)",
                        boxShadow: "0 6px 14px -6px var(--gui-accent)" }}>
                      <Sparkles size={12} aria-hidden />{t(lang, "Most popular", "الأكثر اختيارًا")}
                    </span>
                  )}
                  <div>
                    <h4 className="font-extrabold">{t(lang, p.name.en, p.name.ar)}</h4>
                    <p className="text-[13px] gui-muted">{t(lang, p.tagline.en, p.tagline.ar)}</p>
                  </div>
                  <p className="flex items-end gap-1.5">
                    <strong className="gui-num text-3xl font-black">{fmtMoney(priceOf(p), lang)}</strong>
                    <span className="pb-1 text-[13px] gui-muted">
                      /{cycle === "yearly" ? t(lang, "year", "سنة") : t(lang, "month", "شهر")}
                    </span>
                  </p>
                  {cycle === "yearly" && (
                    <p className="-mt-2 text-xs font-bold" style={{ color: "var(--gui-success)" }}>
                      {t(lang, `Save ${fmtMoney(p.monthly * 2, lang)} a year`, `وفّر ${fmtMoney(p.monthly * 2, lang)} في السنة`)}
                    </p>
                  )}
                  <ul className="grid gap-1.5 text-sm" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                    {p.features.map((f) => (
                      <li key={f.en} className="flex items-start gap-2">
                        <Check size={15} aria-hidden className="mt-0.5 flex-none" style={{ color: "var(--gui-brand)" }} />
                        {t(lang, f.en, f.ar)}
                      </li>
                    ))}
                  </ul>
                  <Button variant={active ? "soft" : p.popular ? "accent" : "ghost"} className="mt-1 w-full"
                    disabled={active}
                    onClick={() => {
                      setPlan(p.key); setCancelled(false);
                      onPlanChange?.(p.key, cycle, seats);
                      push({ title: t(lang, `Switched to ${p.name.en}`, `اتحوّلت لخطة ${p.name.ar}`),
                        hint: t(lang, "Prorated difference applied to next invoice.",
                          "الفرق اتحسب تناسبيًا وهيظهر في الفاتورة الجاية.") });
                    }}>
                    {active
                      ? <><BadgeCheck size={16} aria-hidden />{t(lang, "Current plan", "الخطة الحالية")}</>
                      : t(lang, `Switch to ${p.name.en}`, `حوّل لـ${p.name.ar}`)}
                  </Button>
                </article>
              );
            })}
          </div>

          <Card className="flex flex-wrap items-center gap-4 p-5">
            <div className="me-auto">
              <h4 className="font-extrabold">{t(lang, "Team seats", "مقاعد الفريق")}</h4>
              <p className="text-[13px] gui-muted">
                {extraSeats > 0
                  ? t(lang, `${extraSeats} extra seat(s) × 79 EGP = ${fmtMoney(seatCost, lang)}`,
                      `${fmtNum(extraSeats, lang)} مقعد إضافي × ٧٩ ج.م = ${fmtMoney(seatCost, lang)}`)
                  : t(lang, "Included in your plan.", "ضمن خطتك.")}
              </p>
            </div>
            <div className="flex items-center gap-2" role="group" aria-label={t(lang, "Seats", "المقاعد")}>
              <Button variant="ghost" size="sm" aria-label={t(lang, "Remove a seat", "قلّل مقعد")}
                disabled={seats <= 1} onClick={() => setSeats((s) => Math.max(1, s - 1))}>
                <Minus size={15} aria-hidden />
              </Button>
              <strong className="gui-num w-10 text-center text-lg">{fmtNum(seats, lang)}</strong>
              <Button variant="ghost" size="sm" aria-label={t(lang, "Add a seat", "زوّد مقعد")}
                onClick={() => setSeats((s) => s + 1)}>
                <Plus size={15} aria-hidden />
              </Button>
            </div>
            <p className="text-sm">
              {t(lang, "Total:", "الإجمالي:")}{" "}
              <strong className="gui-num text-lg">{fmtMoney(total, lang)}</strong>
              <span className="gui-muted">/{cycle === "yearly" ? t(lang, "year", "سنة") : t(lang, "month", "شهر")}</span>
            </p>
          </Card>
        </div>

        {/* payment method + invoices */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="grid content-start gap-4 p-5">
            <h3 className="flex items-center gap-2 font-extrabold">
              <CreditCard size={18} aria-hidden style={{ color: "var(--gui-brand)" }} />
              {t(lang, "Payment method", "وسيلة الدفع")}
              {cardBrand && <span className="gui-tag">{cardBrand}</span>}
            </h3>
            <Field label={t(lang, "Card number", "رقم البطاقة")} htmlFor="gui-card-number">
              <Input id="gui-card-number" dir="ltr" inputMode="numeric" autoComplete="cc-number"
                value={card.number} placeholder="4242 4242 4242 4242"
                onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, "").slice(0, 16);
                  setCard((c) => ({ ...c, number: d.replace(/(\d{4})(?=\d)/g, "$1 ") }));
                  setCardSaved(false);
                }} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t(lang, "Expiry (MM/YY)", "الانتهاء (شهر/سنة)")} htmlFor="gui-card-expiry">
                <Input id="gui-card-expiry" dir="ltr" inputMode="numeric" autoComplete="cc-exp"
                  value={card.expiry} placeholder="12/28"
                  onChange={(e) => {
                    let d = e.target.value.replace(/\D/g, "").slice(0, 4);
                    if (d.length > 2) d = `${d.slice(0, 2)}/${d.slice(2)}`;
                    setCard((c) => ({ ...c, expiry: d })); setCardSaved(false);
                  }} />
              </Field>
              <Field label="CVC" htmlFor="gui-card-cvc">
                <Input id="gui-card-cvc" dir="ltr" inputMode="numeric" autoComplete="cc-csc"
                  value={card.cvc} placeholder="123" maxLength={4}
                  onChange={(e) => { setCard((c) => ({ ...c, cvc: e.target.value.replace(/\D/g, "") })); setCardSaved(false); }} />
              </Field>
            </div>
            <p className="text-xs gui-muted">
              {t(lang, "Meeza, Visa and Mastercard accepted. Card data never touches our servers.",
                "بنقبل ميزة وVisa وMastercard. بيانات البطاقة مش بتعدي على سيرفراتنا.")}
            </p>
            <Button disabled={!cardValid || cardSaved}
              onClick={() => { setCardSaved(true); push({ title: t(lang, "Card updated", "اتحدّثت البطاقة") }); }}>
              {cardSaved
                ? <><Check size={16} aria-hidden />{t(lang, "Saved", "اتحفظت")}</>
                : t(lang, "Save card", "احفظ البطاقة")}
            </Button>
          </Card>

          <Card className="grid content-start gap-3 p-5">
            <h3 className="flex items-center gap-2 font-extrabold">
              <ReceiptText size={18} aria-hidden style={{ color: "var(--gui-brand)" }} />
              {t(lang, "Invoices", "الفواتير")}
            </h3>
            <ul className="grid" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {INVOICES.map((inv) => (
                <li key={inv.id} className="flex items-center gap-3 border-b py-3 last:border-0"
                  style={{ borderColor: "var(--gui-line)" }}>
                  <span className="grid flex-1 leading-tight">
                    <code dir="ltr" className="text-sm font-extrabold" style={{ textAlign: lang === "ar" ? "right" : "left" }}>{inv.id}</code>
                    <span className="text-xs gui-muted">{fmtDate(inv.date, lang)}</span>
                  </span>
                  <strong className="gui-num">{fmtMoney(inv.amount, lang)}</strong>
                  <span className="rounded-full px-2 py-0.5 text-[11px] font-extrabold"
                    style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }}>
                    {t(lang, "Paid", "مدفوعة")}
                  </span>
                  <button type="button" className="gui-icon-btn"
                    aria-label={t(lang, `Download ${inv.id}`, `نزّل ${inv.id}`)}
                    onClick={() => push({ title: t(lang, `Downloading ${inv.id}…`, `بينزّل ${inv.id}…`), tone: "info" })}>
                    <Download size={16} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            {!cancelled && (
              <ConfirmAction lang={lang} variant="inline" tone="warning"
                title={t(lang, "Cancel your subscription?", "تلغي اشتراكك؟")}
                description={t(lang,
                  "You'll keep full access until 1 Jan 2027, then the workspace becomes read-only. Your data stays exportable for 90 days.",
                  "هتفضل بكامل الصلاحيات لحد ١ يناير ٢٠٢٧، وبعدها مساحة العمل هتبقى للقراءة بس. بياناتك قابلة للتصدير ٩٠ يوم.")}
                consequences={[
                  t(lang, "WhatsApp confirmations stop at period end", "تأكيدات واتساب هتقف مع نهاية الفترة"),
                  t(lang, "Team seats are released", "مقاعد الفريق هتتحرر"),
                ]}
                confirmLabel={t(lang, "Yes, cancel at period end", "أيوه، إلغاء مع نهاية الفترة")}
                cancelLabel={t(lang, "Keep my plan", "خلّي خطتي")}
                trigger={(
                  <Button variant="quiet" size="sm" style={{ color: "var(--gui-danger)" }}>
                    {t(lang, "Cancel subscription", "إلغاء الاشتراك")}
                  </Button>
                )}
                onConfirm={() => { setCancelled(true); setAutoRenew(false); }} />
            )}
          </Card>
        </div>
      </div>
      <ToastStack toasts={toasts} onDismiss={dismiss} lang={lang} />
    </GuiRoot>
  );
}
