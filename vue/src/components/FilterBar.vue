<script lang="ts">
import type { StatusKey } from "../lib/utils";
export interface FilterState {
  query: string;
  statuses: StatusKey[];
  cities: string[];
  channels: string[];
  assignees: string[];
  maxAmount: number;
  datePreset: "today" | "week" | "month" | "all";
}
export const EMPTY_FILTERS: FilterState = {
  query: "", statuses: [], cities: [], channels: [], assignees: [],
  maxAmount: 15000, datePreset: "all",
};
export const countActiveFilters = (f: FilterState) =>
  (f.query ? 1 : 0) + f.statuses.length + f.cities.length + f.channels.length +
  f.assignees.length + (f.maxAmount < 15000 ? 1 : 0) + (f.datePreset !== "all" ? 1 : 0);
</script>
<script setup lang="ts">
import { computed, ref } from "vue";
import { CalendarRange, ChevronDown, RotateCcw, Search, X } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiCard from "./primitives/GuiCard.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiCheckbox from "./primitives/GuiCheckbox.vue";
import {
  STATUS_META, fmtMoney, fmtNum, useLang, type GuiCommonProps, type StatusKey as SK,
} from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    variant?: "horizontal" | "sidebar" | "chips";
    resultCount?: number; totalCount?: number;
  }>(),
  { variant: "horizontal", totalCount: 128 },
);
const model = defineModel<FilterState>({ default: () => ({ ...EMPTY_FILTERS }) });
const { lang, tr } = useLang(props);
const openSections = ref(new Set(["status", "city", "amount"]));

const CITIES = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط"];
const CHANNELS = [
  { en: "Store", ar: "المتجر" }, { en: "WhatsApp", ar: "واتساب" }, { en: "Instagram", ar: "انستجرام" },
];
const PEOPLE = ["أحمد الشاذلي", "سارة محمود", "كريم سامي", "نورهان خالد"];
const STATUSES: SK[] = ["paid", "pending", "processing", "shipped", "overdue", "cancelled"];
const PRESETS = [
  { key: "today", en: "Today", ar: "النهارده" },
  { key: "week", en: "This week", ar: "الأسبوع دا" },
  { key: "month", en: "This month", ar: "الشهر دا" },
  { key: "all", en: "All time", ar: "كل الوقت" },
] as const;

const active = computed(() => countActiveFilters(model.value));
const fakeCount = computed(() =>
  props.resultCount ?? Math.max(3, props.totalCount - active.value * 17));
function patch(p: Partial<FilterState>) { model.value = { ...model.value, ...p }; }
function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}
const pills = computed(() => {
  const f = model.value;
  const out: Array<{ key: string; label: string; clear: () => void }> = [];
  if (f.query) out.push({ key: "q", label: `“${f.query}”`, clear: () => patch({ query: "" }) });
  f.statuses.forEach((s) => out.push({
    key: `s-${s}`, label: tr(STATUS_META[s].en, STATUS_META[s].ar),
    clear: () => patch({ statuses: f.statuses.filter((x) => x !== s) }),
  }));
  f.cities.forEach((c) => out.push({ key: `c-${c}`, label: c, clear: () => patch({ cities: f.cities.filter((x) => x !== c) }) }));
  f.channels.forEach((c) => out.push({ key: `ch-${c}`, label: c, clear: () => patch({ channels: f.channels.filter((x) => x !== c) }) }));
  f.assignees.forEach((a) => out.push({ key: `a-${a}`, label: a, clear: () => patch({ assignees: f.assignees.filter((x) => x !== a) }) }));
  if (f.maxAmount < 15000)
    out.push({ key: "amt", label: `${tr("Up to", "لحد")} ${fmtMoney(f.maxAmount, lang.value)}`, clear: () => patch({ maxAmount: 15000 }) });
  if (f.datePreset !== "all") {
    const p = PRESETS.find((x) => x.key === f.datePreset)!;
    out.push({ key: "date", label: tr(p.en, p.ar), clear: () => patch({ datePreset: "all" }) });
  }
  return out;
});
function toggleSection(key: string) {
  const next = new Set(openSections.value);
  if (next.has(key)) next.delete(key); else next.add(key);
  openSections.value = next;
}
const reset = () => (model.value = { ...EMPTY_FILTERS });
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir" class="min-w-0 max-w-full">
    <!-- chips variant -->
    <div v-if="variant === 'chips'" class="grid gap-2.5">
      <p class="text-[15px] font-bold">{{ tr("Quick filters", "فلاتر سريعة") }}</p>
      <div class="flex items-start gap-2.5">
        <span class="w-12 shrink-0 pt-1.5 text-xs font-semibold gui-muted">{{ tr("Status", "الحالة") }}</span>
        <div class="flex min-w-0 flex-1 flex-wrap gap-1.5" role="group" :aria-label="tr('Status filters', 'فلاتر الحالة')">
          <button v-for="st in STATUSES" :key="st" type="button" class="gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!"
            :data-active="model.statuses.includes(st)" :aria-pressed="model.statuses.includes(st)"
            @click="patch({ statuses: toggle(model.statuses, st) })">
            {{ tr(STATUS_META[st].en, STATUS_META[st].ar) }}
          </button>
        </div>
      </div>
      <div class="flex items-start gap-2.5">
        <span class="w-12 shrink-0 pt-1.5 text-xs font-semibold gui-muted">{{ tr("Date", "التاريخ") }}</span>
        <div class="flex min-w-0 flex-1 flex-wrap gap-1.5" role="group" :aria-label="tr('Date filters', 'فلاتر التاريخ')">
          <button v-for="pr in PRESETS.filter((x) => x.key !== 'all')" :key="pr.key" type="button" class="gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!"
            :data-active="model.datePreset === pr.key" :aria-pressed="model.datePreset === pr.key"
            @click="patch({ datePreset: model.datePreset === pr.key ? 'all' : pr.key })">
            <CalendarRange :size="13" aria-hidden="true" />{{ tr(pr.en, pr.ar) }}
          </button>
        </div>
      </div>
      <div class="flex items-start gap-2.5">
        <span class="w-12 shrink-0 pt-1.5 text-xs font-semibold gui-muted">{{ tr("City", "المدينة") }}</span>
        <div class="flex min-w-0 flex-1 flex-wrap gap-1.5" role="group" :aria-label="tr('City filters', 'فلاتر المدينة')">
          <button v-for="c in CITIES" :key="c" type="button" class="gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!"
            :data-active="model.cities.includes(c)" :aria-pressed="model.cities.includes(c)"
            @click="patch({ cities: toggle(model.cities, c) })">{{ c }}</button>
        </div>
      </div>
    </div>

    <!-- sidebar variant -->
    <GuiCard v-else-if="variant === 'sidebar'" class="p-4">
      <div class="mb-1.5 flex items-center gap-2">
        <h3 class="flex-1 text-[15px] font-bold">{{ tr("Filters", "الفلاتر") }}</h3>
        <span v-if="active" class="gui-tag">{{ fmtNum(active, lang) }} {{ tr("active", "مفعّل") }}</span>
        <GuiButton size="sm" variant="quiet" class="min-h-8! px-2! py-0! text-[13px]! font-semibold!" @click="reset">
          <RotateCcw :size="14" aria-hidden="true" />{{ tr("Reset", "تصفير") }}
        </GuiButton>
      </div>
      <div v-for="sec in [
        { key: 'status', title: tr('Status', 'الحالة'), count: model.statuses.length },
        { key: 'city', title: tr('City', 'المدينة'), count: model.cities.length },
        { key: 'channel', title: tr('Channel', 'القناة'), count: model.channels.length },
        { key: 'assignee', title: tr('Assigned to', 'المسؤول'), count: model.assignees.length },
        { key: 'amount', title: tr('Order total', 'إجمالي الطلب'), count: model.maxAmount < 15000 ? 1 : 0 },
        { key: 'date', title: tr('Date', 'التاريخ'), count: model.datePreset !== 'all' ? 1 : 0 },
      ]" :key="sec.key" class="border-t py-1" style="border-color: var(--gui-line)">
        <button type="button" class="flex min-h-10 w-full items-center gap-2 py-1.5 text-start text-sm font-semibold"
          :aria-expanded="openSections.has(sec.key)" @click="toggleSection(sec.key)">
          <span class="flex-1">{{ sec.title }}</span>
          <span v-if="sec.count" class="gui-tag">{{ fmtNum(sec.count, lang) }}</span>
          <ChevronDown :size="15" aria-hidden="true"
            :style="{ transition: 'transform .2s', transform: openSections.has(sec.key) ? 'rotate(180deg)' : undefined }" />
        </button>
        <div v-if="openSections.has(sec.key)" class="grid gap-0.5 pb-2.5 [&>label]:min-h-9! [&>label]:py-0.5! [&>label]:text-[13px]! [&>label]:font-medium!">
          <template v-if="sec.key === 'status'">
            <GuiCheckbox v-for="s in STATUSES" :key="s" :label="tr(STATUS_META[s].en, STATUS_META[s].ar)"
              :model-value="model.statuses.includes(s)"
              @update:model-value="patch({ statuses: toggle(model.statuses, s) })" />
          </template>
          <template v-else-if="sec.key === 'city'">
            <GuiCheckbox v-for="c in CITIES" :key="c" :label="c"
              :model-value="model.cities.includes(c)"
              @update:model-value="patch({ cities: toggle(model.cities, c) })" />
          </template>
          <template v-else-if="sec.key === 'channel'">
            <GuiCheckbox v-for="c in CHANNELS" :key="c.ar" :label="tr(c.en, c.ar)"
              :model-value="model.channels.includes(c.ar)"
              @update:model-value="patch({ channels: toggle(model.channels, c.ar) })" />
          </template>
          <template v-else-if="sec.key === 'assignee'">
            <GuiCheckbox v-for="p in PEOPLE" :key="p" :label="p"
              :model-value="model.assignees.includes(p)"
              @update:model-value="patch({ assignees: toggle(model.assignees, p) })" />
          </template>
          <template v-else-if="sec.key === 'amount'">
            <input type="range" min="500" max="15000" step="250" :value="model.maxAmount"
              :aria-label="tr('Maximum order total', 'أقصى إجمالي للطلب')" class="gui-range"
              :style="{ '--fill': `${((model.maxAmount - 500) / 14500) * 100}%` }"
              :aria-valuetext="fmtMoney(model.maxAmount, lang)"
              @input="patch({ maxAmount: Number(($event.target as HTMLInputElement).value) })" />
            <p class="flex items-baseline justify-between text-[13px] font-bold gui-muted">
              <span>{{ tr("Up to", "لحد") }}</span>
              <span class="gui-num text-sm" style="color: var(--gui-ink)">{{ fmtMoney(model.maxAmount, lang) }}</span>
            </p>
            <p class="flex justify-between text-[11px] gui-faint" aria-hidden="true">
              <span class="gui-num">{{ fmtMoney(500, lang) }}</span>
              <span class="gui-num">{{ fmtMoney(15000, lang) }}</span>
            </p>
          </template>
          <template v-else>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="p in PRESETS" :key="p.key" type="button" class="gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!"
                :data-active="model.datePreset === p.key"
                @click="patch({ datePreset: p.key })">{{ tr(p.en, p.ar) }}</button>
            </div>
          </template>
        </div>
      </div>
      <GuiButton class="mt-3 min-h-10! w-full py-0! text-[13px]! font-semibold!">
        {{ tr(`Show ${fakeCount} results`, `اعرض ${fmtNum(fakeCount, lang)} نتيجة`) }}
      </GuiButton>
    </GuiCard>

    <!-- horizontal variant -->
    <div v-else class="grid gap-2.5">
      <div class="flex flex-wrap items-center gap-2">
        <label class="gui-input flex h-9! min-h-9! min-w-0 flex-1 basis-56 items-center gap-2 py-0! max-sm:h-10!">
          <Search :size="16" aria-hidden="true" style="color: var(--gui-faint)" />
          <input :value="model.query" type="search" class="min-w-0 flex-1 bg-transparent text-sm outline-none max-sm:text-base"
            :placeholder="tr('Search orders, customers, phones…', 'دوّر في الطلبات أو العملاء أو الموبايلات…')"
            :aria-label="tr('Search', 'بحث')"
            @input="patch({ query: ($event.target as HTMLInputElement).value })" />
        </label>
        <select class="gui-input h-9! min-h-9! w-auto min-w-32 flex-1 basis-32 py-0! text-[13px]! font-medium! leading-normal! max-sm:h-10! sm:w-40 sm:flex-none" :aria-label="tr('Status', 'الحالة')"
          :value="model.statuses[0] ?? ''"
          @change="patch({ statuses: ($event.target as HTMLSelectElement).value ? [($event.target as HTMLSelectElement).value as SK] : [] })">
          <option value="">{{ tr("All statuses", "كل الحالات") }}</option>
          <option v-for="s in STATUSES" :key="s" :value="s">{{ tr(STATUS_META[s].en, STATUS_META[s].ar) }}</option>
        </select>
        <select class="gui-input h-9! min-h-9! w-auto min-w-32 flex-1 basis-32 py-0! text-[13px]! font-medium! leading-normal! max-sm:h-10! sm:w-40 sm:flex-none" :aria-label="tr('City', 'المدينة')"
          :value="model.cities[0] ?? ''"
          @change="patch({ cities: ($event.target as HTMLSelectElement).value ? [($event.target as HTMLSelectElement).value] : [] })">
          <option value="">{{ tr("All cities", "كل المدن") }}</option>
          <option v-for="c in CITIES" :key="c" :value="c">{{ c }}</option>
        </select>
        <select class="gui-input h-9! min-h-9! w-auto min-w-32 flex-1 basis-32 py-0! text-[13px]! font-medium! leading-normal! max-sm:h-10! sm:w-40 sm:flex-none" :aria-label="tr('Date range', 'النطاق الزمني')"
          :value="model.datePreset"
          @change="patch({ datePreset: ($event.target as HTMLSelectElement).value as FilterState['datePreset'] })">
          <option v-for="p in PRESETS" :key="p.key" :value="p.key">{{ tr(p.en, p.ar) }}</option>
        </select>
        <GuiButton variant="ghost" class="min-h-9! px-3! py-0! text-[13px]! font-semibold!" :disabled="!active" @click="reset">
          <RotateCcw :size="15" aria-hidden="true" />
          {{ tr("Reset", "تصفير") }}<span v-if="active" class="gui-count gui-num">{{ fmtNum(active, lang) }}</span>
        </GuiButton>
      </div>
      <div v-if="pills.length" class="flex flex-wrap items-center gap-1.5" aria-live="polite">
        <span class="text-xs font-semibold gui-muted">{{ tr("Active:", "المفعّلة:") }}</span>
        <span v-for="p in pills" :key="p.key" class="gui-tag min-h-8! px-2.5! py-0.5! text-[13px]! font-semibold!" style="padding-inline-end: .3rem">
          {{ p.label }}
          <button type="button" :aria-label="tr(`Remove filter ${p.label}`, `شيل فلتر ${p.label}`)"
            class="-my-1 grid size-6 place-items-center rounded-full hover:opacity-70" @click="p.clear">
            <X :size="12" aria-hidden="true" />
          </button>
        </span>
        <button type="button" class="inline-flex min-h-8 items-center text-[13px] font-semibold underline underline-offset-2" style="color: var(--gui-danger)" @click="reset">
          {{ tr("Clear all", "امسح الكل") }}
        </button>
        <span class="ms-auto text-[13px] gui-muted">
          {{ tr(`${fakeCount} of ${totalCount} results`, `${fmtNum(fakeCount, lang)} من ${fmtNum(totalCount, lang)} نتيجة`) }}
        </span>
      </div>
    </div>
  </GuiRoot>
</template>
