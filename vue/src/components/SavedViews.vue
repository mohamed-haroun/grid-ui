<script lang="ts">
import type { FilterState } from "./FilterBar.vue";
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
  { id: "big", name: "طلبات كبيرة +٥٠٠٠", icon: "whale", color: "#6d28d9", count: 9 },
];
</script>
<script setup lang="ts">
import { computed, ref } from "vue";
import { Building2, Check, Flame, FolderOpen, MoreHorizontal, Package, Pin, Plus, Star, Sun, Trash2, Users, Wallet, Waves, X } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiDropdown from "./primitives/GuiDropdown.vue";
import GuiMenuItem from "./primitives/GuiMenuItem.vue";
import GuiIconButton from "./primitives/GuiIconButton.vue";
import GuiModal from "./primitives/GuiModal.vue";
import ToastStack from "./primitives/ToastStack.vue";
import { fmtNum, uid, useLang, useToasts, type GuiCommonProps } from "../lib/utils";

const props = defineProps<GuiCommonProps & { dirty?: boolean }>();
/** v-model = views list; v-model:activeId = selected view. */
const model = defineModel<SavedView[]>({ default: () => DEMO_VIEWS.map((v) => ({ ...v })) });
const activeId = defineModel<string>("activeId", { default: "unpaid" });
const emit = defineEmits<{ select: [view: SavedView]; saveCurrent: [] }>();
const { lang, tr } = useLang(props);
const editingId = ref<string | null>(null);
const draftName = ref("");
const creating = ref(false);
const newName = ref("");
const newIcon = ref("pin");
const confirmDelete = ref<SavedView | null>(null);
const { toasts, push, dismiss } = useToasts();
const ICONS = ["pin", "wallet", "sun", "building", "whale", "star", "flame", "package"];

const ICON_MAP: Record<string, unknown> = {
  pin: Pin, wallet: Wallet, sun: Sun, building: Building2, whale: Waves,
  star: Star, flame: Flame, package: Package, folder: FolderOpen,
};
const iconOf = (name?: string) => ICON_MAP[name ?? "pin"] ?? null;
const sorted = computed(() =>
  [...model.value].sort((a, b) => Number(b.pinned ?? false) - Number(a.pinned ?? false)));
const activeView = computed(() => model.value.find((v) => v.id === activeId.value));

function commit(views: SavedView[]) { model.value = views; }
function select(v: SavedView) { activeId.value = v.id; emit("select", v); }
function rename(id: string) {
  if (!draftName.value.trim()) return;
  commit(model.value.map((v) => (v.id === id ? { ...v, name: draftName.value.trim() } : v)));
  editingId.value = null;
}
function duplicate(v: SavedView) {
  const copy = { ...v, id: uid(), name: `${v.name} ${tr("(copy)", "(نسخة)")}`, isDefault: false };
  commit([...model.value, copy]);
  push({ title: tr("View duplicated", "اتعملت نسخة من العرض") });
}
function togglePin(v: SavedView) {
  commit(model.value.map((x) => (x.id === v.id ? { ...x, pinned: !x.pinned } : x)));
}
function makeDefault(v: SavedView) {
  commit(model.value.map((x) => ({ ...x, isDefault: x.id === v.id })));
}
function remove(v: SavedView) {
  const before = model.value;
  commit(model.value.filter((x) => x.id !== v.id));
  if (activeId.value === v.id) activeId.value = model.value[0]?.id ?? "";
  confirmDelete.value = null;
  push({
    title: tr(`Deleted “${v.name}”`, `اتحذف «${v.name}»`), tone: "danger",
    action: { label: tr("Undo", "تراجع"), onClick: () => commit(before) },
  });
}
function onTabsKey(e: KeyboardEvent) {
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
  const buttons = Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>("[data-view-tab]"));
  const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  const rtl = (e.currentTarget as HTMLElement).closest("[dir]")?.getAttribute("dir") === "rtl";
  const delta = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
  const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1
    : (i + delta + buttons.length) % buttons.length;
  buttons[next]?.focus();
}
function create() {
  const name = newName.value.trim();
  if (!name) return;
  const view: SavedView = { id: uid(), name, icon: newIcon.value, count: 0 };
  commit([...model.value, view]);
  select(view);
  creating.value = false;
  newName.value = "";
  push({
    title: tr(`Saved view “${name}”`, `اتحفظ العرض «${name}»`),
    hint: tr("Current filters were stored with it.", "الفلاتر الحالية اتحفظت معاه."),
  });
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir" class="min-w-0 max-w-full">
    <div class="grid gap-2.5">
      <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <div class="min-w-0 flex-1">
          <h3 class="text-[15px] font-bold">{{ tr("Saved views", "العروض المحفوظة") }}</h3>
          <p class="hidden truncate text-[13px] gui-muted lg:block">{{ tr("One click back to the filters you use daily", "ضغطة واحدة ترجعك للفلاتر اللي بتستخدمها كل يوم") }}</p>
        </div>
        <GuiButton size="sm" variant="soft" class="min-h-9! px-3! py-0! text-[13px]! font-semibold!" @click="creating = true">
          <Plus :size="15" aria-hidden="true" />{{ tr("Save current", "احفظ الحالي") }}
        </GuiButton>
      </div>
      <div class="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 py-0.5" role="group"
        :aria-label="tr('Saved views', 'العروض المحفوظة')" @keydown="onTabsKey">
        <span v-for="v in sorted" :key="v.id" class="flex h-9 flex-none items-center rounded-full pe-1 transition-colors max-sm:h-10"
          :style="activeId === v.id
            ? { background: 'var(--gui-brand-soft)', color: 'var(--gui-brand-strong)', border: '1px solid color-mix(in srgb,var(--gui-brand) 45%,transparent)' }
            : { background: 'var(--gui-surface)', border: '1px solid var(--gui-line)' }">
          <span v-if="editingId === v.id" class="inline-flex items-center gap-1 ps-2.5">
            <input v-model="draftName" class="h-8 w-32 bg-transparent text-[13px] font-semibold outline-none"
              :aria-label="tr('View name', 'اسم العرض')"
              @keydown.enter="rename(v.id)" @keydown.escape="editingId = null" />
            <GuiIconButton :label="tr('Save name', 'احفظ الاسم')" class="size-7!" @click="rename(v.id)"><Check :size="14" aria-hidden="true" /></GuiIconButton>
            <GuiIconButton :label="tr('Cancel', 'إلغاء')" class="size-7!" @click="editingId = null"><X :size="14" aria-hidden="true" /></GuiIconButton>
          </span>
          <template v-else>
            <button type="button" data-view-tab :aria-pressed="activeId === v.id"
              class="flex h-full items-center gap-1.5 whitespace-nowrap rounded-full ps-3 text-[13px] font-semibold"
              @click="select(v)">
              <component :is="iconOf(v.icon)" v-if="iconOf(v.icon)" :size="15" aria-hidden="true"
                :style="v.color && activeId !== v.id ? { color: v.color } : undefined" />
              <span v-else aria-hidden="true" class="text-[13px] leading-none">{{ v.icon }}</span>{{ v.name }}
              <Star v-if="v.isDefault" :size="12" :aria-label="tr('Default view', 'العرض الافتراضي')" style="fill: currentColor" />
              <Pin v-if="v.pinned" :size="12" aria-hidden="true" style="opacity: .75" />
              <Users v-if="v.shared" :size="12" aria-hidden="true" style="opacity: .75" />
              <span v-if="v.count !== undefined" class="gui-num rounded-full px-1.5 py-px text-[11px] font-bold"
                :style="activeId === v.id
                  ? { background: 'color-mix(in srgb,var(--gui-brand) 16%,transparent)' }
                  : { background: 'var(--gui-surface-2)', color: 'var(--gui-muted)' }">{{ fmtNum(v.count, lang) }}</span>
              <span v-if="dirty && activeId === v.id" class="size-2 rounded-full"
                style="background: var(--gui-accent)" :title="tr('Unsaved filter changes', 'في تغييرات فلاتر لسه ما اتحفظتش')" aria-hidden="true" />
            </button>
            <GuiDropdown align="start" :label="tr(`Actions for ${v.name}`, `إجراءات ${v.name}`)">
              <template #trigger>
                <span class="grid size-7 cursor-pointer place-items-center rounded-full opacity-60 transition-opacity hover:opacity-100">
                  <MoreHorizontal :size="15" aria-hidden="true" />
                </span>
              </template>
              <template #default="{ close }">
                <GuiMenuItem @click="editingId = v.id; draftName = v.name; close()">{{ tr("Rename", "إعادة تسمية") }}</GuiMenuItem>
                <GuiMenuItem @click="duplicate(v); close()">{{ tr("Duplicate", "تكرار") }}</GuiMenuItem>
                <GuiMenuItem @click="togglePin(v); close()">{{ v.pinned ? tr("Unpin", "إلغاء التثبيت") : tr("Pin first", "ثبّت في الأول") }}</GuiMenuItem>
                <GuiMenuItem @click="makeDefault(v); close()">{{ tr("Make default", "خليه الافتراضي") }}</GuiMenuItem>
                <GuiMenuItem danger @click="confirmDelete = v; close()">{{ tr("Delete view", "حذف العرض") }}</GuiMenuItem>
              </template>
            </GuiDropdown>
          </template>
        </span>
        <button type="button"
          class="flex h-9 flex-none items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors hover:text-[var(--gui-ink)] max-sm:h-10"
          style="border: 1px dashed var(--gui-line-strong); color: var(--gui-muted)" @click="creating = true">
          <Plus :size="15" aria-hidden="true" />{{ tr("New view", "عرض جديد") }}
        </button>
      </div>
      <div v-if="dirty && activeView" class="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[.7rem] px-3 py-1.5 text-[13px]"
        style="background: var(--gui-accent-soft); color: var(--gui-warning)" aria-live="polite">
        <span class="min-w-0 flex-1 font-medium">{{ tr("Filters changed since this view was saved.", "الفلاتر اتغيرت من آخر مرة اتحفظ فيها العرض دا.") }}</span>
        <button type="button" class="min-h-8 px-1 font-semibold underline underline-offset-2"
          @click="emit('saveCurrent'); push({ title: tr('View updated', 'اتحدّث العرض') })">
          {{ tr("Update view", "حدّث العرض") }}
        </button>
      </div>
    </div>

    <GuiModal :open="creating" :lang="lang"
      :title="tr('Save current filters as a view', 'احفظ الفلاتر الحالية كعرض')"
      :description="tr('Give it a name you\'ll recognise in one glance.', 'ادّيله اسم تعرفه من أول نظرة.')"
      @close="creating = false">
      <div class="grid gap-3">
        <div class="flex gap-2" role="radiogroup" :aria-label="tr('Icon', 'الأيقونة')">
          <button v-for="i in ICONS" :key="i" type="button" role="radio" :aria-checked="newIcon === i"
            class="grid size-10 place-items-center rounded-[.65rem] border transition-colors"
            :style="newIcon === i
              ? { borderColor: 'var(--gui-brand)', background: 'var(--gui-brand-soft)' }
              : { borderColor: 'var(--gui-line)' }"
            @click="newIcon = i"><component :is="iconOf(i)" :size="17" aria-hidden="true" /></button>
        </div>
        <input v-model="newName" class="gui-input h-10! min-h-10! py-0! text-sm! leading-normal! max-sm:text-base!"
          :placeholder="tr('e.g. Unpaid Cairo orders', 'مثال: طلبات القاهرة غير المدفوعة')"
          :aria-label="tr('View name', 'اسم العرض')" @keydown.enter="create" />
      </div>
      <template #footer>
        <GuiButton variant="ghost" class="min-h-9! px-3! py-0! text-[13px]! font-semibold!" @click="creating = false">{{ tr("Cancel", "إلغاء") }}</GuiButton>
        <GuiButton class="min-h-9! px-3! py-0! text-[13px]! font-semibold!" :disabled="!newName.trim()" @click="create">{{ tr("Save view", "احفظ العرض") }}</GuiButton>
      </template>
    </GuiModal>

    <GuiModal :open="!!confirmDelete" :lang="lang"
      :title="tr('Delete this view?', 'تحذف العرض دا؟')"
      :description="confirmDelete ? tr(`“${confirmDelete.name}” will be removed. Your orders are not affected.`, `«${confirmDelete.name}» هيتشال. طلباتك مش هتتأثر.`) : undefined"
      @close="confirmDelete = null">
      <template #footer>
        <GuiButton variant="ghost" class="min-h-9! px-3! py-0! text-[13px]! font-semibold!" @click="confirmDelete = null">{{ tr("Keep it", "خلّيه") }}</GuiButton>
        <GuiButton variant="danger" class="min-h-9! px-3! py-0! text-[13px]! font-semibold!" @click="confirmDelete && remove(confirmDelete)">
          <Trash2 :size="16" aria-hidden="true" />{{ tr("Delete", "حذف") }}
        </GuiButton>
      </template>
    </GuiModal>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
