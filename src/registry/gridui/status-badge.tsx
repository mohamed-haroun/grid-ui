/**
 * @gridui
 * name: status-badge
 * title: Status badge system
 * titleAr: نظام حالات وشارات
 * description: 17 built-in statuses in 6 tones, three shapes, pulse, icons and a click-to-change select. 17 حالة جاهزة في 6 درجات وثلاثة أشكال ونبض وأيقونات وتغيير بالضغط.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: feedback
 * variants: dot, soft, solid, select
 */
import { useState } from "react";
import { CheckCircle2, ChevronDown, CircleDashed, Clock3, PauseCircle, XCircle } from "lucide-react";
import { Dropdown, GuiRoot, MenuItem, cn, t, type GuiCommonProps } from "./primitives";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral" | "brand";
export type StatusKey =
  | "active" | "paid" | "approved" | "delivered" | "completed"
  | "pending" | "processing" | "in-review" | "partial"
  | "overdue" | "rejected" | "failed" | "cancelled"
  | "draft" | "archived" | "new" | "shipped";

export const STATUS_META: Record<StatusKey, { en: string; ar: string; tone: StatusTone }> = {
  active: { en: "Active", ar: "نشط", tone: "success" },
  paid: { en: "Paid", ar: "مدفوع", tone: "success" },
  approved: { en: "Approved", ar: "معتمد", tone: "success" },
  delivered: { en: "Delivered", ar: "تم التوصيل", tone: "success" },
  completed: { en: "Completed", ar: "مكتمل", tone: "success" },
  pending: { en: "Pending", ar: "قيد الانتظار", tone: "warning" },
  processing: { en: "Processing", ar: "قيد التنفيذ", tone: "info" },
  "in-review": { en: "In review", ar: "قيد المراجعة", tone: "warning" },
  partial: { en: "Partially paid", ar: "مدفوع جزئيًا", tone: "warning" },
  overdue: { en: "Overdue", ar: "متأخر", tone: "danger" },
  rejected: { en: "Rejected", ar: "مرفوض", tone: "danger" },
  failed: { en: "Failed", ar: "فشل", tone: "danger" },
  cancelled: { en: "Cancelled", ar: "ملغي", tone: "neutral" },
  draft: { en: "Draft", ar: "مسودة", tone: "neutral" },
  archived: { en: "Archived", ar: "مؤرشف", tone: "neutral" },
  new: { en: "New", ar: "جديد", tone: "brand" },
  shipped: { en: "Shipped", ar: "تم الشحن", tone: "info" },
};

const TONE_VAR: Record<StatusTone, { fg: string; bg: string; solid: string }> = {
  success: { fg: "var(--gui-success)", bg: "var(--gui-success-soft)", solid: "#136c36" },
  warning: { fg: "var(--gui-warning)", bg: "var(--gui-warning-soft)", solid: "#b45309" },
  danger: { fg: "var(--gui-danger)", bg: "var(--gui-danger-soft)", solid: "#c62828" },
  info: { fg: "var(--gui-info)", bg: "var(--gui-info-soft)", solid: "#0369a1" },
  neutral: { fg: "var(--gui-muted)", bg: "var(--gui-surface-2)", solid: "#64748b" },
  brand: { fg: "var(--gui-brand-strong)", bg: "var(--gui-brand-soft)", solid: "color-mix(in srgb, var(--gui-brand) 76%, #000)" },
};

export interface StatusBadgeProps extends GuiCommonProps {
  status?: StatusKey;
  /** Custom label/tone when the status is not one of the built-in keys. */
  label?: string;
  tone?: StatusTone;
  /** dot = dot + plain text · soft = tinted pill · solid = filled pill */
  variant?: "dot" | "soft" | "solid";
  size?: "sm" | "md";
  pulse?: boolean;
  icon?: boolean;
}

export function StatusBadge({
  status = "pending", label, tone, variant = "soft", size = "md",
  pulse, icon, locale, lang = locale ?? "ar", dir, className,
}: StatusBadgeProps) {
  const meta = STATUS_META[status];
  const c = TONE_VAR[tone ?? meta.tone];
  const text = label ?? t(lang, meta.en, meta.ar);
  const Icon = (tone ?? meta.tone) === "success" ? CheckCircle2
    : (tone ?? meta.tone) === "danger" ? XCircle
    : (tone ?? meta.tone) === "warning" ? Clock3
    : (tone ?? meta.tone) === "neutral" ? PauseCircle : CircleDashed;
  const pad = size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-[13px]";

  const badge = variant === "dot" ? (
    <span className={cn("inline-flex max-w-full items-center gap-2 font-bold leading-snug", size === "sm" ? "text-[13px]" : "text-sm", className)}
      style={{ color: c.fg }}>
      <span className={cn("gui-dot flex-none", pulse && "gui-dot-pulse")} style={{ background: c.fg, color: c.fg }} aria-hidden />
      <span className="min-w-0 break-words">{text}</span>
    </span>
  ) : (
    <span className={cn("gui-badge inline-flex max-w-full items-center gap-1.5 rounded-full font-extrabold leading-snug", pad, className)}
      style={variant === "solid"
        ? { background: c.solid, color: "#fff", boxShadow: `0 4px 12px -4px ${c.solid}` }
        : { background: c.bg, color: c.fg, border: `1px solid color-mix(in srgb, ${c.fg} 38%, transparent)` }}>
      {icon
        ? <Icon size={size === "sm" ? 13 : 15} aria-hidden className="flex-none" />
        : <span className={cn("gui-dot", pulse && "gui-dot-pulse")}
            style={{ width: 7, height: 7, background: variant === "solid" ? "#fff" : c.fg, color: c.fg }} aria-hidden />}
      <span className="min-w-0 break-words">{text}</span>
    </span>
  );
  return <GuiRoot lang={lang} dir={dir} className="inline-block">{badge}</GuiRoot>;
}

/** Interactive badge: click to change status from a menu (optimistic, with callback). */
export function StatusSelect({ value, defaultValue, options, onChange, locale, lang = locale ?? "ar", dir, variant = "soft", disabled }: GuiCommonProps & {
  value?: StatusKey;
  defaultValue?: StatusKey;
  options?: StatusKey[];
  onChange?: (status: StatusKey) => void;
  variant?: "dot" | "soft" | "solid";
  disabled?: boolean;
}) {
  const [inner, setInner] = useState<StatusKey>(defaultValue ?? value ?? "pending");
  const current = value ?? inner;
  const opts = options ?? (["pending", "processing", "approved", "rejected", "archived"] as StatusKey[]);
  if (disabled) return <StatusBadge status={current} lang={lang} dir={dir} variant={variant} />;
  return (
    <GuiRoot lang={lang} dir={dir} className="inline-block">
      <Dropdown align="start"
        label={t(lang, `Status: ${STATUS_META[current].en}. Change status`,
          `الحالة: ${STATUS_META[current].ar}. غيّر الحالة`)}
        trigger={
          <span className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full ps-1 pe-2 transition-colors hover:bg-[var(--gui-surface-2)]">
            <StatusBadge status={current} lang={lang} variant={variant} />
            <ChevronDown size={15} aria-hidden className="flex-none gui-muted" />
          </span>
        }>
        {(close) => (
          <>
            <p className="gui-eyebrow px-3 pb-1 pt-2">{t(lang, "Change status", "غيّر الحالة")}</p>
            {opts.map((s) => (
              <MenuItem key={s} checked={s === current}
                onClick={() => { setInner(s); onChange?.(s); close(); }}>
                <StatusBadge status={s} lang={lang} size="sm" />
              </MenuItem>
            ))}
          </>
        )}
      </Dropdown>
    </GuiRoot>
  );
}

/** Demo strip used by the catalog: every tone × every variant. */
export function StatusBadgeShowcase({ locale, lang = locale ?? "ar", dir }: GuiCommonProps) {
  const rows: Array<[StatusKey, StatusKey, StatusKey, StatusKey]> = [
    ["paid", "pending", "overdue", "shipped"],
    ["approved", "in-review", "rejected", "draft"],
    ["active", "partial", "failed", "new"],
  ];
  return (
    <GuiRoot lang={lang} dir={dir}>
      <div className="grid gap-5">
        {(["soft", "solid", "dot"] as const).map((variant) => (
          <div key={variant} className="grid gap-2.5">
            <p className="gui-eyebrow">
              {variant === "soft" ? t(lang, "Soft pill", "خفيف")
                : variant === "solid" ? t(lang, "Solid pill", "مملوء")
                : t(lang, "Dot", "نقطة")}
            </p>
            {rows.map((row, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                {row.map((s) => (
                  <StatusBadge key={s} status={s} lang={lang} variant={variant}
                    pulse={s === "pending" || s === "partial"} icon={variant === "soft" && i === 0} />
                ))}
              </div>
            ))}
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-3 border-t pt-4" style={{ borderColor: "var(--gui-line)" }}>
          <span className="text-sm font-bold gui-muted">{t(lang, "Click to change:", "اضغط للتغيير:")}</span>
          <StatusSelect lang={lang} defaultValue="in-review" />
          <StatusSelect lang={lang} defaultValue="paid" variant="solid"
            options={["pending", "partial", "paid", "overdue", "cancelled"]} />
        </div>
      </div>
    </GuiRoot>
  );
}
