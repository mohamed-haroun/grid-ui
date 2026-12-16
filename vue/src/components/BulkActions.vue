<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Archive, CheckCheck, Download, Tag, Trash2, UserRoundPlus, X } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiDropdown from "./primitives/GuiDropdown.vue";
import GuiMenuItem from "./primitives/GuiMenuItem.vue";
import GuiProgressBar from "./primitives/GuiProgressBar.vue";
import ToastStack from "./primitives/ToastStack.vue";
import { fmtMoney, fmtNum, useLang, useToasts, type GuiCommonProps } from "../lib/utils";

export type BulkAction = "assign" | "tag" | "export" | "archive" | "delete";
const props = withDefaults(
  defineProps<GuiCommonProps & {
    variant?: "floating" | "inline";
    /** Omit for the self-contained demo (starts at 4). */
    count?: number;
    totalAmount?: number;
  }>(),
  { variant: "floating", totalAmount: 18460 },
);
const emit = defineEmits<{ clear: []; action: [action: BulkAction, payload?: string] }>();
const { lang, tr } = useLang(props);
const PEOPLE = ["أحمد الشاذلي", "سارة محمود", "كريم سامي", "نورهان خالد"];
const TAGS = ["أولوية عالية", "عميل VIP", "يحتاج متابعة", "شحن سريع"];
const demoCount = ref(4);
const count = computed(() => props.count ?? demoCount.value);
const confirmingDelete = ref(false);
const busy = ref<string | null>(null);
const progress = ref(0);
const { toasts, push, dismiss } = useToasts();
watch(count, (c) => { if (c === 0) confirmingDelete.value = false; });

function run(action: BulkAction, payload?: string) {
  busy.value = action;
  progress.value = 0;
  const started = Date.now();
  const n = count.value;
  const tick = () => {
    const pct = Math.min(100, ((Date.now() - started) / 900) * 100);
    progress.value = pct;
    if (pct < 100) requestAnimationFrame(tick);
    else {
      busy.value = null;
      confirmingDelete.value = false;
      emit("action", action, payload);
      const labels: Record<BulkAction, [string, string]> = {
        assign: [`Assigned ${n} orders to ${payload}`, `اتعيّن ${fmtNum(n, lang.value)} طلب لـ${payload}`],
        tag: [`Tagged ${n} orders “${payload}”`, `اتوسم ${fmtNum(n, lang.value)} طلب بـ«${payload}»`],
        export: [`Exported ${n} orders to CSV`, `اتصدّر ${fmtNum(n, lang.value)} طلب لملف CSV`],
        archive: [`Archived ${n} orders`, `اتأرشف ${fmtNum(n, lang.value)} طلب`],
        delete: [`Deleted ${n} orders`, `اتحذف ${fmtNum(n, lang.value)} طلب`],
      };
      push({
        title: tr(labels[action][0], labels[action][1]),
        tone: action === "delete" ? "danger" : "success",
        action: { label: tr("Undo", "تراجع"), onClick: () => { if (props.count === undefined) demoCount.value = n; } },
      });
      if (props.count === undefined && action !== "export") demoCount.value = 0;
      if (action !== "export") emit("clear");
    }
  };
  requestAnimationFrame(tick);
}
function onToolbarKey(e: KeyboardEvent) {
  if (e.key === "Escape" && confirmingDelete.value) { confirmingDelete.value = false; return; }
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
  const buttons = Array.from((e.currentTarget as HTMLElement)
    .querySelectorAll<HTMLButtonElement>(":scope > button:not(:disabled), :scope > div > button:not(:disabled)"));
  const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  const rtl = (e.currentTarget as HTMLElement).closest("[dir]")?.getAttribute("dir") === "rtl";
  const delta = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
  const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1
    : (i + delta + buttons.length) % buttons.length;
  buttons[next]?.focus();
}
function clear() {
  if (props.count === undefined) demoCount.value = 0;
  emit("clear");
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir" class="min-w-0 max-w-full">
    <div v-if="count === 0" class="gui-inset flex flex-wrap items-center gap-x-2.5 gap-y-2 px-3.5 py-2.5 text-[13px] gui-muted">
      <CheckCheck :size="16" aria-hidden="true" style="color: var(--gui-brand)" />
      {{ tr("Select rows in the table and bulk actions appear here.", "حدّد صفوف من الجدول وهتظهر هنا الإجراءات الجماعية.") }}
      <GuiButton size="sm" variant="soft" class="ms-auto min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" @click="demoCount = 4">
        {{ tr("Try selecting 4", "جرّب تحديد ٤") }}
      </GuiButton>
    </div>
    <div v-else role="toolbar" :aria-label="tr('Bulk actions', 'إجراءات جماعية')" :aria-busy="!!busy" @keydown="onToolbarKey"
      :class="['gui-pop scrollbar-none flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto px-2 py-1.5', variant === 'floating' ? 'sticky bottom-4 z-40 mx-auto w-fit rounded-2xl sm:rounded-full' : 'rounded-[.8rem]']"
      :style="variant === 'floating'
        ? { background: 'var(--gui-ink)', color: 'var(--gui-bg)', boxShadow: 'var(--gui-shadow-lg)', border: '1px solid color-mix(in srgb,var(--gui-ink) 70%,white)' }
        : { background: 'var(--gui-brand-soft)', border: '1.5px solid color-mix(in srgb,var(--gui-brand) 30%,transparent)' }">
      <span class="flex shrink-0 items-center gap-2 ps-1.5 text-[13px] font-semibold">
        <span class="gui-num grid size-7 place-items-center rounded-full text-[13px] font-bold"
          style="background: var(--gui-accent); color: var(--gui-accent-ink)">{{ fmtNum(count, lang) }}</span>
        <span class="grid leading-tight">
          <span>{{ tr("selected", "محدّد") }}</span>
          <span v-if="totalAmount" class="gui-num text-[11px] font-medium opacity-80">{{ fmtMoney(totalAmount, lang) }}</span>
        </span>
      </span>
      <span aria-hidden="true" class="mx-1 h-6 w-px shrink-0" style="background: color-mix(in srgb,currentColor 18%,transparent)" />
      <span v-if="busy" class="min-w-36 flex-1 px-2">
        <GuiProgressBar :value="progress" :label="tr('Working…', 'جاري التنفيذ…')" />
      </span>
      <template v-else-if="confirmingDelete">
        <span class="whitespace-nowrap text-[13px] font-semibold">
          {{ tr(`Delete ${count} orders for good?`, `تحذف ${fmtNum(count, lang)} طلب نهائيًا؟`) }}
        </span>
        <GuiButton size="sm" variant="danger" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" @click="run('delete')">
          <Trash2 :size="15" aria-hidden="true" />{{ tr("Yes, delete", "أيوه، احذف") }}
        </GuiButton>
        <GuiButton size="sm" variant="ghost" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" @click="confirmingDelete = false">{{ tr("Keep them", "خلّيهم") }}</GuiButton>
      </template>
      <template v-else>
        <GuiDropdown align="start" :label="tr('Assign to', 'عيّن لـ')">
          <template #trigger>
            <GuiButton size="sm" variant="quiet" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" :class="variant === 'floating' ? 'hover:bg-white/10! hover:text-inherit!' : undefined" :style="variant === 'floating' ? { color: 'inherit' } : undefined">
              <UserRoundPlus :size="15" aria-hidden="true" />{{ tr("Assign", "تعيين") }}
            </GuiButton>
          </template>
          <template #default="{ close }">
            <p class="gui-eyebrow px-3 pb-1 pt-2">{{ tr("Assign to", "عيّن لـ") }}</p>
            <GuiMenuItem v-for="p in PEOPLE" :key="p" @click="run('assign', p); close()">{{ p }}</GuiMenuItem>
          </template>
        </GuiDropdown>
        <GuiDropdown align="start" :label="tr('Add tag', 'أضف وسم')">
          <template #trigger>
            <GuiButton size="sm" variant="quiet" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" :class="variant === 'floating' ? 'hover:bg-white/10! hover:text-inherit!' : undefined" :style="variant === 'floating' ? { color: 'inherit' } : undefined">
              <Tag :size="15" aria-hidden="true" />{{ tr("Tag", "وسم") }}
            </GuiButton>
          </template>
          <template #default="{ close }">
            <p class="gui-eyebrow px-3 pb-1 pt-2">{{ tr("Add tag", "أضف وسم") }}</p>
            <GuiMenuItem v-for="tag in TAGS" :key="tag" @click="run('tag', tag); close()">{{ tag }}</GuiMenuItem>
          </template>
        </GuiDropdown>
        <GuiButton size="sm" variant="quiet" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" :class="variant === 'floating' ? 'hover:bg-white/10! hover:text-inherit!' : undefined" :style="variant === 'floating' ? { color: 'inherit' } : undefined" @click="run('export')">
          <Download :size="15" aria-hidden="true" />{{ tr("Export", "تصدير") }}
        </GuiButton>
        <GuiButton size="sm" variant="quiet" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" :class="variant === 'floating' ? 'hover:bg-white/10! hover:text-inherit!' : undefined" :style="variant === 'floating' ? { color: 'inherit' } : undefined" @click="run('archive')">
          <Archive :size="15" aria-hidden="true" />{{ tr("Archive", "أرشفة") }}
        </GuiButton>
        <GuiButton size="sm" variant="danger-soft" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" @click="confirmingDelete = true">
          <Trash2 :size="15" aria-hidden="true" />{{ tr("Delete", "حذف") }}
        </GuiButton>
      </template>
      <button type="button" class="gui-icon-btn ms-1 size-9! shrink-0 max-sm:size-10!" :aria-label="tr('Clear selection', 'إلغاء التحديد')"
        :style="variant === 'floating' ? { color: 'inherit' } : undefined" @click="clear">
        <X :size="16" aria-hidden="true" />
      </button>
    </div>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
