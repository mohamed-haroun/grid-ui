/**
 * @gridui
 * name: approval-card
 * title: Approval card
 * titleAr: بطاقة موافقة
 * description: Diff view, attachments, live SLA countdown, approve/reject/request-changes with comments. عرض فروقات ومرفقات وعدّاد SLA حي وموافقة/رفض/طلب تعديلات بتعليق.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives, status-badge
 * categories: workflow
 * variants: pending, decided, sla
 */
import { useEffect, useState } from "react";
import {
  ArrowRight, Check, Clock3, FileText, Paperclip, RotateCcw, ShieldCheck, X,
} from "lucide-react";
import {
  Avatar, Button, Card, GuiRoot, ProgressBar, Textarea, ToastStack,
  fmtMoney, fmtNum, relTime, t, useToasts, type GuiCommonProps,
} from "./primitives";
import { StatusBadge } from "./status-badge";

export type ApprovalDecision = "approved" | "rejected" | "changes-requested";
export interface ApprovalRequest {
  id: string;
  requester: string;
  role: string;
  title: { en: string; ar: string } | string;
  reason?: string;
  amount?: number;
  /** Field-level diffs, e.g. price 4,850 → 4,365 */
  changes?: Array<{ field: string; from: string; to: string }>;
  attachments?: Array<{ name: string; size: string; href?: string }>;
  requestedAt: string;
  /** Hours until the SLA deadline. Negative = breached. */
  slaHoursLeft: number;
  priority?: "normal" | "high" | "urgent";
}
export const DEMO_APPROVAL: ApprovalRequest = {
  id: "APR-221",
  requester: "سارة محمود",
  role: "مسؤولة مبيعات",
  title: { en: "10% discount on order ORD-1042", ar: "خصم 10٪ على طلب ORD-1042" },
  reason: "العميل أحمد الشاذلي عمل 5 طلبات الشهر دا وإجمالي مشترياته عدّى 20 ألف. الخصم هيخليه يكمل الطلب بدل ما يلغيه.",
  amount: 485,
  changes: [
    { field: "إجمالي الطلب", from: "4,850 ج.م", to: "4,365 ج.م" },
    { field: "هامش الربح", from: "32٪", to: "24٪" },
  ],
  attachments: [
    { name: "سجل-مشتريات-العميل.pdf", size: "240 ك.ب" },
    { name: "عرض-المنافس.png", size: "810 ك.ب" },
  ],
  requestedAt: new Date(Date.now() - 3.2 * 3600_000).toISOString(),
  slaHoursLeft: 4.8,
  priority: "high",
};

export interface ApprovalCardProps extends GuiCommonProps {
  request?: ApprovalRequest;
  decision?: ApprovalDecision | null;
  onDecide?: (decision: ApprovalDecision, comment?: string) => void | Promise<void>;
  /** Called when a decided request is reopened / the decision is undone. */
  onReopen?: () => void;
  onAttachmentClick?: (attachment: { name: string; size: string; href?: string }) => void;
  compact?: boolean;
}

export function ApprovalCard({
  request = DEMO_APPROVAL, decision: decisionProp, onDecide, onReopen, onAttachmentClick, compact,
  locale, lang = locale ?? "ar", dir, className,
}: ApprovalCardProps) {
  const [decision, setDecision] = useState<ApprovalDecision | null>(decisionProp ?? null);
  const [mode, setMode] = useState<ApprovalDecision | null>(null);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [slaLeft, setSlaLeft] = useState(request.slaHoursLeft);
  const [failed, setFailed] = useState(false);
  const { toasts, push, dismiss, pause, resume } = useToasts();
  useEffect(() => { setDecision(decisionProp ?? null); }, [decisionProp]);
  useEffect(() => {
    setMode(null); setComment(""); setFailed(false); setSlaLeft(request.slaHoursLeft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request.id]);

  useEffect(() => {
    if (decision) return;
    const id = setInterval(() => setSlaLeft((h) => h - 1 / 360), 10_000);
    return () => clearInterval(id);
  }, [decision]);

  const title = typeof request.title === "string" ? request.title : t(lang, request.title.en, request.title.ar);
  const slaPct = Math.max(0, Math.min(100, (slaLeft / 8) * 100));
  const slaTone = slaLeft < 0 ? "var(--gui-danger)" : slaLeft < 2 ? "var(--gui-warning)" : "var(--gui-success)";
  const slaText = slaLeft < 0
    ? t(lang, `SLA breached by ${Math.abs(slaLeft).toFixed(1)}h`, `عدّى وقت الرد بـ${fmtNum(Math.round(Math.abs(slaLeft) * 10) / 10, lang)} ساعة`)
    : t(lang, `${slaLeft.toFixed(1)}h left to respond`, `باقي ${fmtNum(Math.round(slaLeft * 10) / 10, lang)} ساعة للرد`);

  const decide = async (d: ApprovalDecision) => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await (onDecide ? onDecide(d, comment || undefined) : new Promise((r) => setTimeout(r, 700)));
      setDecision(d); setMode(null);
      push({
        title: d === "approved" ? t(lang, "Request approved", "اتّوافق على الطلب")
          : d === "rejected" ? t(lang, "Request rejected", "اترفض الطلب")
          : t(lang, "Changes requested", "اتطلبت تعديلات"),
        hint: t(lang, `${request.requester} was notified.`, `وصل إشعار لـ${request.requester}.`),
        tone: d === "rejected" ? "danger" : "success",
        action: { label: t(lang, "Undo", "تراجع"), onClick: () => { setDecision(null); onReopen?.(); } },
      });
    } catch {
      setFailed(true);
    } finally { setBusy(false); }
  };

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="overflow-hidden"
        style={decision ? { opacity: .92 } : request.priority === "urgent"
          ? { borderColor: "color-mix(in srgb,var(--gui-danger) 45%,transparent)" } : undefined}>
        <div className="grid gap-4 p-5">
          <div className="flex flex-wrap items-start gap-3.5">
            <Avatar name={request.requester} size={46} />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="flex flex-wrap items-center gap-2">
                <strong>{request.requester}</strong>
                <span className="text-[13px] gui-muted">{request.role}</span>
                {request.priority && request.priority !== "normal" && (
                  <span className="rounded-full px-2.5 py-1 text-xs font-extrabold"
                    style={request.priority === "urgent"
                      ? { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }
                      : { background: "var(--gui-accent-soft)", color: "var(--gui-warning)" }}>
                    {request.priority === "urgent" ? t(lang, "Urgent", "عاجل") : t(lang, "High priority", "أولوية عالية")}
                  </span>
                )}
              </p>
              <h3 className="mt-1 break-words font-extrabold leading-snug">{title}</h3>
              <p className="mt-0.5 text-[13px] gui-faint">
                <code dir="ltr" className="gui-num">{request.id}</code> ·{" "}
                <time dateTime={request.requestedAt}>{relTime(request.requestedAt, lang)}</time>
              </p>
            </div>
            {typeof request.amount === "number" && (
              <span className="ms-auto grid flex-none text-end leading-tight">
                <span className="text-xs font-bold gui-faint">{t(lang, "Impact", "التأثير")}</span>
                <strong className="gui-num text-lg" style={{ color: "var(--gui-warning)" }}>
                  {fmtMoney(-request.amount, lang)}
                </strong>
              </span>
            )}
          </div>

          {request.reason && !compact && (
            <p className="rounded-[.85rem] px-4 py-3 text-sm leading-[1.8]"
              style={{ background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)",
                borderInlineStart: "3px solid var(--gui-accent)" }}>
              {request.reason}
            </p>
          )}

          {request.changes && request.changes.length > 0 && (
            <div className="grid gap-1.5">
              {request.changes.map((c) => (
                <p key={c.field} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="w-full font-bold leading-snug gui-muted sm:w-28 sm:flex-none">{c.field}</span>
                  <span className="sr-only">{t(lang, "from", "من")}</span>
                  <span className="gui-num rounded-md px-2.5 py-1 line-through opacity-80"
                    style={{ background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>{c.from}</span>
                  <ArrowRight size={15} aria-hidden className="rtl:rotate-180 gui-faint" />
                  <span className="sr-only">{t(lang, "to", "إلى")}</span>
                  <span className="gui-num rounded-md px-2.5 py-1 font-extrabold"
                    style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }}>{c.to}</span>
                </p>
              ))}
            </div>
          )}

          {request.attachments && request.attachments.length > 0 && !compact && (
            <div className="flex flex-wrap gap-2">
              {request.attachments.map((a) => (
                <button key={a.name} type="button" disabled={busy}
                  className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-[.7rem] px-3 py-2 text-sm font-bold transition-all hover:-translate-y-px disabled:opacity-50"
                  style={{ border: "1.5px solid var(--gui-line)", background: "var(--gui-surface)" }}
                  onClick={() => {
                    if (onAttachmentClick) onAttachmentClick(a);
                    else if (a.href) window.open(a.href, "_blank", "noopener,noreferrer");
                    else push({ title: t(lang, `Opening ${a.name}…`, `بيفتح ${a.name}…`), tone: "info" });
                  }}>
                  <Paperclip size={14} aria-hidden style={{ color: "var(--gui-brand)" }} />
                  <span dir="auto" className="min-w-0 truncate">{a.name}</span><span className="gui-num flex-none text-[13px] gui-faint">{a.size}</span>
                </button>
              ))}
            </div>
          )}

          {!decision && (
            <div className="grid gap-1.5">
              <p className="flex items-center gap-1.5 text-[13px] font-bold" style={{ color: slaTone }}>
                <Clock3 size={14} aria-hidden />{slaText}
              </p>
              <ProgressBar value={slaPct} tone={slaTone} label={slaText} />
            </div>
          )}

          {decision ? (
            <div className="gui-pop flex flex-wrap items-center gap-3 rounded-[.9rem] px-4 py-3"
              style={{ background: decision === "approved" ? "var(--gui-success-soft)"
                : decision === "rejected" ? "var(--gui-danger-soft)" : "var(--gui-accent-soft)" }}>
              <StatusBadge lang={lang}
                status={decision === "approved" ? "approved" : decision === "rejected" ? "rejected" : "in-review"}
                label={decision === "changes-requested" ? t(lang, "Changes requested", "مطلوب تعديلات") : undefined} />
              <span className="text-sm font-semibold">
                {comment || t(lang, "Decision recorded in the audit log.", "القرار اتسجل في سجل المراجعة.")}
              </span>
              <button type="button" className="ms-auto inline-flex min-h-11 items-center gap-1 px-1 text-sm font-extrabold underline"
                onClick={() => { setDecision(null); onReopen?.(); }}>
                <RotateCcw size={14} aria-hidden />{t(lang, "Reopen", "افتح تاني")}
              </button>
            </div>
          ) : mode ? (
            <div className="gui-pop grid gap-3">
              {failed && (
                <p role="alert" className="rounded-[.8rem] px-3.5 py-2.5 text-sm font-bold"
                  style={{ background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
                  {t(lang, "The decision didn't save — try again.", "القرار ما اتحفظش — حاول تاني.")}
                </p>
              )}
              <Textarea autoFocus rows={2} value={comment} onChange={(e) => setComment(e.target.value)}
                aria-required={mode !== "approved" || undefined}
                aria-invalid={mode !== "approved" && comment.length > 0 && comment.trim().length < 3}
                onKeyDown={(e) => { if (e.key === "Escape") setMode(null); }}
                placeholder={mode === "rejected"
                  ? t(lang, "Why are you rejecting? (required)", "ليه بترفض؟ (مطلوب)")
                  : mode === "changes-requested"
                    ? t(lang, "What should change?", "إيه اللي محتاج يتغير؟")
                    : t(lang, "Optional note for the requester…", "ملحوظة اختيارية لصاحب الطلب…")}
                aria-label={t(lang, "Decision comment", "تعليق القرار")} />
              {mode !== "approved" && comment.trim().length < 3 && (
                <p className="text-[13px] font-semibold gui-muted">
                  {t(lang, "Write at least 3 characters so the requester knows what to fix.",
                    "اكتب 3 حروف على الأقل عشان صاحب الطلب يعرف يصلّح إيه.")}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="ghost" disabled={busy} onClick={() => setMode(null)}>
                  {t(lang, "Back", "رجوع")}
                </Button>
                <Button loading={busy}
                  variant={mode === "approved" ? "primary" : mode === "rejected" ? "danger" : "accent"}
                  disabled={mode !== "approved" && comment.trim().length < 3}
                  onClick={() => decide(mode)}>
                  {mode === "approved" ? <><Check size={16} aria-hidden />{t(lang, "Confirm approval", "تأكيد الموافقة")}</>
                    : mode === "rejected" ? <><X size={16} aria-hidden />{t(lang, "Confirm rejection", "تأكيد الرفض")}</>
                    : <><FileText size={16} aria-hidden />{t(lang, "Send back", "ابعت للمراجعة")}</>}
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <Button className="col-span-2 sm:min-w-36 sm:flex-1" onClick={() => setMode("approved")}>
                <ShieldCheck size={17} aria-hidden />{t(lang, "Approve", "موافقة")}
              </Button>
              <Button variant="ghost" className="sm:min-w-36 sm:flex-1" onClick={() => setMode("changes-requested")}>
                {t(lang, "Request changes", "طلب تعديلات")}
              </Button>
              <Button variant="danger-soft" className="sm:min-w-36 sm:flex-1" onClick={() => setMode("rejected")}>
                <X size={16} aria-hidden />{t(lang, "Reject", "رفض")}
              </Button>
            </div>
          )}
        </div>
      </Card>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}
