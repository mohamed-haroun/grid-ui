<script lang="ts">
export type ActivityKind =
  | "created" | "paid" | "status" | "comment" | "assigned" | "shipped" | "delivered" | "approved" | "edited";
export interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  actor: string;
  title: { en: string; ar: string } | string;
  detail?: string;
  at: string;
  amount?: number;
}
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
export const DEMO_ACTIVITY: ActivityEvent[] = [
  { id: "a1", kind: "comment", actor: "سارة محمود", at: hoursAgo(0.4),
    title: { en: "left a note", ar: "كتبت ملحوظة" },
    detail: "العميل طلب التوصيل بعد الساعة 6 عشان بيكون في الشغل، ويفضّل الدفع كاش عند الاستلام." },
  { id: "a2", kind: "paid", actor: "أحمد الشاذلي", at: hoursAgo(2), amount: 2425,
    title: { en: "paid half the order", ar: "دفع نص قيمة الطلب" }, detail: "تحويل بنكي — رقم العملية 884120" },
  { id: "a3", kind: "status", actor: "كريم سامي", at: hoursAgo(5),
    title: { en: "moved the order to Processing", ar: "نقل الطلب لقيد التنفيذ" } },
  { id: "a4", kind: "assigned", actor: "نورهان خالد", at: hoursAgo(26),
    title: { en: "assigned the order to كريم سامي", ar: "عيّنت الطلب لكريم سامي" } },
  { id: "a5", kind: "approved", actor: "محمد هارون", at: hoursAgo(30),
    title: { en: "approved a 10% discount", ar: "وافق على خصم 10٪" }, detail: "عميل دائم — خامس طلب الشهر دا" },
  { id: "a6", kind: "edited", actor: "سارة محمود", at: hoursAgo(49),
    title: { en: "updated the delivery address", ar: "عدّلت عنوان التوصيل" },
    detail: "من مدينة نصر لشقة 4، عمارة 12، شارع مصطفى النحاس" },
  { id: "a7", kind: "shipped", actor: "شركة الشحن", at: hoursAgo(74),
    title: { en: "picked up the parcel", ar: "استلمت الشحنة" }, detail: "رقم التتبع EG-991204" },
  { id: "a8", kind: "created", actor: "أحمد الشاذلي", at: hoursAgo(96), amount: 4850,
    title: { en: "placed the order from the store", ar: "عمل الطلب من المتجر" } },
];
</script>
<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Banknote, CheckCircle2, MessageSquareText, PackageCheck, PencilLine,
  SendHorizonal, ShieldCheck, Truck, UserRoundPlus,
} from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiCard from "./primitives/GuiCard.vue";
import GuiAvatar from "./primitives/GuiAvatar.vue";
import GuiButton from "./primitives/GuiButton.vue";
import AsyncBoundary from "./primitives/AsyncBoundary.vue";
import {
  fmtDate, fmtMoney, fmtNum, relTime, uid, useLang,
  type AsyncState, type GuiCommonProps,
} from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    state?: AsyncState; composer?: boolean; currentUser?: string;
    pageSize?: number; bare?: boolean;
  }>(),
  { state: "ready", composer: true, currentUser: "محمد هارون", pageSize: 5 },
);
const model = defineModel<ActivityEvent[]>({ default: () => DEMO_ACTIVITY.map((e) => ({ ...e })) });
const emit = defineEmits<{ retry: []; addNote: [text: string] }>();
const { lang, tr } = useLang(props);
const filter = ref<ActivityKind | "all">("all");
const shown = ref(props.pageSize);
const note = ref("");
const posting = ref(false);
const announcement = ref("");

const KIND_META: Record<ActivityKind, { icon: typeof Banknote; color: string; bg: string; en: string; ar: string }> = {
  created: { icon: PackageCheck, color: "var(--gui-brand-strong)", bg: "var(--gui-brand-soft)", en: "Created", ar: "إنشاء" },
  paid: { icon: Banknote, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Payments", ar: "مدفوعات" },
  status: { icon: CheckCircle2, color: "var(--gui-info)", bg: "var(--gui-info-soft)", en: "Status", ar: "حالة" },
  comment: { icon: MessageSquareText, color: "var(--gui-accent-strong, var(--gui-accent))", bg: "var(--gui-accent-soft)", en: "Notes", ar: "ملحوظات" },
  assigned: { icon: UserRoundPlus, color: "#6d28d9", bg: "#ede9fe", en: "Assignment", ar: "تعيين" },
  shipped: { icon: Truck, color: "var(--gui-info)", bg: "var(--gui-info-soft)", en: "Shipping", ar: "شحن" },
  delivered: { icon: PackageCheck, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Delivered", ar: "توصيل" },
  approved: { icon: ShieldCheck, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Approvals", ar: "موافقات" },
  edited: { icon: PencilLine, color: "var(--gui-muted)", bg: "var(--gui-surface-2)", en: "Edits", ar: "تعديلات" },
};
const kindsPresent = computed(() => [...new Set(model.value.map((e) => e.kind))]);
const sorted = computed(() => [...model.value].sort((a, b) => +new Date(b.at) - +new Date(a.at)));
const filtered = computed(() =>
  filter.value === "all" ? sorted.value : sorted.value.filter((e) => e.kind === filter.value));
const countOf = (k: ActivityKind) => model.value.filter((e) => e.kind === k).length;
const visible = computed(() => filtered.value.slice(0, shown.value));

function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86400_000);
  if (d.toDateString() === today.toDateString()) return tr("Today", "النهارده");
  if (d.toDateString() === yesterday.toDateString()) return tr("Yesterday", "امبارح");
  return fmtDate(d, lang.value, { weekday: "long", day: "numeric", month: "long" });
}
const groups = computed(() => {
  const out: Array<{ label: string; events: ActivityEvent[] }> = [];
  for (const e of visible.value) {
    const label = dayLabel(e.at);
    const g = out.find((x) => x.label === label);
    if (g) g.events.push(e); else out.push({ label, events: [e] });
  }
  return out;
});
function post() {
  const text = note.value.trim();
  if (!text || posting.value) return;
  posting.value = true;
  model.value = [{
    id: uid(), kind: "comment", actor: props.currentUser,
    title: { en: "left a note", ar: "كتب ملحوظة" }, detail: text,
    at: new Date().toISOString(),
  }, ...model.value];
  emit("addNote", text);
  note.value = "";
  filter.value = "all";
  shown.value = props.pageSize;
  posting.value = false;
  announcement.value = tr("Note posted.", "اتنشرت الملحوظة.");
}
const titleOf = (e: ActivityEvent) =>
  typeof e.title === "string" ? e.title : tr(e.title.en, e.title.ar);
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <component :is="bare ? 'div' : GuiCard" :class="bare ? undefined : 'p-5'">
      <h3 v-if="!bare" class="mb-4 font-extrabold">{{ tr("Activity", "سجل النشاط") }}</h3>
      <div v-if="composer" class="mb-4 flex items-start gap-3">
        <GuiAvatar :name="currentUser" :size="38" />
        <div class="grid flex-1 gap-2">
          <textarea v-model="note" class="gui-input" rows="2"
            :placeholder="tr('Write a note for the team… (Ctrl+Enter to post)', 'اكتب ملحوظة للفريق… (Ctrl+Enter للنشر)')"
            :aria-label="tr('Add a note', 'أضف ملحوظة')"
            @keydown.ctrl.enter="post" @keydown.meta.enter="post" @keydown.escape="note = ''" />
          <div class="flex flex-wrap items-center gap-2">
            <span class="min-w-0 flex-1 text-[13px] gui-faint">{{ tr("Visible to everyone on this order", "ظاهرة لكل اللي شغالين على الطلب") }}</span>
            <GuiButton size="sm" :disabled="!note.trim()" :loading="posting" @click="post">
              <SendHorizonal :size="14" aria-hidden="true" class="rtl:-scale-x-100" />
              {{ tr("Post note", "انشر الملحوظة") }}
            </GuiButton>
          </div>
        </div>
      </div>
      <div class="gui-nav-scroll -mx-1 mb-4 flex gap-1.5 px-1 py-0.5 sm:flex-wrap" role="group" :aria-label="tr('Filter activity', 'فلتر النشاط')">
        <button type="button" class="gui-chip flex-none" :data-active="filter === 'all'"
          :aria-pressed="filter === 'all'" @click="filter = 'all'; shown = pageSize">
          {{ tr("All activity", "كل النشاط") }}
          <span class="gui-count gui-num">{{ fmtNum(model.length, lang) }}</span>
        </button>
        <button v-for="k in kindsPresent" :key="k" type="button" class="gui-chip flex-none"
          :data-active="filter === k" :aria-pressed="filter === k"
          @click="filter = filter === k ? 'all' : k; shown = pageSize">
          {{ tr(KIND_META[k].en, KIND_META[k].ar) }}
          <span class="gui-count gui-num">{{ fmtNum(countOf(k), lang) }}</span>
        </button>
      </div>
      <AsyncBoundary :state="state" :lang="lang" retryable
        :empty-title="tr('No activity yet', 'لسه مفيش نشاط')"
        :empty-hint="tr('Payments, status changes and notes will show up here.', 'المدفوعات وتغييرات الحالة والملحوظات هتظهر هنا.')"
        @retry="emit('retry')">
        <p v-if="!filtered.length" class="py-8 text-center text-sm gui-muted">
          {{ tr("Nothing of this type yet.", "مفيش حاجة من النوع دا لسه.") }}
        </p>
        <div v-for="g in groups" :key="g.label" class="mb-4">
          <p class="gui-eyebrow mb-2">{{ g.label }}</p>
          <ol class="gui-timeline relative grid gap-4" style="list-style: none; margin: 0; padding: 0">
            <li v-for="e in g.events" :key="e.id" class="gui-rise relative flex gap-3.5 rounded-[.9rem] py-2.5 pe-2 transition-colors hover:bg-[var(--gui-surface-2)]">
              <span class="z-10 grid size-10 flex-none place-items-center rounded-full"
                :style="{ background: KIND_META[e.kind].bg, color: KIND_META[e.kind].color, boxShadow: '0 0 0 3px var(--gui-surface)' }">
                <component :is="KIND_META[e.kind].icon" :size="16" aria-hidden="true" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="text-sm leading-relaxed">
                  <strong>{{ e.actor }}</strong>
                  <span class="gui-muted"> {{ titleOf(e) }}</span>
                  <strong v-if="typeof e.amount === 'number'" class="gui-num ms-1.5" style="color: var(--gui-success)">{{ fmtMoney(e.amount, lang) }}</strong>
                </p>
                <p v-if="e.detail && e.kind === 'comment'" dir="auto"
                  class="mt-1.5 break-words rounded-[.7rem] px-3 py-2.5 text-sm leading-[1.8]"
                  style="background: var(--gui-surface-2); border: 1px solid var(--gui-line)">{{ e.detail }}</p>
                <p v-else-if="e.detail" dir="auto" class="mt-1 break-words text-[13px] leading-relaxed gui-muted">{{ e.detail }}</p>
                <time :datetime="e.at" class="mt-1.5 block text-[13px] gui-faint"
                  :title="fmtDate(e.at, lang, { dateStyle: 'full', timeStyle: 'short' })">{{ relTime(e.at, lang) }}</time>
              </div>
              <span class="mt-1 hidden flex-none sm:block"><GuiAvatar :name="e.actor" :size="32" /></span>
            </li>
          </ol>
        </div>
        <p role="status" class="sr-only">{{ announcement }}</p>
        <GuiButton v-if="shown < filtered.length" variant="ghost" size="sm" class="mx-auto mt-1 flex"
          @click="shown += pageSize; if (shown >= filtered.length) announcement = tr('All activity is shown.', 'كل النشاط ظاهر دلوقتي.')">
          {{ tr(`Show ${Math.min(pageSize, filtered.length - shown)} more`,
                 `اعرض ${fmtNum(Math.min(pageSize, filtered.length - shown), lang)} كمان`) }}
        </GuiButton>
      </AsyncBoundary>
    </component>
  </GuiRoot>
</template>
