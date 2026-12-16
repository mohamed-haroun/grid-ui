<script lang="ts">
export interface DateRangeValue { from: string | null; to: string | null }
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const DATE_PRESETS = [
  { key: "today", en: "Today", ar: "النهارده", range: (): DateRangeValue => { const n = new Date(); return { from: iso(n), to: iso(n) }; } },
  { key: "yesterday", en: "Yesterday", ar: "امبارح", range: (): DateRangeValue => { const n = addDays(new Date(), -1); return { from: iso(n), to: iso(n) }; } },
  { key: "week", en: "Last 7 days", ar: "آخر 7 أيام", range: (): DateRangeValue => ({ from: iso(addDays(new Date(), -6)), to: iso(new Date()) }) },
  { key: "month", en: "Last 30 days", ar: "آخر 30 يوم", range: (): DateRangeValue => ({ from: iso(addDays(new Date(), -29)), to: iso(new Date()) }) },
  { key: "this-month", en: "This month", ar: "الشهر دا", range: (): DateRangeValue => {
      const n = new Date();
      return { from: iso(new Date(n.getFullYear(), n.getMonth(), 1)), to: iso(n) };
    } },
  { key: "last-month", en: "Last month", ar: "الشهر اللي فات", range: (): DateRangeValue => {
      const n = new Date();
      return { from: iso(new Date(n.getFullYear(), n.getMonth() - 1, 1)), to: iso(new Date(n.getFullYear(), n.getMonth(), 0)) };
    } },
] as const;
</script>
<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from "vue";
import { CalendarRange, ChevronLeft, ChevronRight, X } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiField from "./primitives/GuiField.vue";
import GuiButton from "./primitives/GuiButton.vue";
import { popoverOpensUp, useLang, useOutsideClose, type GuiCommonProps } from "../lib/utils";

/* Numeral policy (matches React): Arabic text, Western digits 0-9. */
const fmtNum = (v: number, l: string = "ar") =>
  new Intl.NumberFormat(l === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(v);

const fmtDate = (d: Date | string, l: string = "ar", opts?: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(l === "ar" ? "ar-EG-u-nu-latn" : "en-GB",
    opts ?? { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));

const props = defineProps<GuiCommonProps & {
  label?: string; maxDate?: string; minDate?: string;
  error?: string; hint?: string; disabled?: boolean; id?: string;
}>();
const model = defineModel<DateRangeValue>({ default: () => DATE_PRESETS[2].range() });
const { lang, tr } = useLang(props);
const presets = DATE_PRESETS;
const isoFn = iso;
const open = ref(false);
const hover = ref<string | null>(null);
const parse = (s: string | null) => (s ? new Date(`${s}T12:00:00`) : null);
const cursor = ref((() => {
  const base = parse(model.value.from) ?? new Date();
  return new Date(base.getFullYear(), base.getMonth(), 1);
})());
const wrap = useOutsideClose(open, () => (open.value = false));
const opensUp = ref(false);
const triggerId = props.id ?? useId();
const focusedDay = ref<string | null>(null);
watch(open, async (o) => {
  if (o) {
    const base = parse(model.value.from) ?? new Date();
    cursor.value = new Date(base.getFullYear(), base.getMonth(), 1);
    focusedDay.value = model.value.from ?? iso(new Date());
    await nextTick(); opensUp.value = popoverOpensUp(wrap.value, 430);
  } else if (wrap.value?.contains(document.activeElement)) {
    wrap.value.querySelector<HTMLElement>("button")?.focus();
  }
});
const dayLabel = (d: Date) => fmtDate(d, lang.value, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
function onGridKey(e: KeyboardEvent) {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-day]");
  if (!btn) return;
  const rtl = lang.value === "ar";
  const delta = e.key === "ArrowRight" ? (rtl ? -1 : 1)
    : e.key === "ArrowLeft" ? (rtl ? 1 : -1)
    : e.key === "ArrowDown" ? 7 : e.key === "ArrowUp" ? -7 : 0;
  if (!delta) return;
  e.preventDefault();
  const cur = new Date(`${btn.dataset.day}T12:00:00`);
  cur.setDate(cur.getDate() + delta);
  const target = wrap.value?.querySelector<HTMLButtonElement>(`[data-day="${iso(cur)}"]:not([disabled])`);
  if (target) target.focus();
  else {
    cursor.value = new Date(cur.getFullYear(), cur.getMonth(), 1);
    nextTick(() => wrap.value?.querySelector<HTMLButtonElement>(`[data-day="${iso(cur)}"]:not([disabled])`)?.focus());
  }
}

const from = computed(() => parse(model.value.from));
const to = computed(() => parse(model.value.to));
const pickingEnd = computed(() => !!from.value && !to.value);
const previewTo = computed(() => (pickingEnd.value && hover.value ? parse(hover.value) : to.value));
const days = computed(() =>
  from.value && to.value ? Math.round((to.value.getTime() - from.value.getTime()) / 86400_000) + 1 : 0);
const summary = computed(() =>
  from.value
    ? to.value
      ? `${fmtDate(from.value, lang.value)} ${lang.value === "ar" ? "←" : "→"} ${fmtDate(to.value, lang.value)}`
      : `${fmtDate(from.value, lang.value)} ${lang.value === "ar" ? "←" : "→"} …`
    : tr("Pick a date range", "اختر نطاق تاريخ"));

function pick(d: Date) {
  const s = iso(d);
  if (!from.value || (from.value && to.value)) model.value = { from: s, to: null };
  else if (d < from.value) model.value = { from: s, to: model.value.from };
  else { model.value = { from: model.value.from, to: s }; open.value = false; }
}
function monthCells(offset: number): Array<Date | null> {
  const first = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + offset, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday-first
  return [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from(
      { length: new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate() },
      (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1),
    ),
  ];
}
const monthTitle = (offset: number) =>
  new Intl.DateTimeFormat(lang.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { month: "long", year: "numeric" })
    .format(new Date(cursor.value.getFullYear(), cursor.value.getMonth() + offset, 1));
const weekdays = computed(() =>
  Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(lang.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "narrow" })
      .format(new Date(2026, 11, 14 + i))));
const dayState = (d: Date) => {
  const s = iso(d);
  return {
    s,
    isFrom: !!from.value && s === iso(from.value),
    isTo: !!previewTo.value && s === iso(previewTo.value),
    inRange: !!from.value && !!previewTo.value && d > from.value && d < previewTo.value,
    disabledDay: !!((props.maxDate && s > props.maxDate) || (props.minDate && s < props.minDate)),
    isToday: s === iso(new Date()),
  };
};
const activePreset = (r: DateRangeValue) => model.value.from === r.from && model.value.to === r.to;
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <component :is="label ? GuiField : 'div'" :label="label" :error="error" :hint="hint" :html-for="triggerId">
      <div ref="wrap" class="relative min-w-0">
        <button :id="triggerId" type="button" :disabled="disabled" aria-haspopup="dialog" :aria-expanded="open"
          :aria-invalid="!!error"
          class="gui-input flex min-w-0 items-center gap-2.5 pe-12 text-start disabled:opacity-55"
          :style="{ borderColor: open ? 'var(--gui-brand)' : error ? 'var(--gui-danger)' : undefined,
            boxShadow: open ? '0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)' : undefined }"
          @click="open = !open">
          <CalendarRange :size="17" aria-hidden="true" style="color: var(--gui-brand)" class="flex-none" />
          <span :class="['min-w-0 flex-1 truncate text-[15px] font-bold', !from && 'gui-faint']">{{ summary }}</span>
          <span v-if="days > 0" class="gui-tag gui-num flex-none">
            {{ fmtNum(days, lang) }} {{ tr(days === 1 ? "day" : "days", "يوم") }}
          </span>
        </button>
        <button v-if="from && !disabled" type="button" :aria-label="tr('Clear dates', 'امسح التواريخ')"
          class="absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full gui-muted hover:opacity-70"
          style="inset-inline-end: .25rem"
          @click="model = { from: null, to: null }">
          <X :size="15" aria-hidden="true" />
        </button>
        <div v-if="open" role="dialog" :aria-label="tr('Choose date range', 'اختر نطاق التاريخ')"
          class="gui-menu gui-scroll"
          :style="{ insetInlineStart: 0, width: 'min(42rem, calc(100vw - 1rem))', maxHeight: 'min(34rem, calc(100dvh - 1rem))', padding: '1rem',
            ...(opensUp ? { bottom: 'calc(100% + .45rem)' } : { top: 'calc(100% + .45rem)' }) }">
          <div class="flex flex-col gap-4 md:flex-row">
            <div class="grid grid-cols-3 gap-1.5 md:flex md:w-36 md:flex-col md:flex-nowrap">
              <button v-for="p in presets" :key="p.key" type="button"
                class="min-h-11 rounded-[.65rem] px-2.5 py-2 text-center text-[13px] font-bold transition-colors md:text-start md:text-sm"
                :aria-pressed="activePreset(p.range())"
                :style="activePreset(p.range())
                  ? { background: 'var(--gui-brand-soft)', color: 'var(--gui-brand-strong)', boxShadow: 'inset 0 0 0 1.5px var(--gui-brand)' }
                  : { background: 'var(--gui-surface-2)', color: 'var(--gui-muted)' }"
                @click="model = p.range(); open = false">{{ tr(p.en, p.ar) }}</button>
            </div>
            <div class="min-w-0 flex-1">
              <div class="mb-1 flex items-center justify-between">
                <button type="button" class="gui-icon-btn" :aria-label="tr('Previous month', 'الشهر اللي قبله')"
                  @click="cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1)">
                  <ChevronLeft :size="17" aria-hidden="true" class="rtl:rotate-180" />
                </button>
                <span class="text-sm font-bold gui-muted" aria-live="polite">
                  {{ pickingEnd ? tr("Now pick the end date", "دلوقتي اختر تاريخ النهاية") : tr("Pick the start date", "اختر تاريخ البداية") }}
                </span>
                <button type="button" class="gui-icon-btn" :aria-label="tr('Next month', 'الشهر اللي بعده')"
                  @click="cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)">
                  <ChevronRight :size="17" aria-hidden="true" class="rtl:rotate-180" />
                </button>
              </div>
              <div class="flex flex-col gap-4 sm:flex-row sm:gap-5" @mouseleave="hover = null" @keydown="onGridKey">
                <div v-for="offset in [0, 1]" :key="offset" :class="['min-w-56 flex-1', offset === 1 && 'hidden sm:block']">
                  <p class="mb-2 text-center text-sm font-extrabold">{{ monthTitle(offset) }}</p>
                  <div class="grid grid-cols-7 text-center" role="group" :aria-label="monthTitle(offset)">
                    <span v-for="(w, i) in weekdays" :key="i" class="py-1.5 text-[11px] font-extrabold gui-muted" aria-hidden="true">{{ w }}</span>
                    <template v-for="(d, i) in monthCells(offset)" :key="i">
                      <span v-if="!d" />
                      <button v-else type="button" :disabled="dayState(d).disabledDay" :data-day="isoFn(d)"
                        :tabindex="focusedDay === isoFn(d) && !dayState(d).disabledDay ? 0 : -1"
                        :aria-label="dayLabel(d)" :aria-pressed="dayState(d).isFrom || dayState(d).isTo"
                        :aria-current="dayState(d).isToday ? 'date' : undefined"
                        class="gui-num gui-day relative grid h-11 place-items-center text-sm font-bold transition-colors disabled:opacity-30"
                        :style="{
                          background: dayState(d).isFrom || dayState(d).isTo ? 'var(--gui-brand)' : dayState(d).inRange ? 'var(--gui-brand-soft)' : undefined,
                          color: dayState(d).isFrom || dayState(d).isTo ? 'var(--gui-brand-ink)' : dayState(d).inRange ? 'var(--gui-brand-strong)' : 'inherit',
                          borderRadius: dayState(d).isFrom && dayState(d).isTo ? '.6rem'
                            : dayState(d).isFrom ? (lang === 'ar' ? '0 .6rem .6rem 0' : '.6rem 0 0 .6rem')
                            : dayState(d).isTo ? (lang === 'ar' ? '.6rem 0 0 .6rem' : '0 .6rem .6rem 0')
                            : dayState(d).inRange ? '0' : '.6rem',
                        }"
                        @click="pick(d)" @mouseenter="hover = isoFn(d)" @focus="focusedDay = isoFn(d); hover = isoFn(d)">
                        {{ fmtNum(d.getDate(), lang) }}
                        <span v-if="dayState(d).isToday && !dayState(d).isFrom && !dayState(d).isTo" class="absolute bottom-1 size-1 rounded-full" style="background: var(--gui-accent)" aria-hidden="true" />
                      </button>
                    </template>
                  </div>
                </div>
              </div>
              <div class="mt-4 flex flex-wrap items-center gap-2 border-t pt-3.5" style="border-color: var(--gui-line)">
                <span class="text-[13px] font-bold gui-muted" aria-live="polite">
                  {{ days > 0 ? `${summary} · ${fmtNum(days, lang)} ${tr(days === 1 ? "day" : "days", "يوم")}` : tr("No range selected", "مفيش نطاق محدّد") }}
                </span>
                <span class="ms-auto flex gap-2">
                  <GuiButton size="sm" variant="ghost" @click="model = { from: null, to: null }">{{ tr("Clear", "مسح") }}</GuiButton>
                  <GuiButton size="sm" :disabled="!from || !to" @click="open = false">{{ tr("Apply", "تطبيق") }}</GuiButton>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </component>
  </GuiRoot>
</template>
