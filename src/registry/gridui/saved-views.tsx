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
  Bookmark, Check, Copy, LayoutGrid, MoreHorizontal, Pencil, Pin, Plus, Star, Trash2, X,
} from "lucide-react";
import {
  Button, Card, Dropdown, GuiRoot, IconButton, Input, MenuItem, MenuSeparator, Modal,
  ToastStack, cn, fmtNum, t, uid, useToasts, type GuiCommonProps,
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
  { id: "all", name: "كل الطلبات", icon: "🗂️", count: 128, isDefault: true },
  { id: "unpaid", name: "غير مدفوعة", icon: "💸", color: "#c62828", count: 23, pinned: true, filters: { statuses: ["pending", "overdue", "partial"] } },
  { id: "today", name: "طلبات النهارده", icon: "☀️", color: "#d97706", count: 14, filters: { datePreset: "today" } },
  { id: "cairo", name: "القاهرة والجيزة", icon: "🏙️", color: "#0369a1", count: 83, shared: true, filters: { cities: ["القاهرة", "الجيزة"] } },
  { id: "big", name: "طلبات كبيرة +5000", icon: "🐋", color: "#6d28d9", count: 9 },
];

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
  const [newIcon, setNewIcon] = useState("⭐");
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
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Bookmark size={17} aria-hidden style={{ color: "var(--gui-brand)" }} />
          <h3 className="font-extrabold">{t(lang, "Saved views", "العروض المحفوظة")}</h3>
          <span className="hidden text-sm gui-muted md:inline">
            {t(lang, "One click back to the filters you use daily", "ضغطة واحدة ترجعك للفلاتر اللي بتستخدمها كل يوم")}
          </span>
          <Button size="sm" variant="soft" className="ms-auto" onClick={() => setCreating(true)}>
            <Plus size={15} aria-hidden />{t(lang, "Save current", "احفظ الحالي")}
          </Button>
        </div>

        <div className="gui-scroll flex gap-2 overflow-x-auto pb-1" role="group"
          aria-label={t(lang, "Saved views", "العروض المحفوظة")}>
          {sorted.map((v) => {
            const active = v.id === activeId;
            if (editingId === v.id) {
              return (
                <span key={v.id} className="flex flex-none items-center gap-1.5 rounded-full p-1 ps-3"
                  style={{ border: "1.5px solid var(--gui-brand)", background: "var(--gui-surface)" }}>
                  <span aria-hidden>{v.icon ?? "⭐"}</span>
                  <input autoFocus value={draftName} onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") rename(v.id);
                      if (e.key === "Escape") { setEditingId(null); requestAnimationFrame(() => tabRefs.current.get(v.id)?.focus()); }
                    }}
                    aria-label={t(lang, "View name", "اسم العرض")} aria-invalid={!draftName.trim()}
                    className="min-h-11 w-36 bg-transparent text-sm font-bold outline-none" />
                  <IconButton label={t(lang, "Save name", "احفظ الاسم")} onClick={() => rename(v.id)}>
                    <Check size={15} aria-hidden />
                  </IconButton>
                  <IconButton label={t(lang, "Cancel", "إلغاء")} onClick={() => setEditingId(null)}>
                    <X size={15} aria-hidden />
                  </IconButton>
                </span>
              );
            }
            return (
              <span key={v.id} className={cn("group flex flex-none items-center rounded-full transition-all")}
                style={active
                  ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)", boxShadow: "0 8px 18px -8px var(--gui-brand)" }
                  : { background: "var(--gui-surface-2)", border: "1.5px solid var(--gui-line)" }}>
                <button type="button" aria-pressed={active} onClick={() => select(v)}
                  ref={(el) => { if (el) tabRefs.current.set(v.id, el); else tabRefs.current.delete(v.id); }}
                  aria-label={v.name
                    + (v.isDefault ? t(lang, " (default)", " (الافتراضي)") : "")
                    + (v.pinned ? t(lang, " (pinned)", " (مثبّت)") : "")
                    + (active && dirty ? t(lang, " (unsaved changes)", " (تغييرات غير محفوظة)") : "")}
                  className="flex min-h-11 items-center gap-2 py-2 ps-3.5 text-sm font-extrabold">
                  <span aria-hidden>{v.icon ?? "⭐"}</span>
                  {v.name}
                  {v.isDefault && <Star size={13} aria-hidden style={{ fill: "currentColor" }} />}
                  {v.pinned && <Pin size={13} aria-hidden style={{ opacity: .75 }} />}
                  {typeof v.count === "number" && (
                    <span className="gui-num rounded-full px-2 py-0.5 text-xs"
                      style={{ background: active ? "rgb(255 255 255/.22)" : "var(--gui-surface)",
                        color: active ? "inherit" : "var(--gui-muted)", border: active ? undefined : "1px solid var(--gui-line)" }}>
                      {fmtNum(v.count, lang)}
                    </span>
                  )}
                  {active && dirty && (
                    <span className="gui-dot gui-dot-pulse" style={{ background: "var(--gui-accent)", color: "var(--gui-accent)" }}
                      title={t(lang, "Unsaved filter changes", "في تغييرات فلاتر لسه ما اتحفظتش")} aria-hidden />
                  )}
                </button>
                <Dropdown label={t(lang, `Actions for ${v.name}`, `إجراءات ${v.name}`)} trigger={
                  <span className="grid size-11 cursor-pointer place-items-center rounded-full opacity-70 transition-opacity hover:opacity-100">
                    <MoreHorizontal size={16} aria-hidden />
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
            className="flex min-h-11 flex-none items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-extrabold transition-all hover:-translate-y-px"
            style={{ border: "1.5px dashed var(--gui-line-strong)", color: "var(--gui-muted)" }}>
            <Plus size={15} aria-hidden />{t(lang, "New view", "عرض جديد")}
          </button>
        </div>

        {views.length === 0 && (
          <p className="mt-3 text-sm gui-muted" role="status">
            {t(lang, "No saved views yet — save the current filters to get back in one click.",
              "لسه مفيش عروض محفوظة — احفظ الفلاتر الحالية عشان ترجعلها بضغطة.")}
          </p>
        )}
        {dirty && (
          <p role="status" className="gui-pop mt-3 flex flex-wrap items-center gap-2 rounded-[.8rem] px-3.5 py-2.5 text-sm font-semibold leading-relaxed"
            style={{ background: "var(--gui-accent-soft)", color: "var(--gui-warning)" }}>
            <LayoutGrid size={15} aria-hidden />
            {t(lang, "Filters changed since this view was saved.", "الفلاتر اتغيرت من آخر مرة اتحفظ فيها العرض دا.")}
            <button type="button" className="min-h-11 px-1 font-extrabold underline"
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
        <div className="grid gap-4">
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
            {["⭐", "💸", "☀️", "🏙️", "🐋", "🔥", "📦", "❤️"].map((icon) => (
              <button key={icon} type="button" role="radio" aria-checked={newIcon === icon}
                aria-label={t(lang, `Icon ${icon}`, `أيقونة ${icon}`)}
                tabIndex={newIcon === icon ? 0 : -1}
                onClick={() => setNewIcon(icon)}
                className="grid size-11 place-items-center rounded-[.8rem] text-lg transition-all hover:-translate-y-0.5"
                style={newIcon === icon
                  ? { background: "var(--gui-brand-soft)", border: "2px solid var(--gui-brand)" }
                  : { background: "var(--gui-surface-2)", border: "1.5px solid var(--gui-line)" }}>
                {icon}
              </button>
            ))}
          </div>
          <Input autoFocus data-autofocus value={newName} onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") create(); }}
            placeholder={t(lang, "e.g. Unpaid Cairo orders", "مثال: طلبات القاهرة غير المدفوعة")}
            aria-label={t(lang, "View name", "اسم العرض")} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreating(false)}>{t(lang, "Cancel", "إلغاء")}</Button>
            <Button variant="accent" disabled={!newName.trim()} onClick={create}>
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
          <Button variant="ghost" onClick={() => setConfirmDelete(null)}>{t(lang, "Keep it", "خلّيه")}</Button>
          <Button variant="danger" onClick={() => confirmDelete && remove(confirmDelete)}>
            <Trash2 size={16} aria-hidden />{t(lang, "Delete", "حذف")}
          </Button>
        </div>
      </Modal>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}
