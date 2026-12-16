/**
 * @gridui
 * name: approval-queue
 * title: Approval queue
 * titleAr: قائمة موافقات
 * description: Triage queue with urgent tab, bulk approve, progress and J/K/A/R keyboard flow. قائمة فرز بتبويب عاجل وموافقة جماعية وتقدم وتنقل بالكيبورد.
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: approval-card, primitives
 * categories: workflow
 * variants: tabs, bulk-approve, keyboard
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCheck, Inbox, PartyPopper, ShieldCheck } from "lucide-react";
import {
  AsyncBoundary, Button, Card, Checkbox, EmptyState, GuiRoot, ProgressBar, ToastStack,
  fmtNum, t, useToasts, type AsyncState, type GuiCommonProps,
} from "./primitives";
import { ApprovalCard, DEMO_APPROVAL, type ApprovalDecision, type ApprovalRequest } from "./approval-card";

const ago = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
export const DEMO_QUEUE: ApprovalRequest[] = [
  DEMO_APPROVAL,
  { id: "APR-220", requester: "كريم سامي", role: "مسؤول مخزن", slaHoursLeft: 1.4, priority: "urgent",
    title: { en: "Write off 14 damaged units (SKU AUD-220)", ar: "إعدام ١٤ وحدة تالفة (AUD-220)" },
    reason: "وصلت الشحنة مكسورة من شركة الشحن، وصور التلف مرفقة. محتاجين قرار النهارده عشان نقفل الجرد.",
    amount: 19600, requestedAt: ago(6.6),
    changes: [{ field: "مخزون AUD-220", from: "٨٦ وحدة", to: "٧٢ وحدة" }] },
  { id: "APR-219", requester: "نورهان خالد", role: "محاسبة", slaHoursLeft: 19, priority: "normal",
    title: { en: "Refund order ORD-1039 to the customer wallet", ar: "رد قيمة طلب ORD-1039 لمحفظة العميل" },
    reason: "الطلب اتأخر ٤ أيام عن ميعاده والعميل طلب الإلغاء. الرد للمحفظة أسرع من التحويل البنكي.",
    amount: 640, requestedAt: ago(1.1) },
  { id: "APR-218", requester: "أحمد الشاذلي", role: "مشرف مبيعات", slaHoursLeft: 30, priority: "normal",
    title: { en: "Raise Sara's discount limit to 15%", ar: "رفع حد خصم سارة لـ١٥٪" },
    reason: "سارة قفلت ٣ صفقات كبيرة الشهر دا من غير ما تتجاوز حدها الحالي. الرفع هيقلل طلبات الموافقة المتكررة.",
    requestedAt: ago(0.5),
    changes: [{ field: "حد الخصم", from: "١٠٪", to: "١٥٪" }] },
];

export interface ApprovalQueueProps extends GuiCommonProps {
  requests?: ApprovalRequest[];
  state?: AsyncState;
  onRetry?: () => void;
  onDecide?: (id: string, decision: ApprovalDecision, comment?: string) => void;
}

type Tab = "pending" | "urgent" | "done";

export function ApprovalQueue({
  requests = DEMO_QUEUE, state = "ready", onRetry, onDecide,
  locale, lang = locale ?? "ar", dir, className,
}: ApprovalQueueProps) {
  const [decided, setDecided] = useState<Map<string, ApprovalDecision>>(new Map());
  const [tab, setTab] = useState<Tab>("pending");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [focusIdx, setFocusIdx] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const { toasts, push, dismiss } = useToasts();

  const pending = requests.filter((r) => !decided.has(r.id));
  const urgent = pending.filter((r) => r.priority === "urgent" || r.slaHoursLeft < 2);
  const done = requests.filter((r) => decided.has(r.id));
  const visible = tab === "pending" ? pending : tab === "urgent" ? urgent : done;
  const progress = requests.length ? (done.length / requests.length) * 100 : 100;

  const decide = (id: string, decision: ApprovalDecision, comment?: string) => {
    setDecided((p) => new Map(p).set(id, decision));
    setSelected((p) => { const n = new Set(p); n.delete(id); return n; });
    onDecide?.(id, decision, comment);
  };

  const bulkApprove = () => {
    const ids = [...selected];
    setDecided((p) => { const n = new Map(p); ids.forEach((id) => n.set(id, "approved")); return n; });
    ids.forEach((id) => onDecide?.(id, "approved"));
    setSelected(new Set());
    push({ title: t(lang, `Approved ${ids.length} requests`, `اتّوافق على ${fmtNum(ids.length, lang)} طلب`),
      action: { label: t(lang, "Undo", "تراجع"), onClick: () =>
        setDecided((p) => { const n = new Map(p); ids.forEach((id) => n.delete(id)); return n; }) } });
  };

  /* Keyboard: j/k move · a approve · r reject (when not typing) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;
      if (e.key === "j") setFocusIdx((i) => Math.min(visible.length - 1, i + 1));
      else if (e.key === "k") setFocusIdx((i) => Math.max(0, i - 1));
      else if ((e.key === "a" || e.key === "r") && visible[focusIdx] && tab !== "done") {
        decide(visible[focusIdx].id, e.key === "a" ? "approved" : "rejected");
        push({ title: e.key === "a" ? t(lang, "Approved (keyboard)", "اتّوافق (بالكيبورد)")
          : t(lang, "Rejected (keyboard)", "اترفض (بالكيبورد)"), tone: e.key === "a" ? "success" : "danger" });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, focusIdx, tab, lang]);

  const firstFocusRender = useRef(true);
  useEffect(() => {
    // Mounting a preview must never scroll the host page to the queue.
    if (firstFocusRender.current) { firstFocusRender.current = false; return; }
    listRef.current?.children[focusIdx]?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
  }, [focusIdx]);

  const tabs: Array<{ key: Tab; en: string; ar: string; count: number }> = useMemo(() => [
    { key: "pending", en: "Pending", ar: "قيد الانتظار", count: pending.length },
    { key: "urgent", en: "Urgent / SLA risk", ar: "عاجل / قرب يفوت", count: urgent.length },
    { key: "done", en: "Decided", ar: "اتحسمت", count: done.length },
  ], [pending.length, urgent.length, done.length]);

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <div className="grid gap-4">
        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl"
              style={{ background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }}>
              <ShieldCheck size={21} aria-hidden />
            </span>
            <div className="me-auto leading-tight">
              <h3 className="font-extrabold">{t(lang, "Approval queue", "قائمة الموافقات")}</h3>
              <p className="text-[13px] gui-muted">
                {pending.length === 0
                  ? t(lang, "All clear — nothing waiting on you.", "كله تمام — مفيش حاجة مستنياك.")
                  : t(lang, `${pending.length} waiting · oldest ${Math.max(...pending.map((r) => (Date.now() - new Date(r.requestedAt).getTime()) / 3600_000)).toFixed(1)}h`,
                      `${fmtNum(pending.length, lang)} في الانتظار · أقدمها من ${fmtNum(Math.round(Math.max(...pending.map((r) => (Date.now() - new Date(r.requestedAt).getTime()) / 3600_000)) * 10) / 10, lang)} ساعة`)}
              </p>
            </div>
            <span className="hidden items-center gap-1.5 text-xs gui-muted md:flex">
              <span className="gui-kbd">J</span><span className="gui-kbd">K</span>
              {t(lang, "move", "تنقّل")}
              <span className="gui-kbd">A</span>{t(lang, "approve", "موافقة")}
              <span className="gui-kbd">R</span>{t(lang, "reject", "رفض")}
            </span>
          </div>
          <div className="mt-4 grid gap-1.5">
            <p className="flex justify-between text-xs font-bold gui-muted">
              <span>{t(lang, "Today's progress", "تقدم النهارده")}</span>
              <span className="gui-num">{fmtNum(done.length, lang)}/{fmtNum(requests.length, lang)}</span>
            </p>
            <ProgressBar value={progress} label={t(lang, "Approval progress", "تقدم الموافقات")} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2" role="tablist"
            aria-label={t(lang, "Queue filters", "فلاتر القائمة")}>
            {tabs.map((item) => (
              <button key={item.key} type="button" role="tab" aria-selected={tab === item.key}
                className="gui-chip" data-active={tab === item.key}
                onClick={() => { setTab(item.key); setFocusIdx(0); }}>
                {t(lang, item.en, item.ar)}
                <span className="gui-count gui-num">{fmtNum(item.count, lang)}</span>
              </button>
            ))}
            {selected.size > 0 && (
              <Button size="sm" className="ms-auto gui-pop" onClick={bulkApprove}>
                <CheckCheck size={16} aria-hidden />
                {t(lang, `Approve ${selected.size} selected`, `وافق على ${fmtNum(selected.size, lang)} محدّد`)}
              </Button>
            )}
          </div>
        </Card>

        <AsyncBoundary state={state} lang={lang} onRetry={onRetry}
          emptyTitle={t(lang, "No approval requests", "مفيش طلبات موافقة")}
          emptyHint={t(lang, "Discounts, refunds and stock write-offs will land here.",
            "الخصومات والمرتجعات وإعدام المخزون هيوصلوا هنا.")}>
          {visible.length === 0 ? (
            <Card>
              <EmptyState lang={lang}
                icon={tab === "done" ? <Inbox size={28} aria-hidden /> : <PartyPopper size={28} aria-hidden />}
                title={tab === "done"
                  ? t(lang, "Nothing decided yet", "لسه مفيش حاجة اتحسمت")
                  : t(lang, "Queue cleared 🎉", "القائمة خلصت 🎉")}
                hint={tab === "done"
                  ? t(lang, "Decisions you make will be listed here.", "القرارات اللي هتاخدها هتظهر هنا.")
                  : t(lang, "Every request has a decision. Go get a coffee.", "كل الطلبات اتحسمت. روح اشرب قهوة.")}
                action={done.length > 0 && tab !== "done" ? (
                  <Button variant="soft" size="sm" onClick={() => setTab("done")}>
                    {t(lang, "Review decisions", "راجع القرارات")}
                  </Button>
                ) : undefined} />
            </Card>
          ) : (
            <div ref={listRef} className="grid gap-3.5">
              {visible.map((r, i) => (
                <div key={r.id} className="relative rounded-[var(--gui-radius)] transition-all"
                  style={i === focusIdx && tab !== "done"
                    ? { boxShadow: "0 0 0 2.5px color-mix(in srgb,var(--gui-accent) 65%,transparent)" } : undefined}
                  onMouseEnter={() => setFocusIdx(i)}>
                  {tab !== "done" && (
                    <span className="absolute z-10" style={{ top: 14, insetInlineEnd: 14 }}>
                      <Checkbox aria-label={t(lang, `Select ${r.id} for bulk approval`, `حدّد ${r.id} للموافقة الجماعية`)}
                        checked={selected.has(r.id)}
                        onChange={() => setSelected((p) => {
                          const n = new Set(p);
                          if (n.has(r.id)) n.delete(r.id); else n.add(r.id);
                          return n;
                        })} />
                    </span>
                  )}
                  <ApprovalCard request={r} lang={lang} compact={tab === "done"}
                    decision={decided.get(r.id) ?? null}
                    onDecide={(d, comment) => decide(r.id, d, comment)} />
                </div>
              ))}
            </div>
          )}
        </AsyncBoundary>
      </div>
      <ToastStack toasts={toasts} onDismiss={dismiss} lang={lang} />
    </GuiRoot>
  );
}
