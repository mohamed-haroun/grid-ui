/**
 * @gridui
 * name: saved-views
 * title: Saved views
 * titleAr: عروض محفوظة
 * description: Named filter presets with icons, counts, pinning, defaults and dirty-state saving. فلاتر محفوظة بأسماء وأيقونات وعدّادات وتثبيت وافتراضي وتنبيه تغييرات غير محفوظة.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: filter-bar, primitives
 * categories: data
 * variants: tabs, create, rename, pin, default
 */
import { useEffect, useRef, useState } from "react";
import {
  Bookmark, Building2, Check, Copy, Flame, FolderOpen, LayoutGrid, MoreHorizontal,
  Package, Pencil, Pin, Plus, Star, Sun, Trash2, Wallet, Waves, X, type LucideIcon,
} from "lucide-react";
import {
  Button, Card, Dropdown, GuiRoot, IconButton, Input, MenuItem, MenuSeparator, Modal,
  ToastStack, fmtNum, t, uid, useToasts, type GuiCommonProps,
} from "./primitives";
import type { FilterState } from "./filter-bar";

export interface SavedView {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  count?: number;
  pinned?: boolean;
  isDefault?: boolean;
  shared?: boolean;
  filters?: Partial<FilterState>;
}
export const DEMO_VIEWS: SavedView[] = [
  { id: "all", name: "كل الطلبات", icon: "folder", count: 128, isDefault: true },
  { id: "unpaid", name: "غير مدفوعة", icon: "wallet", color: "#c62828", count: 23, pinned: true, filters: { statuses: ["pending", "overdue", "partial"] } },
  { id: "today", name: "طلبات النهارده", icon: "sun", color: "#d97706", count: 14, filters: { datePreset: "today" } },
  { id: "cairo", name: "القاهرة والجيزة", icon: "building", color: "#0369a1", count: 83, shared: true, filters: { cities: ["القاهرة", "الجيزة"] } },
  { id: "big", name: "طلبات كبيرة +5000", icon: "whale", color: "#6d28d9", count: 9 },
];

/* Icon keys render as Lucide glyphs; legacy emoji values still work
   (mapped when known, otherwise shown as-is at text size). */
const VIEW_ICONS: Record<string, LucideIcon> = {
  folder: FolderOpen, wallet: Wallet, sun: Sun, building: Building2, whale: Waves,
  star: Star, flame: Flame, package: Package, pin: Pin,
  "🗂️": FolderOpen, "💸": Wallet, "☀️": Sun, "🏙️": Building2, "🐋": Waves,
  "⭐": Star, "🔥": Flame, "📦": Package, "❤️": Star,
};
const ViewIcon = ({ icon, color }: { icon?: string; color?: string }) => {
  const Glyph = VIEW_ICONS[icon ?? "star"];
  if (Glyph) return <Glyph size={15} aria-hidden style={color ? { color } : undefined} />;
  return <span aria-hidden className="text-[13px] leading-none">{icon}</span>;
};
const BTN = "min-h-9! px-3! py-0! text-[13px]! font-semibold!";

export interface SavedViewsProps extends GuiCommonProps {
  views?: SavedView[];
  activeId?: string;
  onSelect?: (view: SavedView) => void;
  onChange?: (views: SavedView[]) => void;
  /** Shows the "unsaved changes" dot + save button on the active view. */
  dirty?: boolean;
  onSaveCurrent?: () => void;
}

export function SavedViews({
  views: viewsProp, activeId: activeProp, onSelect, onChange,
  dirty, onSaveCurrent, locale, lang = locale ?? "ar", dir, className,
}: SavedViewsProps) {
  const [views, setViews] = useState<SavedView[]>(viewsProp ?? DEMO_VIEWS);
  const [activeId, setActiveId] = useState(activeProp ?? "unpaid");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("star");
  const [confirmDelete, setConfirmDelete] = useState<SavedView | null>(null);
  const { toasts, push, dismiss, pause, resume } = useToasts();
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  // Follow external prop changes without breaking uncontrolled demo edits:
  // the effect only runs when the parent actually passes a new array/id.
  const viewsSig = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!viewsProp) return;
    const sig = JSON.stringify(viewsProp);
    if (viewsSig.current !== undefined && viewsSig.current !== sig) setViews(viewsProp);
    viewsSig.current = sig;
  }, [viewsProp]);
  useEffect(() => { if (activeProp) setActiveId(activeProp); }, [activeProp]);

  const commit = (next: SavedView[]) => { setViews(next); onChange?.(next); };
  const select = (v: SavedView) => { setActiveId(v.id); onSelect?.(v); };
  const sorted = [...views].sort((a, b) => Number(b.pinned ?? false) - Number(a.pinned ?? false));

  const rename = (id: string) => {
    const name = draftName.trim();
    if (name) commit(views.map((v) => (v.id === id ? { ...v, name } : v)));
    setEditingId(null);
    requestAnimationFrame(() => tabRefs.current.get(id)?.focus());
  };
  const duplicate = (v: SavedView) => {
    const copy = { ...v, id: uid(), name: `${v.name} ${t(lang, "(copy)", "(نسخة)")}`, isDefault: false };
    commit([...views, copy]); select(copy);
    push({ title: t(lang, "View duplicated", "اتعملت نسخة من العرض") });
  };
  const remove = (v: SavedView) => {
    const index = views.findIndex((x) => x.id === v.id);
    const next = views.filter((x) => x.id !== v.id);
    commit(next);
    if (activeId === v.id && next[0]) select(next[0]);
    setConfirmDelete(null);
    push({
      title: t(lang, `Deleted “${v.name}”`, `اتحذف «${v.name}»`),
      action: { label: t(lang, "Undo", "تراجع"), onClick: () => {
        // Re-insert at the original spot, keeping any edits made since.
        setViews((current) => {
          if (current.some((x) => x.id === v.id)) return current;
          const restored = [...current];
          restored.splice(Math.min(index, restored.length), 0, v);
          onChange?.(restored);
          return restored;
        });
      } },
    });
  };
  const create = () => {
    const name = newName.trim();
    if (!name) return;
    const view: SavedView = { id: uid(), name, icon: newIcon, count: 0 };
    commit([...views, view]); select(view);
    setCreating(false); setNewName("");
    push({ title: t(lang, `Saved view “${name}”`, `اتحفظ العرض «${name}»`),
      hint: t(lang, "Current filters were stored with it.", "الفلاتر الحالية اتحفظت معاه.") });
  };

  return (
    <GuiRoot lang={lang} dir={dir} className={`min-w-0 max-w-full ${className ?? ""}`}>
      <Card className="p-4">
        <div className="mb-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <Bookmark size={16} aria-hidden style={{ color: "var(--gui-brand)" }} />
          <h3 className="text-[15px] font-bold">{t(lang, "Saved views", "العروض المحفوظة")}</h3>
          <span className="hidden text-[13px] gui-muted lg:inline">
            {t(lang, "One click back to the filters you use daily", "ضغطة واحدة ترجعك للفلاتر اللي بتستخدمها كل يوم")}
          </span>
          <Button size="sm" variant="soft" className={`ms-auto ${BTN}`} onClick={() => setCreating(true)}>
            <Plus size={15} aria-hidden />{t(lang, "Save current", "احفظ الحالي")}
          </Button>
        </div>

        <div className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 py-0.5" role="group"
          aria-label={t(lang, "Saved views", "العروض المحفوظة")}
          onKeyDown={(e) => {
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
            const buttons = sorted.map((v) => tabRefs.current.get(v.id)).filter(Boolean) as HTMLButtonElement[];
            const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
            if (i < 0) return;
            e.preventDefault();
            const rtl = e.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
            const delta = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
            const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1
              : (i + delta + buttons.length) % buttons.length;
            buttons[next]?.focus();
          }}>
          {sorted.map((v) => {
            const active = v.id === activeId;
            if (editingId === v.id) {
              return (
                <span key={v.id} className="flex h-9 flex-none items-center gap-1 rounded-full py-0.5 pe-1 ps-2.5 max-sm:h-10"
                  style={{ border: "1.5px solid var(--gui-brand)", background: "var(--gui-surface)" }}>
                  <ViewIcon icon={v.icon} color={v.color} />
                  <input autoFocus value={draftName} onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") rename(v.id);
                      if (e.key === "Escape") { setEditingId(null); requestAnimationFrame(() => tabRefs.current.get(v.id)?.focus()); }
                    }}
                    aria-label={t(lang, "View name", "اسم العرض")} aria-invalid={!draftName.trim()}
                    className="h-8 w-32 bg-transparent text-[13px] font-semibold outline-none" />
                  <IconButton label={t(lang, "Save name", "احفظ الاسم")} className="size-7!" onClick={() => rename(v.id)}>
                    <Check size={14} aria-hidden />
                  </IconButton>
                  <IconButton label={t(lang, "Cancel", "إلغاء")} className="size-7!" onClick={() => setEditingId(null)}>
                    <X size={14} aria-hidden />
                  </IconButton>
                </span>
              );
            }
            return (
              <span key={v.id} className="group flex h-9 flex-none items-center rounded-full pe-1 transition-colors max-sm:h-10"
                style={active
                  ? { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)",
                      border: "1px solid color-mix(in srgb,var(--gui-brand) 45%,transparent)" }
                  : { background: "var(--gui-surface)", border: "1px solid var(--gui-line)" }}>
                <button type="button" aria-pressed={active} onClick={() => select(v)}
                  ref={(el) => { if (el) tabRefs.current.set(v.id, el); else tabRefs.current.delete(v.id); }}
                  aria-label={v.name
                    + (v.isDefault ? t(lang, " (default)", " (الافتراضي)") : "")
                    + (v.pinned ? t(lang, " (pinned)", " (مثبّت)") : "")
                    + (active && dirty ? t(lang, " (unsaved changes)", " (تغييرات غير محفوظة)") : "")}
                  className="flex h-full items-center gap-1.5 whitespace-nowrap rounded-full ps-3 text-[13px] font-semibold">
                  <ViewIcon icon={v.icon} color={active ? undefined : v.color} />
                  {v.name}
                  {v.isDefault && <Star size={13} aria-hidden style={{ fill: "currentColor" }} />}
                  {v.pinned && <Pin size={13} aria-hidden style={{ opacity: .75 }} />}
                  {typeof v.count === "number" && (
                    <span className="gui-num rounded-full px-1.5 py-px text-[11px] font-bold"
                      style={{ background: active ? "color-mix(in srgb,var(--gui-brand) 16%,transparent)" : "var(--gui-surface-2)",
                        color: active ? "inherit" : "var(--gui-muted)" }}>
                      {fmtNum(v.count, lang)}
                    </span>
                  )}
                  {active && dirty && (
                    <span className="gui-dot gui-dot-pulse" style={{ background: "var(--gui-accent)", color: "var(--gui-accent)" }}
                      title={t(lang, "Unsaved filter changes", "في تغييرات فلاتر لسه ما اتحفظتش")} aria-hidden />
                  )}
                </button>
                <Dropdown label={t(lang, `Actions for ${v.name}`, `إجراءات ${v.name}`)} trigger={
                  <span className="grid size-7 cursor-pointer place-items-center rounded-full opacity-60 transition-opacity hover:opacity-100">
                    <MoreHorizontal size={15} aria-hidden />
                  </span>
                }>
                  {(close) => (
                    <>
                      <MenuItem icon={<Pencil size={15} aria-hidden />}
                        onClick={() => { setEditingId(v.id); setDraftName(v.name); close(); }}>
                        {t(lang, "Rename", "إعادة تسمية")}
                      </MenuItem>
                      <MenuItem icon={<Copy size={15} aria-hidden />} onClick={() => { duplicate(v); close(); }}>
                        {t(lang, "Duplicate", "تكرار")}
                      </MenuItem>
                      <MenuItem icon={<Pin size={15} aria-hidden />} checked={v.pinned}
                        onClick={() => { commit(views.map((x) => x.id === v.id ? { ...x, pinned: !x.pinned } : x)); close(); }}>
                        {v.pinned ? t(lang, "Unpin", "إلغاء التثبيت") : t(lang, "Pin first", "ثبّت في الأول")}
                      </MenuItem>
                      <MenuItem icon={<Star size={15} aria-hidden />} checked={v.isDefault}
                        onClick={() => { commit(views.map((x) => ({ ...x, isDefault: x.id === v.id }))); close(); }}>
                        {t(lang, "Make default", "خليه الافتراضي")}
                      </MenuItem>
                      <MenuSeparator />
                      <MenuItem danger icon={<Trash2 size={15} aria-hidden />}
                        disabled={views.length <= 1}
                        onClick={() => { setConfirmDelete(v); close(); }}>
                        {t(lang, "Delete view", "حذف العرض")}
                      </MenuItem>
                    </>
                  )}
                </Dropdown>
              </span>
            );
          })}
          <button type="button" onClick={() => setCreating(true)}
            className="flex h-9 flex-none items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors hover:text-[var(--gui-ink)] max-sm:h-10"
            style={{ border: "1px dashed var(--gui-line-strong)", color: "var(--gui-muted)" }}>
            <Plus size={15} aria-hidden />{t(lang, "New view", "عرض جديد")}
          </button>
        </div>

        {views.length === 0 && (
          <p className="mt-2.5 text-[13px] gui-muted" role="status">
            {t(lang, "No saved views yet — save the current filters to get back in one click.",
              "لسه مفيش عروض محفوظة — احفظ الفلاتر الحالية عشان ترجعلها بضغطة.")}
          </p>
        )}
        {dirty && (
          <p role="status" className="gui-pop mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[.7rem] px-3 py-1.5 text-[13px] font-medium leading-relaxed"
            style={{ background: "var(--gui-accent-soft)", color: "var(--gui-warning)" }}>
            <LayoutGrid size={15} aria-hidden />
            {t(lang, "Filters changed since this view was saved.", "الفلاتر اتغيرت من آخر مرة اتحفظ فيها العرض دا.")}
            <button type="button" className="min-h-8 px-1 font-semibold underline underline-offset-2"
              onClick={() => { onSaveCurrent?.(); push({ title: t(lang, "View updated", "اتحدّث العرض") }); }}>
              {t(lang, "Update view", "حدّث العرض")}
            </button>
          </p>
        )}
      </Card>

      <Modal open={creating} onClose={() => setCreating(false)} lang={lang} width={420}
        title={t(lang, "Save current filters as a view", "احفظ الفلاتر الحالية كعرض")}
        description={t(lang, "Give it a name you'll recognise in one glance.",
          "ادّيله اسم تعرفه من أول نظرة.")}>
        <div className="grid gap-3.5">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t(lang, "Icon", "الأيقونة")}
            onKeyDown={(e) => {
              if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
              const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
              const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
              if (i < 0) return;
              e.preventDefault();
              const rtl = e.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
              const delta = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
              const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1
                : (i + delta + buttons.length) % buttons.length;
              buttons[next]?.focus(); buttons[next]?.click();
            }}>
            {["star", "wallet", "sun", "building", "whale", "flame", "package", "pin"].map((icon) => (
              <button key={icon} type="button" role="radio" aria-checked={newIcon === icon}
                aria-label={t(lang, `Icon ${icon}`, `أيقونة ${icon}`)}
                tabIndex={newIcon === icon ? 0 : -1}
                onClick={() => setNewIcon(icon)}
                className="grid size-10 place-items-center rounded-[.65rem] transition-colors"
                style={newIcon === icon
                  ? { background: "var(--gui-brand-soft)", border: "1.5px solid var(--gui-brand)", color: "var(--gui-brand-strong)" }
                  : { background: "var(--gui-surface)", border: "1px solid var(--gui-line)", color: "var(--gui-muted)" }}>
                <ViewIcon icon={icon} />
              </button>
            ))}
          </div>
          <Input autoFocus data-autofocus value={newName} onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") create(); }}
            placeholder={t(lang, "e.g. Unpaid Cairo orders", "مثال: طلبات القاهرة غير المدفوعة")}
            aria-label={t(lang, "View name", "اسم العرض")} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" className={BTN} onClick={() => setCreating(false)}>{t(lang, "Cancel", "إلغاء")}</Button>
            <Button variant="accent" className={BTN} disabled={!newName.trim()} onClick={create}>
              {t(lang, "Save view", "احفظ العرض")}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} lang={lang} width={400}
        title={t(lang, "Delete this view?", "تحذف العرض دا؟")}
        description={confirmDelete
          ? t(lang, `“${confirmDelete.name}” will be removed. Your orders are not affected.`,
              `«${confirmDelete.name}» هيتشال. طلباتك مش هتتأثر.`)
          : undefined}>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" className={BTN} onClick={() => setConfirmDelete(null)}>{t(lang, "Keep it", "خلّيه")}</Button>
          <Button variant="danger" className={BTN} onClick={() => confirmDelete && remove(confirmDelete)}>
            <Trash2 size={16} aria-hidden />{t(lang, "Delete", "حذف")}
          </Button>
        </div>
      </Modal>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}
