/**
 * @gridui
 * name: permission-gate
 * title: Permission gate
 * titleAr: بوابة صلاحيات
 * description: Role-based gating with blurred lock preview, access requests and a full permission matrix. حجب حسب الدور بمعاينة مقفولة وطلب صلاحية ومصفوفة صلاحيات كاملة.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives
 * categories: workflow
 * variants: lock, hide, message, matrix
 */
import { useState, type ReactNode } from "react";
import { Check, Crown, Eye, Lock, Send, ShieldCheck, X } from "lucide-react";
import {
  Avatar, Button, Card, GuiRoot, SegmentedControl, ToastStack, cn, t, useToasts,
  type GuiCommonProps,
} from "./primitives";

export type Role = "owner" | "admin" | "sales" | "accountant" | "viewer";
export const ROLE_LABELS: Record<Role, { en: string; ar: string }> = {
  owner: { en: "Owner", ar: "المالك" },
  admin: { en: "Admin", ar: "مدير" },
  sales: { en: "Sales", ar: "مبيعات" },
  accountant: { en: "Accountant", ar: "محاسب" },
  viewer: { en: "Viewer", ar: "مشاهد" },
};
export const PERMISSIONS = [
  { key: "orders.view", en: "View orders", ar: "عرض الطلبات", roles: ["owner", "admin", "sales", "accountant", "viewer"] },
  { key: "orders.edit", en: "Edit orders", ar: "تعديل الطلبات", roles: ["owner", "admin", "sales"] },
  { key: "discounts.approve", en: "Approve discounts", ar: "اعتماد الخصومات", roles: ["owner", "admin"] },
  { key: "reports.financial", en: "Financial reports", ar: "التقارير المالية", roles: ["owner", "accountant"] },
  { key: "team.manage", en: "Manage team", ar: "إدارة الفريق", roles: ["owner"] },
  { key: "billing.manage", en: "Billing & plan", ar: "الفوترة والخطة", roles: ["owner"] },
] as const;
export type PermissionKey = (typeof PERMISSIONS)[number]["key"];
export const can = (role: Role, permission: PermissionKey) =>
  (PERMISSIONS.find((p) => p.key === permission)?.roles as readonly string[]).includes(role);

export interface PermissionGateProps extends GuiCommonProps {
  permission?: PermissionKey;
  role?: Role;
  /** hide = render nothing · lock = blurred preview + unlock card · message = explanation only */
  variant?: "lock" | "hide" | "message";
  children?: ReactNode;
  fallback?: ReactNode;
  onRequestAccess?: (permission: PermissionKey) => void;
}

export function PermissionGate({
  permission = "reports.financial", role: roleProp = "sales", variant = "lock",
  children, fallback, onRequestAccess, locale, lang = locale ?? "ar", dir, className,
}: PermissionGateProps) {
  const [role, setRole] = useState<Role>(roleProp);
  const [requested, setRequested] = useState(false);
  const { toasts, push, dismiss } = useToasts();
  const allowed = can(role, permission);
  const meta = PERMISSIONS.find((p) => p.key === permission)!;
  const allowedRoles = meta.roles.map((r) => t(lang, ROLE_LABELS[r as Role].en, ROLE_LABELS[r as Role].ar)).join("، ");

  const demoContent = children ?? (
    <div className="grid gap-3 p-5">
      <div className="flex items-center justify-between">
        <strong>{t(lang, "Profit this month", "ربح الشهر دا")}</strong>
        <span className="gui-tag">ديسمبر ٢٠٢٦</span>
      </div>
      <p className="gui-num text-3xl font-black">١٤٨٬٢٥٠ ج.م</p>
      <div className="flex items-end gap-1.5" aria-hidden>
        {[38, 52, 44, 66, 58, 80, 72, 95].map((h, i) => (
          <span key={i} className="flex-1 rounded-t-md"
            style={{ height: h, background: i === 7 ? "var(--gui-accent)" : "var(--gui-brand-soft)",
              border: "1px solid var(--gui-line)" }} />
        ))}
      </div>
      <p className="text-[13px] gui-muted">
        {t(lang, "Margin 31% · best seller: سماعات بلوتوث برو", "الهامش ٣١٪ · الأكثر مبيعًا: سماعات بلوتوث برو")}
      </p>
    </div>
  );

  const roleSwitcher = (
    <div className="mb-3 flex flex-wrap items-center gap-2.5">
      <span className="text-[13px] font-bold gui-muted">
        {t(lang, "Preview as:", "شوف كـ:")}
      </span>
      <SegmentedControl value={role} onChange={setRole} label={t(lang, "Preview role", "دور المعاينة")}
        options={(Object.keys(ROLE_LABELS) as Role[]).map((r) => ({
          value: r, label: t(lang, ROLE_LABELS[r].en, ROLE_LABELS[r].ar),
        }))} />
      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold")}
        style={allowed
          ? { background: "var(--gui-success-soft)", color: "var(--gui-success)" }
          : { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
        {allowed ? <Check size={13} aria-hidden /> : <Lock size={13} aria-hidden />}
        {allowed ? t(lang, "Allowed", "مسموح") : t(lang, "Blocked", "محظور")}
      </span>
    </div>
  );

  if (allowed) {
    return (
      <GuiRoot lang={lang} dir={dir} className={className}>
        {roleSwitcher}
        <Card className="overflow-hidden">{demoContent}</Card>
      </GuiRoot>
    );
  }
  if (variant === "hide") {
    return (
      <GuiRoot lang={lang} dir={dir} className={className}>
        {roleSwitcher}
        {fallback ?? (
          <p className="gui-inset flex items-center gap-2 px-4 py-3 text-sm gui-muted">
            <Eye size={16} aria-hidden />
            {t(lang, "This section is hidden for your role.", "القسم دا مخفي عن دورك.")}
          </p>
        )}
      </GuiRoot>
    );
  }

  const lockCard = (
    <div className="grid place-items-center gap-2.5 px-6 py-8 text-center">
      <span className="gui-pop grid size-14 place-items-center rounded-2xl"
        style={{ background: "var(--gui-accent-soft)", color: "var(--gui-accent)" }}>
        <Lock size={25} aria-hidden />
      </span>
      <h3 className="font-extrabold">
        {t(lang, `“${meta.en}” needs a higher role`, `«${meta.ar}» محتاجة صلاحية أعلى`)}
      </h3>
      <p className="max-w-sm text-sm gui-muted">
        {t(lang,
          `You're signed in as ${ROLE_LABELS[role].en}. This is available to: ${allowedRoles}.`,
          `إنت داخل كـ${ROLE_LABELS[role].ar}. دي متاحة لـ: ${allowedRoles}.`)}
      </p>
      {requested ? (
        <p className="gui-pop inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold"
          style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }} role="status">
          <Check size={16} aria-hidden />
          {t(lang, "Request sent to the owner", "الطلب اتبعت للمالك")}
        </p>
      ) : (
        <Button variant="accent" onClick={() => {
          setRequested(true);
          onRequestAccess?.(permission);
          push({ title: t(lang, "Access requested", "اتطلبت الصلاحية"),
            hint: t(lang, "You'll be notified when it's approved.", "هيوصلك إشعار لما تتوافق.") });
        }}>
          <Send size={15} aria-hidden className="rtl:-scale-x-100" />
          {t(lang, "Request access", "اطلب الصلاحية")}
        </Button>
      )}
    </div>
  );

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      {roleSwitcher}
      <Card className="relative overflow-hidden">
        {variant === "lock" && (
          <div aria-hidden className="pointer-events-none select-none"
            style={{ filter: "blur(7px) saturate(.7)", opacity: .55 }}>
            {demoContent}
          </div>
        )}
        <div className={variant === "lock" ? "absolute inset-0 grid place-items-center" : undefined}
          style={variant === "lock"
            ? { background: "linear-gradient(color-mix(in srgb,var(--gui-surface) 55%,transparent),var(--gui-surface) 78%)" }
            : undefined}>
          {lockCard}
        </div>
      </Card>
      <ToastStack toasts={toasts} onDismiss={dismiss} lang={lang} />
    </GuiRoot>
  );
}

/** Full role × permission matrix with live toggling (owner column locked). */
export function PermissionMatrix({ locale, lang = locale ?? "ar", dir, className }: GuiCommonProps) {
  const roles = Object.keys(ROLE_LABELS) as Role[];
  const [grants, setGrants] = useState<Set<string>>(() => new Set(
    PERMISSIONS.flatMap((p) => p.roles.map((r) => `${p.key}:${r}`))));
  const [dirty, setDirty] = useState(false);
  const { toasts, push, dismiss } = useToasts();

  const toggle = (key: string, role: Role) => {
    if (role === "owner") return;
    setGrants((p) => {
      const n = new Set(p);
      const id = `${key}:${role}`;
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
    setDirty(true);
  };

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 px-5 pt-5">
          <ShieldCheck size={19} aria-hidden style={{ color: "var(--gui-brand)" }} />
          <h3 className="font-extrabold">{t(lang, "Roles & permissions", "الأدوار والصلاحيات")}</h3>
          <span className="text-[13px] gui-muted">
            {t(lang, "Click a cell to grant or revoke", "اضغط على أي خلية للمنح أو السحب")}
          </span>
          <Button size="sm" className="ms-auto" disabled={!dirty}
            onClick={() => { setDirty(false); push({ title: t(lang, "Permissions saved", "اتحفظت الصلاحيات") }); }}>
            {dirty ? t(lang, "Save changes", "احفظ التعديلات") : t(lang, "Saved", "محفوظ")}
          </Button>
        </div>
        <div className="gui-scroll overflow-x-auto p-3">
          <table className="gui-table" style={{ minWidth: 560 }}>
            <thead>
              <tr>
                <th>{t(lang, "Permission", "الصلاحية")}</th>
                {roles.map((r) => (
                  <th key={r} style={{ textAlign: "center" }}>
                    <span className="inline-flex items-center gap-1">
                      {r === "owner" && <Crown size={13} aria-hidden style={{ color: "var(--gui-accent)" }} />}
                      {t(lang, ROLE_LABELS[r].en, ROLE_LABELS[r].ar)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((p) => (
                <tr key={p.key}>
                  <td>
                    <strong className="text-sm">{t(lang, p.en, p.ar)}</strong>
                    <code dir="ltr" className="block text-[11px] gui-faint">{p.key}</code>
                  </td>
                  {roles.map((r) => {
                    const granted = grants.has(`${p.key}:${r}`);
                    return (
                      <td key={r} style={{ textAlign: "center" }}>
                        <button type="button" disabled={r === "owner"}
                          aria-pressed={granted}
                          aria-label={t(lang,
                            `${granted ? "Revoke" : "Grant"} ${p.en} for ${ROLE_LABELS[r].en}`,
                            `${granted ? "اسحب" : "امنح"} ${p.ar} لـ${ROLE_LABELS[r].ar}`)}
                          onClick={() => toggle(p.key, r)}
                          className="grid size-9 place-items-center rounded-full transition-all enabled:hover:scale-110 disabled:cursor-not-allowed"
                          style={granted
                            ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)",
                                boxShadow: "0 5px 12px -5px var(--gui-brand)" }
                            : { background: "var(--gui-surface-2)", color: "var(--gui-faint)",
                                border: "1.5px solid var(--gui-line)" }}>
                          {granted ? <Check size={16} aria-hidden /> : <X size={15} aria-hidden />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="flex items-center gap-2 px-5 pb-5 text-[13px] gui-muted">
          <Avatar name="محمد هارون" size={24} />
          {t(lang, "The owner always keeps every permission.", "المالك دايمًا عنده كل الصلاحيات.")}
        </p>
      </Card>
      <ToastStack toasts={toasts} onDismiss={dismiss} lang={lang} />
    </GuiRoot>
  );
}
