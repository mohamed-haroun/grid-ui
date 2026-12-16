/**
 * @gridui
 * name: bulk-actions
 * title: Bulk actions bar
 * titleAr: شريط إجراءات جماعية
 * description: Assign/tag/export/archive/delete for selected rows, with progress and undo toasts. تعيين ووسم وتصدير وأرشفة وحذف للصفوف المحددة مع تقدم وتراجع.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: data
 * variants: floating, inline
 */
import { useEffect, useRef, useState } from "react";
import {
  Archive, CheckCheck, Download, Tag, Trash2, UserRoundPlus, X,
} from "lucide-react";
import {
  Avatar, Button, Dropdown, GuiRoot, MenuItem, MenuLabel, ProgressBar, ToastStack,
  cn, fmtMoney, fmtNum, t, useToasts, type GuiCommonProps,
} from "./primitives";

export interface BulkActionsProps extends GuiCommonProps {
  /** floating = pill bar pinned to viewport bottom · inline = bar inside the card */
  variant?: "floating" | "inline";
  count?: number;
  /** Sum of selected rows, shown as context (e.g. total value). */
  totalAmount?: number;
  onClear?: () => void;
  onAction?: (action: "assign" | "tag" | "export" | "archive" | "delete", payload?: string) => void;
  /** Called when the user hits Undo on the completion toast. */
  onUndo?: (action: "assign" | "tag" | "export" | "archive" | "delete", payload?: string) => void;
}

const BTN = "min-h-9! px-2.5! py-0! text-[13px]! font-semibold!";

const PEOPLE = ["أحمد الشاذلي", "سارة محمود", "كريم سامي", "نورهان خالد"];
const TAGS = ["أولوية عالية", "عميل VIP", "يحتاج متابعة", "شحن سريع"];

export function BulkActions({
  variant = "floating", count: countProp, totalAmount,
  onClear, onAction, onUndo, locale, lang = locale ?? "ar", dir, className,
}: BulkActionsProps) {
  const [demoCount, setDemoCount] = useState(4);
  const count = countProp ?? demoCount;
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const { toasts, push, dismiss, pause, resume } = useToasts();
  const shownTotal = totalAmount ?? (countProp === undefined ? 18460 : 0);
  const rafRef = useRef(0);
  const deleteBtnRef = useRef<HTMLButtonElement>(null);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);
  useEffect(() => { if (count === 0) setConfirmingDelete(false); }, [count]);
  useEffect(() => { if (confirmingDelete) confirmBtnRef.current?.focus(); }, [confirmingDelete]);

  const run = (action: Parameters<NonNullable<BulkActionsProps["onAction"]>>[0], payload?: string) => {
    setBusy(action); setProgress(0);
    const started = Date.now();
    let lastPaint = 0;
    const tick = () => {
      const pct = Math.min(100, ((Date.now() - started) / 900) * 100);
      // ~12fps is plenty for a progress bar; 60fps re-renders the whole bar.
      if (pct >= 100 || Date.now() - lastPaint > 80) { setProgress(pct); lastPaint = Date.now(); }
      if (pct < 100) rafRef.current = requestAnimationFrame(tick);
      else {
        setBusy(null); setConfirmingDelete(false);
        onAction?.(action, payload);
        const labels: Record<string, [string, string]> = {
          assign: [`Assigned ${count} orders to ${payload}`, `اتعيّن ${fmtNum(count, lang)} طلب لـ${payload}`],
          tag: [`Tagged ${count} orders “${payload}”`, `اتوسم ${fmtNum(count, lang)} طلب بـ«${payload}»`],
          export: [`Exported ${count} orders to CSV`, `اتصدّر ${fmtNum(count, lang)} طلب لملف CSV`],
          archive: [`Archived ${count} orders`, `اتأرشف ${fmtNum(count, lang)} طلب`],
          delete: [`Deleted ${count} orders`, `اتحذف ${fmtNum(count, lang)} طلب`],
        };
        push({
          title: t(lang, labels[action][0], labels[action][1]),
          tone: action === "delete" ? "danger" : "success",
          action: { label: t(lang, "Undo", "تراجع"), onClick: () => {
            if (countProp === undefined) setDemoCount(count);
            onUndo?.(action, payload);
          } },
        });
        if (countProp === undefined && action !== "export") setDemoCount(0);
        if (action !== "export") onClear?.();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const clear = () => { if (countProp === undefined) setDemoCount(0); onClear?.(); };

  if (count === 0) {
    return (
      <GuiRoot lang={lang} dir={dir} className={`min-w-0 max-w-full ${className ?? ""}`}>
        <div className="gui-inset flex flex-wrap items-center gap-x-2.5 gap-y-2 px-3.5 py-2.5 text-[13px] gui-muted">
          <CheckCheck size={16} aria-hidden style={{ color: "var(--gui-brand)" }} />
          {t(lang, "Select rows in the table and bulk actions appear here.",
            "حدّد صفوف من الجدول وهتظهر هنا الإجراءات الجماعية.")}
          <Button size="sm" variant="soft" className={`ms-auto ${BTN}`} onClick={() => setDemoCount(4)}>
            {t(lang, "Try selecting 4", "جرّب تحديد 4")}
          </Button>
        </div>
        <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
      </GuiRoot>
    );
  }

  const bar = (
    <div role="toolbar" aria-label={t(lang, "Bulk actions", "إجراءات جماعية")}
      aria-busy={!!busy}
      onKeyDown={(e) => {
        if (e.key === "Escape" && confirmingDelete) {
          setConfirmingDelete(false);
          requestAnimationFrame(() => deleteBtnRef.current?.focus());
          return;
        }
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
        const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(
          ":scope > button:not(:disabled), :scope > div > button:not(:disabled)"));
        const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
        if (i < 0) return;
        e.preventDefault();
        const rtl = e.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
        const delta = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
        const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1
          : (i + delta + buttons.length) % buttons.length;
        buttons[next]?.focus();
      }}
      className={cn("gui-pop scrollbar-none flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto px-2 py-1.5",
        variant === "floating" ? "rounded-2xl sm:rounded-full" : "rounded-[.8rem]")}
      style={variant === "floating"
        ? { background: "var(--gui-ink)", color: "var(--gui-bg)", boxShadow: "var(--gui-shadow-lg)",
            border: "1px solid color-mix(in srgb,var(--gui-ink) 70%,white)" }
        : { background: "var(--gui-brand-soft)", border: "1.5px solid color-mix(in srgb,var(--gui-brand) 30%,transparent)" }}>
      <span className="flex shrink-0 items-center gap-2 ps-1.5 text-[13px] font-semibold">
        <span className="gui-num grid size-7 place-items-center rounded-full text-[13px] font-bold"
          style={{ background: "color-mix(in srgb,var(--gui-accent) 76%,black)", color: "var(--gui-accent-ink)" }}>
          {fmtNum(count, lang)}
        </span>
        <span className="grid leading-tight">
          {t(lang, "selected", "محدّد")}
          {shownTotal > 0 && (
            <span className="gui-num text-[11px] font-medium opacity-80">{fmtMoney(shownTotal, lang)}</span>
          )}
        </span>
      </span>
      <span aria-hidden className="mx-1 h-6 w-px shrink-0" style={{ background: "color-mix(in srgb,currentColor 18%,transparent)" }} />

      {busy ? (
        <span className="flex min-w-44 flex-1 items-center gap-2.5 px-1.5">
          <ProgressBar value={progress} label={t(lang, "Working…", "جاري التنفيذ…")} />
          <span aria-hidden className="gui-num text-[13px] font-bold">{fmtNum(Math.round(progress), lang)}٪</span>
        </span>
      ) : confirmingDelete ? (
        <span className="gui-pop flex shrink-0 items-center gap-1.5 ps-1">
          <strong className="whitespace-nowrap text-[13px] font-semibold">
            {t(lang, `Delete ${count} orders for good?`, `تحذف ${fmtNum(count, lang)} طلب نهائيًا؟`)}
          </strong>
          <Button ref={confirmBtnRef} size="sm" variant="danger" className={BTN} onClick={() => run("delete")}>
            <Trash2 size={15} aria-hidden />{t(lang, "Yes, delete", "أيوه، احذف")}
          </Button>
          <Button size="sm" variant={variant === "floating" ? "quiet" : "ghost"}
            className={`${BTN} ${variant === "floating" ? "hover:bg-white/10! hover:text-inherit!" : ""}`}
            style={variant === "floating" ? { color: "inherit" } : undefined}
            onClick={() => {
              setConfirmingDelete(false);
              requestAnimationFrame(() => deleteBtnRef.current?.focus());
            }}>
            {t(lang, "Keep them", "خلّيهم")}
          </Button>
        </span>
      ) : (
        <>
          <Dropdown label={t(lang, "Assign to", "عيّن لـ")} trigger={
            <Button size="sm" variant={variant === "floating" ? "quiet" : "ghost"}
              className={`${BTN} ${variant === "floating" ? "hover:bg-white/10! hover:text-inherit!" : ""}`}
              style={variant === "floating" ? { color: "inherit" } : undefined}>
              <UserRoundPlus size={15} aria-hidden />{t(lang, "Assign", "تعيين")}
            </Button>
          }>
            {(close) => (
              <>
                <MenuLabel>{t(lang, "Assign to", "عيّن لـ")}</MenuLabel>
                {PEOPLE.map((p) => (
                  <MenuItem key={p} icon={<Avatar name={p} size={24} />}
                    onClick={() => { close(); run("assign", p); }}>{p}</MenuItem>
                ))}
              </>
            )}
          </Dropdown>
          <Dropdown label={t(lang, "Add tag", "أضف وسم")} trigger={
            <Button size="sm" variant={variant === "floating" ? "quiet" : "ghost"}
              className={`${BTN} ${variant === "floating" ? "hover:bg-white/10! hover:text-inherit!" : ""}`}
              style={variant === "floating" ? { color: "inherit" } : undefined}>
              <Tag size={15} aria-hidden />{t(lang, "Tag", "وسم")}
            </Button>
          }>
            {(close) => (
              <>
                <MenuLabel>{t(lang, "Add tag", "أضف وسم")}</MenuLabel>
                {TAGS.map((tag) => (
                  <MenuItem key={tag} icon={<Tag size={15} aria-hidden />}
                    onClick={() => { close(); run("tag", tag); }}>{tag}</MenuItem>
                ))}
              </>
            )}
          </Dropdown>
          <Button size="sm" variant={variant === "floating" ? "quiet" : "ghost"}
            className={`${BTN} ${variant === "floating" ? "hover:bg-white/10! hover:text-inherit!" : ""}`}
            style={variant === "floating" ? { color: "inherit" } : undefined}
            onClick={() => run("export")}>
            <Download size={15} aria-hidden />{t(lang, "Export", "تصدير")}
          </Button>
          <Button size="sm" variant={variant === "floating" ? "quiet" : "ghost"}
            className={`${BTN} ${variant === "floating" ? "hover:bg-white/10! hover:text-inherit!" : ""}`}
            style={variant === "floating" ? { color: "inherit" } : undefined}
            onClick={() => run("archive")}>
            <Archive size={15} aria-hidden />{t(lang, "Archive", "أرشفة")}
          </Button>
          <Button ref={deleteBtnRef} size="sm" variant="danger-soft" className={BTN} onClick={() => setConfirmingDelete(true)}>
            <Trash2 size={15} aria-hidden />{t(lang, "Delete", "حذف")}
          </Button>
        </>
      )}

      <button type="button" onClick={clear} disabled={!!busy}
        aria-label={t(lang, "Clear selection", "إلغاء التحديد")}
        className="ms-1 grid size-9 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-40 max-sm:size-10"
        style={{ background: "color-mix(in srgb,currentColor 12%,transparent)" }}>
        <X size={16} aria-hidden />
      </button>
    </div>
  );

  return (
    <GuiRoot lang={lang} dir={dir} className={`min-w-0 max-w-full ${className ?? ""}`}>
      {variant === "floating" ? (
        <div className="pointer-events-none fixed inset-x-0 z-[70] flex justify-center px-4"
          style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
          <div className="gui-scroll pointer-events-auto max-w-full overflow-x-auto">{bar}</div>
        </div>
      ) : bar}
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}
