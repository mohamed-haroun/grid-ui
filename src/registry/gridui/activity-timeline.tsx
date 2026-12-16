/**
 * @gridui
 * name: activity-timeline
 * title: Activity timeline
 * titleAr: سجل نشاط
 * description: Day-grouped events with kind filters, relative times and a note composer. أحداث مجمعة بالأيام وفلاتر نوع وأوقات نسبية وكتابة ملحوظات.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: workflow
 * variants: grouped-by-day, filters, composer
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Banknote, CheckCircle2, MessageSquareText, PackageCheck, PencilLine,
  Send, ShieldCheck, Truck, UserRoundPlus,
} from "lucide-react";
import {
  AsyncBoundary, Avatar, Button, Card, GuiRoot, Textarea, fmtDate, fmtMoney, fmtNum,
  relTime, t, uid, type AsyncState, type GuiCommonProps,
} from "./primitives";

export type ActivityKind =
  | "created" | "paid" | "status" | "comment" | "assigned" | "shipped" | "delivered" | "approved" | "edited";
export interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  actor: string;
  title: { en: string; ar: string } | string;
  detail?: string;
  at: string; // ISO
  amount?: number;
}

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
export const DEMO_ACTIVITY: ActivityEvent[] = [
  { id: "a1", kind: "comment", actor: "سارة محمود", at: hoursAgo(0.4),
    title: { en: "left a note", ar: "كتبت ملحوظة" },
    detail: "العميل طلب التوصيل بعد الساعة 6 عشان بيكون في الشغل، ويفضّل الدفع كاش عند الاستلام." },
  { id: "a2", kind: "paid", actor: "أحمد الشاذلي", at: hoursAgo(2), amount: 2425,
    title: { en: "paid half the order", ar: "دفع نص قيمة الطلب" }, detail: "تحويل بنكي — رقم العملية 884120" },
  { id: "a3", kind: "status", actor: "كريم سامي", at: hoursAgo(5),
    title: { en: "moved the order to Processing", ar: "نقل الطلب لقيد التنفيذ" } },
  { id: "a4", kind: "assigned", actor: "نورهان خالد", at: hoursAgo(26),
    title: { en: "assigned the order to كريم سامي", ar: "عيّنت الطلب لكريم سامي" } },
  { id: "a5", kind: "approved", actor: "محمد هارون", at: hoursAgo(30),
    title: { en: "approved a 10% discount", ar: "وافق على خصم 10٪" }, detail: "عميل دائم — خامس طلب الشهر دا" },
  { id: "a6", kind: "edited", actor: "سارة محمود", at: hoursAgo(49),
    title: { en: "updated the delivery address", ar: "عدّلت عنوان التوصيل" },
    detail: "من مدينة نصر لشقة 4، عمارة 12، شارع مصطفى النحاس" },
  { id: "a7", kind: "shipped", actor: "شركة الشحن", at: hoursAgo(74),
    title: { en: "picked up the parcel", ar: "استلمت الشحنة" }, detail: "رقم التتبع EG-991204" },
  { id: "a8", kind: "created", actor: "أحمد الشاذلي", at: hoursAgo(96), amount: 4850,
    title: { en: "placed the order from the store", ar: "عمل الطلب من المتجر" } },
];

const KIND_META: Record<ActivityKind, { icon: ReactNode; color: string; bg: string; en: string; ar: string }> = {
  created: { icon: <PackageCheck size={16} aria-hidden />, color: "var(--gui-brand-strong)", bg: "var(--gui-brand-soft)", en: "Created", ar: "إنشاء" },
  paid: { icon: <Banknote size={16} aria-hidden />, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Payments", ar: "مدفوعات" },
  status: { icon: <CheckCircle2 size={16} aria-hidden />, color: "var(--gui-info)", bg: "var(--gui-info-soft)", en: "Status", ar: "حالة" },
  comment: { icon: <MessageSquareText size={16} aria-hidden />, color: "var(--gui-accent-strong)", bg: "var(--gui-accent-soft)", en: "Notes", ar: "ملحوظات" },
  assigned: { icon: <UserRoundPlus size={16} aria-hidden />, color: "#6d28d9", bg: "#ede9fe", en: "Assignment", ar: "تعيين" },
  shipped: { icon: <Truck size={16} aria-hidden />, color: "var(--gui-info)", bg: "var(--gui-info-soft)", en: "Shipping", ar: "شحن" },
  delivered: { icon: <PackageCheck size={16} aria-hidden />, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Delivered", ar: "توصيل" },
  approved: { icon: <ShieldCheck size={16} aria-hidden />, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Approvals", ar: "موافقات" },
  edited: { icon: <PencilLine size={16} aria-hidden />, color: "var(--gui-muted)", bg: "var(--gui-surface-2)", en: "Edits", ar: "تعديلات" },
};

export interface ActivityTimelineProps extends GuiCommonProps {
  events?: ActivityEvent[];
  state?: AsyncState;
  onRetry?: () => void;
  /** Show the note composer at the top. */
  composer?: boolean;
  currentUser?: string;
  onAddNote?: (text: string) => void;
  pageSize?: number;
  bare?: boolean;
}

export function ActivityTimeline({
  events: eventsProp, state = "ready", onRetry, composer = true,
  currentUser = "محمد هارون", onAddNote, pageSize = 5, bare,
  locale, lang = locale ?? "ar", dir, className,
}: ActivityTimelineProps) {
  const [events, setEvents] = useState<ActivityEvent[]>(eventsProp ?? DEMO_ACTIVITY);
  const [filter, setFilter] = useState<ActivityKind | "all">("all");
  const [shown, setShown] = useState(pageSize);
  const [note, setNote] = useState("");
  const [posting, setPosting] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const endRef = useRef<HTMLParagraphElement>(null);
  const postTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(postTimer.current), []);
  const eventsSig = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!eventsProp) return;
    const sig = eventsProp.map((e) => e.id).join(",");
    if (eventsSig.current !== undefined && eventsSig.current !== sig) setEvents(eventsProp);
    eventsSig.current = sig;
  }, [eventsProp]);

  const kinds = useMemo(() => [...new Set(events.map((e) => e.kind))], [events]);
  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => +new Date(b.at) - +new Date(a.at)), [events]);
  const filtered = filter === "all" ? sortedEvents : sortedEvents.filter((e) => e.kind === filter);
  const visible = filtered.slice(0, shown);

  const groups = useMemo(() => {
    const map = new Map<string, ActivityEvent[]>();
    for (const e of visible) {
      const day = new Date(e.at).toDateString();
      map.set(day, [...(map.get(day) ?? []), e]);
    }
    return [...map.entries()];
  }, [visible]);

  const dayLabel = (iso: string) => {
    const d = new Date(iso), today = new Date(), yesterday = new Date(Date.now() - 86400_000);
    if (d.toDateString() === today.toDateString()) return t(lang, "Today", "النهارده");
    if (d.toDateString() === yesterday.toDateString()) return t(lang, "Yesterday", "امبارح");
    return fmtDate(d, lang, { weekday: "long", day: "numeric", month: "long" });
  };

  const post = () => {
    const text = note.trim();
    if (!text || posting) return;
    setPosting(true);
    postTimer.current = setTimeout(() => {
      setEvents((p) => [{
        id: uid(), kind: "comment", actor: currentUser, at: new Date().toISOString(),
        title: { en: "left a note", ar: "كتب ملحوظة" }, detail: text,
      }, ...p]);
      setNote(""); setPosting(false); setFilter("all"); setShown(pageSize);
      setAnnouncement(t(lang, "Note posted.", "اتنشرت الملحوظة."));
      onAddNote?.(text);
    }, 450);
  };

  const content = (
    <div className="grid gap-4">
      {composer && (
        <div className="flex gap-3">
          <Avatar name={currentUser} size={38} />
          <div className="grid flex-1 gap-2">
            <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) post();
                if (e.key === "Escape") setNote("");
              }}
              placeholder={t(lang, "Write a note for the team… (Ctrl+Enter to post)",
                "اكتب ملحوظة للفريق… (Ctrl+Enter للنشر)")}
              aria-label={t(lang, "Add a note", "أضف ملحوظة")} />
            <div className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 flex-1 text-[13px] gui-faint">
                {t(lang, "Visible to everyone on this order", "ظاهرة لكل اللي شغالين على الطلب")}
              </span>
              <Button size="sm" className="ms-auto" disabled={!note.trim()} loading={posting} onClick={post}>
                <Send size={14} aria-hidden className="rtl:-scale-x-100" />
                {t(lang, "Post note", "انشر الملحوظة")}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 py-0.5 sm:flex-wrap sm:overflow-visible" role="group" aria-label={t(lang, "Filter activity", "فلتر النشاط")}>
        <button type="button" className="gui-chip flex-none" data-active={filter === "all"} aria-pressed={filter === "all"}
          onClick={() => { setFilter("all"); setShown(pageSize); }}>
          {t(lang, "All activity", "كل النشاط")}
          <span className="gui-count gui-num">{fmtNum(events.length, lang)}</span>
        </button>
        {kinds.map((k) => (
          <button key={k} type="button" className="gui-chip flex-none" data-active={filter === k} aria-pressed={filter === k}
            onClick={() => { setFilter(filter === k ? "all" : k); setShown(pageSize); }}>
            {t(lang, KIND_META[k].en, KIND_META[k].ar)}
            <span className="gui-count gui-num">{fmtNum(events.filter((e) => e.kind === k).length, lang)}</span>
          </button>
        ))}
      </div>

      <AsyncBoundary state={state} lang={lang} onRetry={onRetry}
        emptyTitle={t(lang, "No activity yet", "لسه مفيش نشاط")}
        emptyHint={t(lang, "Payments, status changes and notes will show up here.",
          "المدفوعات وتغييرات الحالة والملحوظات هتظهر هنا.")}>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm font-semibold gui-muted">
            {t(lang, "Nothing of this type yet.", "مفيش حاجة من النوع دا لسه.")}
          </p>
        ) : (
          <div className="grid gap-5">
            {groups.map(([day, dayEvents]) => (
              <section key={day} aria-label={dayLabel(dayEvents[0].at)}>
                <p className="gui-eyebrow mb-3">{dayLabel(dayEvents[0].at)}</p>
                <ol className="relative grid gap-1 ps-0" style={{ listStyle: "none", margin: 0 }}>
                  <span aria-hidden className="absolute bottom-3 top-3 w-px"
                    style={{ insetInlineStart: 27, background: "linear-gradient(var(--gui-line-strong),var(--gui-line))" }} />
                  {dayEvents.map((e, i) => {
                    const meta = KIND_META[e.kind];
                    const title = typeof e.title === "string" ? e.title : t(lang, e.title.en, e.title.ar);
                    return (
                      <li key={e.id} className="gui-rise relative flex gap-3.5 rounded-[.9rem] px-2 py-2.5 transition-colors hover:bg-[var(--gui-surface-2)]"
                        style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
                        <span className="relative z-10 grid size-10 flex-none place-items-center rounded-full"
                          style={{ background: meta.bg, color: meta.color, border: "2px solid var(--gui-surface)",
                            boxShadow: "0 4px 10px -4px rgb(23 53 44/.25)" }}>
                          {meta.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-relaxed">
                            <strong>{e.actor}</strong>{" "}
                            <span className="gui-muted">{title}</span>
                            {typeof e.amount === "number" && (
                              <strong className="gui-num ms-1.5" style={{ color: "var(--gui-success)" }}>
                                {fmtMoney(e.amount, lang)}
                              </strong>
                            )}
                          </p>
                          {e.detail && (e.kind === "comment" ? (
                            <p dir="auto" className="mt-1.5 break-words rounded-[.7rem] px-3 py-2.5 text-sm leading-[1.8]"
                              style={{ background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)" }}>
                              {e.detail}
                            </p>
                          ) : (
                            <p dir="auto" className="mt-1 break-words text-[13px] leading-relaxed gui-muted">{e.detail}</p>
                          ))}
                          <time dateTime={e.at} className="mt-1.5 block text-[13px] gui-faint"
                            title={fmtDate(e.at, lang, { dateStyle: "full", timeStyle: "short" })}>
                            {relTime(e.at, lang)}
                          </time>
                        </div>
                        <span className="mt-1 hidden flex-none sm:block"><Avatar name={e.actor} size={32} /></span>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        )}
      </AsyncBoundary>

      <p ref={endRef} tabIndex={-1} role="status" className="sr-only outline-none">{announcement}</p>
      {filtered.length > shown && (
        <Button variant="ghost" size="sm" className="justify-self-center"
          onClick={() => {
            const next = shown + pageSize;
            setShown(next);
            if (next >= filtered.length) {
              setAnnouncement(t(lang, "All activity is shown.", "كل النشاط ظاهر دلوقتي."));
              requestAnimationFrame(() => endRef.current?.focus());
            }
          }}>
          {t(lang, `Show ${Math.min(pageSize, filtered.length - shown)} more`,
            `اعرض ${fmtNum(Math.min(pageSize, filtered.length - shown), lang)} كمان`)}
        </Button>
      )}
    </div>
  );

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      {bare ? content : (
        <Card className="p-5">
          <h3 className="mb-4 font-extrabold">{t(lang, "Activity", "سجل النشاط")}</h3>
          {content}
        </Card>
      )}
    </GuiRoot>
  );
}
