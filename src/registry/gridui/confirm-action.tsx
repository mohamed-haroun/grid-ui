/**
 * @gridui
 * name: confirm-action
 * title: Confirm action
 * titleAr: تأكيد إجراء
 * description: Danger confirmation with consequences, type-to-confirm, reason capture and async state. تأكيد إجراءات خطرة بالعواقب وكتابة للتأكيد وسبب وحالة تنفيذ.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: feedback
 * variants: dialog, inline, type-to-confirm
 */
import { cloneElement, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { AlertTriangle, ShieldAlert, Trash2 } from "lucide-react";
import {
  Button, Card, GuiRoot, Input, Modal, Textarea, ToastStack, cn, t, useToasts,
  type GuiCommonProps,
} from "./primitives";

export interface ConfirmActionProps extends GuiCommonProps {
  /** dialog = centred modal · inline = expands in place (no overlay) */
  variant?: "dialog" | "inline";
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "warning" | "neutral";
  /** Require typing this exact text before confirming (e.g. the record name). */
  typeToConfirm?: string;
  /** Ask for a reason, passed to onConfirm. */
  requireReason?: boolean;
  /** Consequences list shown as bullets. */
  consequences?: string[];
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Return a promise to show the loading state until it settles. */
  onConfirm?: (reason?: string) => void | Promise<void>;
  onCancel?: () => void;
}

const TONES = {
  danger: { color: "var(--gui-danger)", bg: "var(--gui-danger-soft)", btn: "danger" as const },
  warning: { color: "var(--gui-warning)", bg: "var(--gui-warning-soft)", btn: "accent" as const },
  neutral: { color: "var(--gui-brand-strong)", bg: "var(--gui-brand-soft)", btn: "primary" as const },
};

export function ConfirmAction({
  variant = "dialog", tone = "danger", typeToConfirm, requireReason, consequences,
  trigger, open: openProp, onOpenChange, onConfirm, onCancel,
  locale, lang = locale ?? "ar", dir, className, ...labels
}: ConfirmActionProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const open = openProp ?? innerOpen;
  const setOpen = (v: boolean) => { setInnerOpen(v); onOpenChange?.(v); if (!v) { setTyped(""); setReason(""); } };
  const [typed, setTyped] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const doneTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(doneTimer.current), []);
  const { toasts, push, dismiss, pause, resume } = useToasts();

  const title = labels.title ?? t(lang, "Delete this order?", "تحذف الطلب دا؟");
  const description = labels.description ?? t(lang,
    "Order ORD-1042 for أحمد الشاذلي will be permanently removed.",
    "طلب ORD-1042 بتاع أحمد الشاذلي هيتشال نهائيًا.");
  const confirmLabel = labels.confirmLabel ?? t(lang, "Yes, delete it", "أيوه، احذفه");
  const cancelLabel = labels.cancelLabel ?? t(lang, "Keep it", "خلّيه");
  const items = consequences ?? [
    t(lang, "The invoice and payment history go with it", "الفاتورة وسجل المدفوعات هيتشالوا معاه"),
    t(lang, "Stock quantities will not be restored automatically", "كميات المخزون مش هترجع تلقائيًا"),
    t(lang, "This cannot be undone", "الإجراء دا مفيهوش تراجع"),
  ];
  const ready = (!typeToConfirm || typed.trim() === typeToConfirm) && (!requireReason || reason.trim().length >= 3);
  const c = TONES[tone];

  useEffect(() => { if (!open) setDone(false); }, [open]);

  const confirm = async () => {
    if (!ready || busy || done) return;
    setBusy(true);
    setFailed(false);
    try {
      await (onConfirm ? onConfirm(reason || undefined) : new Promise((r) => setTimeout(r, 900)));
      setDone(true);
      push({ title: t(lang, "Done — action completed", "تم — الإجراء اتنفذ"), tone: tone === "danger" ? "danger" : "success" });
      doneTimer.current = setTimeout(() => setOpen(false), 650);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const body = (
    <div className="grid gap-4">
      <div className="flex gap-3.5">
        <span className="gui-pop grid size-11 flex-none place-items-center rounded-xl"
          style={{ background: c.bg, color: c.color }}>
          {tone === "danger" ? <Trash2 size={22} aria-hidden /> : <ShieldAlert size={22} aria-hidden />}
        </span>
        <div>
          <h3 className="text-base font-extrabold leading-snug">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed gui-muted">{description}</p>
        </div>
      </div>

      {items.length > 0 && (
        <ul className="grid gap-2 rounded-[.85rem] px-4 py-3.5 text-sm leading-relaxed"
          style={{ background: c.bg, color: "var(--gui-ink)",
            borderInlineStart: `3px solid color-mix(in srgb, ${c.color} 55%, transparent)` }}>
          {items.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <AlertTriangle size={14} aria-hidden className="mt-0.5 flex-none" style={{ color: c.color }} />
              {item}
            </li>
          ))}
        </ul>
      )}

      {typeToConfirm && (
        <label className="grid gap-1.5 text-sm font-bold">
          <span>
            {t(lang, "Type", "اكتب")} <code dir="ltr" className="gui-num rounded px-1.5 py-0.5"
              style={{ background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)" }}>{typeToConfirm}</code>{" "}
            {t(lang, "to confirm", "للتأكيد")}
          </span>
          <Input dir="ltr" value={typed} onChange={(e) => setTyped(e.target.value)}
            data-autofocus autoComplete="off" autoCapitalize="off" spellCheck={false}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void confirm(); } }}
            placeholder={typeToConfirm} aria-label={t(lang, "Type to confirm", "اكتب للتأكيد")}
            aria-invalid={typed.length > 0 && typed.trim() !== typeToConfirm} />
        </label>
      )}

      {requireReason && (
        <label className="grid gap-1.5 text-sm font-bold">
          {t(lang, "Reason (kept in the audit log)", "السبب (هيتسجل في سجل المراجعة)")}
          <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)}
            aria-required="true"
            aria-invalid={reason.length > 0 && reason.trim().length < 3}
            placeholder={t(lang, "e.g. Duplicate of ORD-1041", "مثال: تكرار لطلب ORD-1041")} />
        </label>
      )}

      {failed && (
        <p role="alert" className="rounded-[.8rem] px-3.5 py-2.5 text-sm font-bold"
          style={{ background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
          {t(lang, "It didn't go through — nothing was changed. Try again.",
            "الإجراء ما اتنفذش — مفيش حاجة اتغيرت. حاول تاني.")}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">
        <Button variant="ghost" className="min-w-28" disabled={busy} data-autofocus={!typeToConfirm && !requireReason ? true : undefined}
          onClick={() => { onCancel?.(); setOpen(false); }}>
          {cancelLabel}
        </Button>
        <Button variant={c.btn} className="min-w-28" disabled={!ready || done} loading={busy} onClick={confirm}>
          {done ? t(lang, "Done ✓", "تم ✓") : confirmLabel}
        </Button>
      </div>
    </div>
  );

  const defaultTrigger = (
    <Button variant={tone === "danger" ? "danger-soft" : "soft"}>
      <Trash2 size={16} aria-hidden />
      {t(lang, "Delete order", "حذف الطلب")}
    </Button>
  );

  const enhanceTrigger = (node: ReactNode) => isValidElement(node)
    ? cloneElement(node as ReactElement<Record<string, unknown>>, {
        "aria-haspopup": variant === "dialog" ? "dialog" : undefined,
        "aria-expanded": open,
        onClick: (e: React.MouseEvent) => {
          const prev = (node.props as { onClick?: (ev: React.MouseEvent) => void }).onClick;
          prev?.(e);
          if (!e.defaultPrevented) setOpen(true);
        },
        ...(typeof node.type === "string" && node.type !== "button" && node.type !== "a"
          ? { role: "button", tabIndex: 0,
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(true); }
              } }
          : {}),
      })
    : node;

  if (variant === "inline") {
    return (
      <GuiRoot lang={lang} dir={dir} className={className}>
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="me-auto">
              <h3 className="font-extrabold">{t(lang, "Danger zone", "منطقة الخطر")}</h3>
              <p className="text-sm leading-relaxed gui-muted">
                {t(lang, "Irreversible actions for this record.", "إجراءات لا يمكن التراجع عنها للسجل دا.")}
              </p>
            </div>
            {!open && enhanceTrigger(trigger ?? defaultTrigger)}
          </div>
          <div className="grid transition-all duration-300" role="region" aria-label={title}
            aria-hidden={!open || undefined}
            {...(!open ? { inert: true } as Record<string, unknown> : {})}
            style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}>
            <div className="overflow-hidden">
              <div className={cn("mt-4 rounded-[.95rem] p-4 sm:p-5", open && "gui-shake")}
                style={{ border: `1.5px solid color-mix(in srgb, ${c.color} 35%, transparent)`, background: "var(--gui-surface)" }}>
                {body}
              </div>
            </div>
          </div>
        </Card>
        <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
      </GuiRoot>
    );
  }

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      {enhanceTrigger(trigger ?? defaultTrigger)}
      <Modal open={open} onClose={() => !busy && setOpen(false)} lang={lang} width={460} label={title}>
        {body}
      </Modal>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}
