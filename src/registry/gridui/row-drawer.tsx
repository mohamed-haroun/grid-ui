/**
 * @gridui
 * name: row-drawer
 * title: Row detail drawer
 * titleAr: درج تفاصيل الصف
 * description: Slide-over with status editing, payment collection, delivery info, line items and activity. درج جانبي بتعديل حالة وتحصيل دفع وبيانات توصيل ومنتجات وسجل نشاط.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: activity-timeline, primitives, resource-table, status-badge
 * categories: data
 * variants: details, items, activity
 */
import { useEffect, useRef, useState } from "react";
import {
  Banknote, Copy, MapPin, MessageCircle, Package, Phone, Printer, Truck, X,
} from "lucide-react";
import {
  Avatar, Button, Drawer, GuiRoot, IconButton, Input, SegmentedControl, Select,
  ToastStack, fmtDate, fmtMoney, fmtNum, t, useToasts, type GuiCommonProps,
} from "./primitives";
import { StatusBadge, StatusSelect, type StatusKey } from "./status-badge";
import { ActivityTimeline } from "./activity-timeline";
import { DEMO_ORDERS, type OrderRow } from "./resource-table";

export interface RowDrawerProps extends GuiCommonProps {
  row?: OrderRow;
  open?: boolean;
  onClose?: () => void;
  onStatusChange?: (status: StatusKey, row: OrderRow) => void;
  onSave?: (row: OrderRow) => void;
}

const LINE_ITEMS = [
  { name: "سماعات بلوتوث برو", sku: "AUD-220", qty: 1, price: 2450 },
  { name: "جراب حماية جلد طبيعي", sku: "ACC-118", qty: 2, price: 650 },
  { name: "شاحن سريع 65 واط", sku: "PWR-065", qty: 1, price: 1100 },
];

export function RowDrawer({
  row = DEMO_ORDERS[0], open: openProp, onClose, onStatusChange, onSave,
  locale, lang = locale ?? "ar", dir, className,
}: RowDrawerProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const open = openProp ?? innerOpen;
  const close = () => { setInnerOpen(false); onClose?.(); };
  const [tab, setTab] = useState<"details" | "items" | "activity">("details");
  const [status, setStatus] = useState<StatusKey>(row.status);
  const [city, setCity] = useState(row.city);
  const [address, setAddress] = useState("شقة 4، عمارة 12، شارع مصطفى النحاس، مدينة نصر");
  const [paid, setPaid] = useState(Math.round(row.total / 2));
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const { toasts, push, dismiss, pause, resume } = useToasts();
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(saveTimer.current), []);
  // A different row must not inherit the previous row's edits.
  useEffect(() => {
    setStatus(row.status); setCity(row.city);
    setPaid(Math.round(row.total / 2)); setConfirmDiscard(false);
    setAddress("شقة 4، عمارة 12، شارع مصطفى النحاس، مدينة نصر");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row.id]);

  const subtotal = LINE_ITEMS.reduce((s, i) => s + i.qty * i.price, 0);
  const shipping = 85;
  const remaining = Math.max(0, row.total - paid);
  const paidPct = row.total > 0 ? Math.min(100, Math.max(0, (paid / row.total) * 100)) : 0;
  const dirty = city !== row.city || status !== row.status
    || address !== "شقة 4، عمارة 12، شارع مصطفى النحاس، مدينة نصر"
    || paid !== Math.round(row.total / 2);

  const save = () => {
    setSaving(true);
    saveTimer.current = setTimeout(() => {
      setSaving(false);
      try {
        onSave?.({ ...row, city, status });
        setConfirmDiscard(false);
        push({ title: t(lang, "Changes saved", "اتحفظت التعديلات"),
          hint: t(lang, "The customer was notified on WhatsApp.", "العميل وصله إشعار على واتساب.") });
      } catch {
        push({ title: t(lang, "Save failed — try again", "الحفظ فشل — حاول تاني"), tone: "danger" });
      }
    }, 650);
  };
  const requestClose = () => {
    if (dirty && !confirmDiscard) { setConfirmDiscard(true); return; }
    setConfirmDiscard(false);
    close();
  };

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      {openProp === undefined && (
        <Button variant="soft" onClick={() => setInnerOpen(true)}>
          <Package size={16} aria-hidden />
          {t(lang, `Open ${row.id} details`, `افتح تفاصيل ${row.id}`)}
        </Button>
      )}

      <Drawer open={open} onClose={requestClose} lang={lang}
        label={t(lang, `Order ${row.id} details`, `تفاصيل الطلب ${row.id}`)}>
        {/* header */}
        <header className="sticky top-0 z-10 px-6 pb-4 pt-6"
          style={{ background: "color-mix(in srgb,var(--gui-surface) 92%,transparent)", backdropFilter: "blur(8px)",
            borderBottom: "1px solid var(--gui-line)" }}>
          <div className="flex items-start gap-3">
            <Avatar name={row.customer} size={48} />
            <div className="min-w-0 flex-1 leading-tight">
              <h2 className="truncate text-lg font-extrabold">{row.customer}</h2>
              <p className="text-sm gui-muted">
                <code dir="ltr" className="gui-num font-bold">{row.id}</code>
                {" · "}{fmtDate(row.date, lang)}{" · "}{row.channel}
              </p>
            </div>
            <StatusBadge status={status} lang={lang} pulse={status === "pending"} />
            <IconButton label={t(lang, "Close", "إغلاق")} onClick={requestClose}><X size={19} aria-hidden /></IconButton>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`tel:${row.phone.replace(/[^+\d]/g, "")}`}
              className="gui-btn gui-btn-soft gui-btn-sm min-w-40 flex-1">
              <Phone size={15} aria-hidden /><span dir="ltr" className="gui-num">{row.phone}</span>
            </a>
            <a href={`https://wa.me/20${row.phone.replace(/\D/g, "").replace(/^0/, "")}`}
              target="_blank" rel="noopener noreferrer"
              className="gui-btn gui-btn-sm min-w-32 flex-1" style={{ background: "#25d366", color: "#07331a" }}>
              <MessageCircle size={15} aria-hidden />واتساب
            </a>
            <Button size="sm" variant="ghost" onClick={() => window.print()}>
              <Printer size={15} aria-hidden />{t(lang, "Invoice", "الفاتورة")}
            </Button>
          </div>
          <div className="mt-4">
            <SegmentedControl className="flex w-full" value={tab} onChange={setTab} label={t(lang, "Drawer sections", "أقسام الدرج")}
              options={[
                { value: "details", label: t(lang, "Details", "التفاصيل") },
                { value: "items", label: `${t(lang, "Items", "المنتجات")} (${fmtNum(LINE_ITEMS.length, lang)})` },
                { value: "activity", label: t(lang, "Activity", "النشاط") },
              ]} />
          </div>
        </header>

        <div className="px-6 py-5">
          {tab === "details" && (
            <div className="grid gap-5">
              <section className="grid gap-3">
                <h3 className="gui-eyebrow">{t(lang, "Status & payment", "الحالة والدفع")}</h3>
                <div className="gui-inset grid gap-3.5 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-bold">{t(lang, "Order status", "حالة الطلب")}</span>
                    <StatusSelect lang={lang} value={status}
                      options={["new", "pending", "processing", "shipped", "delivered", "cancelled"]}
                      onChange={(s) => { setStatus(s); onStatusChange?.(s, row); }} />
                  </div>
                  <hr className="gui-divider" />
                  <div className="grid gap-1.5">
                    <p className="grid grid-cols-[1fr_auto] items-baseline gap-3 text-sm">
                      <span className="gui-muted">{t(lang, "Paid so far", "المدفوع لحد دلوقتي")}</span>
                      <strong className="gui-num">{fmtMoney(paid, lang)} / {fmtMoney(row.total, lang)}</strong>
                    </p>
                    <div className="gui-progress" role="progressbar" aria-valuenow={Math.round(paidPct)}
                      aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${Math.round(paidPct)}%`}
                      aria-label={t(lang, "Paid portion", "نسبة المدفوع")}>
                      <i style={{ width: `${paidPct}%` }} />
                    </div>
                    <p className="grid grid-cols-[1fr_auto] items-baseline gap-3 text-sm">
                      <span className="gui-muted">{t(lang, "Remaining on delivery", "الباقي عند الاستلام")}</span>
                      <strong className="gui-num" style={{ color: remaining > 0 ? "var(--gui-warning)" : "var(--gui-success)" }}>
                        {fmtMoney(remaining, lang)}
                      </strong>
                    </p>
                  </div>
                  {remaining > 0 && (
                    <Button size="sm" variant="accent" onClick={() => {
                      const before = paid;
                      setPaid(row.total);
                      push({ title: t(lang, "Marked as fully paid", "اتعلّم كمدفوع بالكامل"),
                        action: { label: t(lang, "Undo", "تراجع"), onClick: () => setPaid(before) } });
                    }}>
                      <Banknote size={15} aria-hidden />
                      {t(lang, `Collect ${fmtMoney(remaining, lang)}`, `حصّل ${fmtMoney(remaining, lang)}`)}
                    </Button>
                  )}
                </div>
              </section>

              <section className="grid gap-3">
                <h3 className="gui-eyebrow">{t(lang, "Delivery", "التوصيل")}</h3>
                <label className="grid gap-1.5 text-sm font-bold">
                  {t(lang, "City", "المدينة")}
                  <Select value={city} onChange={(e) => setCity(e.target.value)}>
                    {["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط"].map((c) =>
                      <option key={c} value={c}>{c}</option>)}
                  </Select>
                </label>
                <label className="grid gap-1.5 text-sm font-bold">
                  {t(lang, "Address", "العنوان")}
                  <Input value={address} onChange={(e) => setAddress(e.target.value)} />
                </label>
                <p className="flex items-center gap-2 rounded-[.8rem] px-3.5 py-2.5 text-sm font-semibold leading-relaxed"
                  style={{ background: "var(--gui-info-soft)", color: "var(--gui-info)" }}>
                  <Truck size={16} aria-hidden />
                  {t(lang, "Courier arrives tomorrow between 12:00 and 15:00.",
                    "المندوب هيوصل بكرة بين 12 و3 العصر.")}
                </p>
                <button type="button" className="flex min-h-11 items-center gap-1.5 justify-self-start px-1 text-sm font-extrabold"
                  style={{ color: "var(--gui-brand-strong)" }}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(`${city} — ${address}`);
                      push({ title: t(lang, "Address copied", "اتنسخ العنوان") });
                    } catch {
                      push({ title: t(lang, "Copy failed — copy it manually", "النسخ فشل — انسخه يدويًا"), tone: "danger" });
                    }
                  }}>
                  <Copy size={14} aria-hidden />{t(lang, "Copy address", "انسخ العنوان")}
                  <MapPin size={14} aria-hidden />
                </button>
              </section>

              <section className="grid gap-2 text-sm">
                <h3 className="gui-eyebrow">{t(lang, "Summary", "الملخص")}</h3>
                {[
                  [t(lang, "Subtotal", "المجموع الفرعي"), fmtMoney(subtotal, lang)],
                  [t(lang, "Shipping", "الشحن"), fmtMoney(shipping, lang)],
                  [t(lang, "Discount (10%)", "خصم (10٪)"), `− ${fmtMoney(subtotal + shipping - row.total, lang)}`],
                ].map(([k, v]) => (
                  <p key={k} className="grid grid-cols-[1fr_auto] items-baseline gap-3">
                    <span className="gui-muted">{k}</span><span className="gui-num text-end font-semibold">{v}</span>
                  </p>
                ))}
                <hr className="gui-divider" />
                <p className="grid grid-cols-[1fr_auto] items-baseline gap-3 text-base font-extrabold">
                  <span>{t(lang, "Total", "الإجمالي")}</span>
                  <span className="gui-num text-end text-lg">{fmtMoney(row.total, lang)}</span>
                </p>
              </section>
            </div>
          )}

          {tab === "items" && (
            <ul className="grid gap-2.5" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {LINE_ITEMS.map((item) => (
                <li key={item.sku} className="gui-inset flex items-center gap-3.5 p-3.5">
                  <span className="grid size-12 flex-none place-items-center rounded-[.8rem]"
                    style={{ background: "var(--gui-accent-soft)", color: "var(--gui-accent-strong)" }}>
                    <Package size={21} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <strong className="block truncate text-sm">{item.name}</strong>
                    <span className="text-[13px] gui-muted">
                      <code dir="ltr" className="gui-num">{item.sku}</code> · <span className="gui-num">{fmtMoney(item.price, lang)} × {fmtNum(item.qty, lang)}</span>
                    </span>
                  </span>
                  <strong className="gui-num">{fmtMoney(item.price * item.qty, lang)}</strong>
                </li>
              ))}
              <li className="grid grid-cols-[1fr_auto] items-baseline gap-3 px-1 pt-1 text-sm">
                <span className="gui-muted">{t(lang, "Items subtotal", "مجموع المنتجات")}</span>
                <strong className="gui-num">{fmtMoney(subtotal, lang)}</strong>
              </li>
            </ul>
          )}

          {tab === "activity" && <ActivityTimeline lang={lang} bare pageSize={4} />}
        </div>

        {confirmDiscard && (
          <p role="alert" className="gui-pop mx-6 mb-3 flex flex-wrap items-center gap-2 rounded-[.8rem] px-3.5 py-2.5 text-sm font-bold leading-relaxed"
            style={{ background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
            {t(lang, "You have unsaved changes. Close and lose them?",
              "عندك تعديلات لسه ما اتحفظتش. تقفل وتضيع؟")}
            <button type="button" className="min-h-11 px-1 font-extrabold underline"
              onClick={() => { setConfirmDiscard(false); close(); }}>
              {t(lang, "Discard", "ارميها")}
            </button>
            <button type="button" className="min-h-11 px-1 font-extrabold underline"
              onClick={() => setConfirmDiscard(false)}>
              {t(lang, "Keep editing", "كمّل تعديل")}
            </button>
          </p>
        )}
        <footer className="sticky bottom-0 flex gap-2 px-6 py-4"
          style={{ background: "color-mix(in srgb,var(--gui-surface) 94%,transparent)", backdropFilter: "blur(8px)",
            borderTop: "1px solid var(--gui-line)" }}>
          <Button variant="ghost" className="flex-1" onClick={requestClose}>{t(lang, "Close", "إغلاق")}</Button>
          <Button className="flex-[2]" loading={saving} disabled={!dirty && !saving} onClick={save}>
            {dirty ? t(lang, "Save changes", "احفظ التعديلات") : t(lang, "No changes", "مفيش تعديلات")}
          </Button>
        </footer>
      </Drawer>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}
