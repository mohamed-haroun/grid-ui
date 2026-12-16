<script setup lang="ts">
import { computed, ref } from "vue";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import GuiButton from "../primitives/GuiButton.vue";
import { fmtDate, fmtNum, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & {
    /** ISO date → dot count/labels */
    events?: Record<string, number>;
    min?: string; max?: string;
  }>(),
  { events: () => ({}) },
);
/** v-model = ISO yyyy-mm-dd */
const model = defineModel<string>({ default: () => new Date().toISOString().slice(0, 10) });
const emit = defineEmits<{ change: [date: string] }>();
const { lang, tr } = useLang(props);
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const cursor = ref((() => {
  const base = new Date(`${model.value}T12:00:00`);
  return new Date(base.getFullYear(), base.getMonth(), 1);
})());
const title = computed(() =>
  new Intl.DateTimeFormat(lang.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { month: "long", year: "numeric" })
    .format(cursor.value));
const firstDay = computed(() => (lang.value === "ar" ? 6 : 1)); // Sat (ar-EG) / Mon (en-GB)
const weekdays = computed(() =>
  Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(lang.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "short" })
      .format(new Date(2026, 11, 13 + ((firstDay.value + i) % 7)))));
const cells = computed<Array<Date | null>>(() => {
  const first = cursor.value;
  const offset = (first.getDay() - firstDay.value + 7) % 7;
  return [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate() },
      (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1)),
  ];
});
const todayIso = iso(new Date());
const dayLabel = (d: Date) => {
  const base = fmtDate(d, lang.value, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const n = props.events[iso(d)];
  return n ? `${base} — ${tr(`${n} events`, `${fmtNum(n, lang.value)} حدث`)}` : base;
};
function onGridKey(e: KeyboardEvent) {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-day]");
  if (!btn) return;
  const rtl = lang.value === "ar";
  const delta = e.key === "ArrowRight" ? (rtl ? -1 : 1)
    : e.key === "ArrowLeft" ? (rtl ? 1 : -1)
    : e.key === "ArrowDown" ? 7 : e.key === "ArrowUp" ? -7
    : e.key === "PageDown" ? 30 : e.key === "PageUp" ? -30
    : e.key === "Home" ? -((new Date(`${btn.dataset.day}T12:00:00`).getDay() - firstDay.value + 7) % 7)
    : e.key === "End" ? 6 - ((new Date(`${btn.dataset.day}T12:00:00`).getDay() - firstDay.value + 7) % 7) : 0;
  if (!delta) return;
  e.preventDefault();
  const cur = new Date(`${btn.dataset.day}T12:00:00`);
  cur.setDate(cur.getDate() + delta);
  if (cur.getMonth() !== cursor.value.getMonth())
    cursor.value = new Date(cur.getFullYear(), cur.getMonth(), 1);
  requestAnimationFrame(() =>
    (btn.closest("[role='grid']") as HTMLElement)
      ?.querySelector<HTMLButtonElement>(`[data-day="${iso(cur)}"]:not([disabled])`)?.focus());
}
function pick(d: Date) {
  model.value = iso(d);
  emit("change", model.value);
}
function jumpToday() {
  const n = new Date();
  cursor.value = new Date(n.getFullYear(), n.getMonth(), 1);
  pick(n);
}
const disabledDay = (d: Date) => {
  const s = iso(d);
  return !!((props.min && s < props.min) || (props.max && s > props.max));
};
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="gui-card p-4">
      <div class="mb-3 flex items-center gap-2">
        <h3 class="min-w-0 flex-1 truncate font-extrabold">{{ title }}</h3>
        <GuiButton size="sm" variant="soft" @click="jumpToday">{{ tr("Today", "النهارده") }}</GuiButton>
        <button type="button" class="gui-icon-btn" style="width: 2.75rem; height: 2.75rem" :aria-label="tr('Previous month', 'الشهر اللي قبله')"
          @click="cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1)">
          <ChevronLeft :size="17" aria-hidden="true" class="rtl:rotate-180" />
        </button>
        <button type="button" class="gui-icon-btn" style="width: 2.75rem; height: 2.75rem" :aria-label="tr('Next month', 'الشهر اللي بعده')"
          @click="cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)">
          <ChevronRight :size="17" aria-hidden="true" class="rtl:rotate-180" />
        </button>
      </div>
      <div class="grid grid-cols-7 gap-1 text-center" role="grid" :aria-label="title" @keydown="onGridKey">
        <span v-for="(w, i) in weekdays" :key="i" class="py-1 text-[11px] font-extrabold gui-faint" aria-hidden="true">{{ w }}</span>
        <template v-for="(d, i) in cells" :key="i">
          <span v-if="!d" />
          <button v-else type="button" :disabled="disabledDay(d)" :data-day="iso(d)"
            :tabindex="model === iso(d) || (iso(d) === todayIso && !cells.some((c) => c && iso(c) === model)) || (d.getDate() === 1 && !cells.some((c) => c && (iso(c) === model || iso(c) === todayIso))) ? 0 : -1"
            class="gui-num relative grid h-11 place-items-center text-sm font-bold transition-all enabled:hover:-translate-y-px disabled:opacity-30"
            style="border-radius: var(--radius-md)"
            :aria-label="dayLabel(d)"
            :aria-current="iso(d) === todayIso ? 'date' : undefined"
            :aria-pressed="model === iso(d)"
            :style="model === iso(d)
              ? { background: 'var(--gui-brand)', color: 'var(--gui-brand-ink)', boxShadow: iso(d) === todayIso ? 'inset 0 0 0 2px var(--gui-brand-ink)' : undefined }
              : iso(d) === todayIso
                ? { background: 'var(--gui-accent-soft)', color: 'var(--gui-ink)', boxShadow: 'inset 0 0 0 2px var(--gui-accent)' }
                : undefined"
            @click="pick(d)">
            {{ fmtNum(d.getDate(), lang) }}
            <span v-if="events[iso(d)]" class="absolute bottom-1 flex gap-0.5" aria-hidden="true">
              <span v-for="n in Math.min(events[iso(d)], 3)" :key="n" class="size-1 rounded-full"
                :style="{ background: model === iso(d) ? 'var(--gui-brand-ink)' : 'var(--gui-accent)' }" />
            </span>
          </button>
        </template>
      </div>
    </div>
  </GuiRoot>
</template>
