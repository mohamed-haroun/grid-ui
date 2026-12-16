<script lang="ts">
export interface ChartPoint { label: string; value: number; color?: string }
</script>
<script setup lang="ts">
import { computed, ref } from "vue";
import GuiRoot from "../primitives/GuiRoot.vue";
import { fmtNum, fmtPct, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & {
    type?: "bar" | "line" | "donut"; data: ChartPoint[]; height?: number;
    format?: (value: number) => string;
  }>(),
  { type: "bar", height: 180 },
);
const { lang, tr } = useLang(props);
const hover = ref<number | null>(null);
const fmt = (v: number) => props.format?.(v) ?? fmtNum(v, lang.value);
const max = computed(() => Math.max(...props.data.map((d) => Math.max(d.value, 0)), 1));
const total = computed(() => props.data.reduce((s, d) => s + d.value, 0) || 1);
const PALETTE = ["var(--gui-brand)", "#0369a1", "#b45309", "#6d28d9", "#be185d", "#15803d"];
const colorOf = (d: ChartPoint, i: number) => d.color ?? PALETTE[i % PALETTE.length];
const linePoints = computed(() =>
  props.data.map((d, i) => {
    const x = (i / Math.max(props.data.length - 1, 1)) * 100;
    return `${lang.value === "ar" ? 100 - x : x},${96 - (d.value / max.value) * 88}`;
  }).join(" "));
const donut = computed(() => {
  let acc = 0;
  return props.data.map((d, i) => {
    const frac = d.value / total.value;
    const seg = { d, i, dash: `${frac * 100} ${100 - frac * 100}`, offset: 25 - acc * 100 };
    acc += frac;
    return seg;
  });
});
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <p v-if="!data.length" class="py-10 text-center text-sm font-semibold gui-muted">
      {{ tr("No data to chart yet.", "لسه مفيش بيانات للرسم.") }}
    </p>
    <div v-else class="grid gap-3">
      <div v-if="type === 'donut'" class="flex flex-1 flex-wrap items-center gap-5">
        <svg viewBox="0 0 42 42" class="h-auto max-w-full shrink-0" :style="{ width: `${height}px` }" role="img"
          :aria-label="data.map((d) => `${d.label}: ${fmt(d.value)}`).join('، ')">
          <circle cx="21" cy="21" r="15.9" fill="none" stroke="var(--gui-line)" stroke-width="5" />
          <circle v-for="s in donut" :key="s.i" cx="21" cy="21" r="15.9" fill="none"
            :stroke="colorOf(s.d, s.i)" stroke-width="5"
            :stroke-dasharray="s.dash" :stroke-dashoffset="s.offset"
            :opacity="hover === null || hover === s.i ? 1 : 0.35"
            class="cursor-pointer transition-opacity"
            @mouseenter="hover = s.i" @mouseleave="hover = null">
            <title>{{ s.d.label }}: {{ fmt(s.d.value) }}</title>
          </circle>
          <text x="21" y="20" text-anchor="middle" font-size="6.5" font-weight="800" fill="var(--gui-ink)">
            {{ hover !== null ? fmt(data[hover].value) : fmt(total) }}
          </text>
          <text x="21" y="25.5" text-anchor="middle" font-size="3.4" fill="var(--gui-muted)">
            {{ hover !== null ? (data[hover].label.length > 16 ? `${data[hover].label.slice(0, 15)}…` : data[hover].label) : tr("Total", "الإجمالي") }}
          </text>
        </svg>
        <ul class="grid min-w-44 flex-1 gap-0.5 text-sm" style="list-style: none; margin: 0; padding: 0">
          <li v-for="(d, i) in data" :key="d.label">
            <button type="button" class="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-start transition-colors" :style="{ background: hover === i ? 'var(--gui-surface-2)' : 'transparent' }"
              @mouseenter="hover = i" @mouseleave="hover = null" @focus="hover = i" @blur="hover = null">
            <span class="gui-dot" :style="{ background: colorOf(d, i) }" aria-hidden="true" />
            <span class="min-w-0 flex-1 truncate font-semibold" :title="d.label">{{ d.label }}</span>
            <strong class="gui-num">{{ fmt(d.value) }}</strong>
            <span class="gui-num text-xs gui-muted">{{ fmtPct(Math.round((d.value / total) * 100), lang) }}</span>
            </button>
          </li>
        </ul>
      </div>

      <div v-else class="relative" :style="{ height: `${height}px` }">
        <svg v-if="type === 'line'" viewBox="0 0 100 100" preserveAspectRatio="none" class="h-full w-full" role="img"
          :aria-label="data.map((d) => `${d.label}: ${fmt(d.value)}`).join('، ')">
          <line v-for="g in [25, 50, 75]" :key="g" x1="0" :y1="g" x2="100" :y2="g"
            stroke="var(--gui-line)" stroke-width="0.4" stroke-dasharray="2 2" vector-effect="non-scaling-stroke" />
          <polygon :points="`${lang === 'ar' ? 100 : 0},100 ${linePoints} ${lang === 'ar' ? 0 : 100},100`" fill="color-mix(in srgb,var(--gui-brand) 14%,transparent)" />
          <polyline :points="linePoints" fill="none" stroke="var(--gui-brand)" stroke-width="2.2"
            stroke-linecap="round" vector-effect="non-scaling-stroke" />
        </svg>
        <div v-else class="relative flex h-full items-end gap-2" role="img"
          :aria-label="data.map((d) => `${d.label}: ${fmt(d.value)}`).join('، ')">
          <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 top-6 grid">
            <span v-for="g in 3" :key="g" class="border-t border-dashed" style="border-color: var(--gui-line)" />
          </div>
          <div v-for="(d, i) in data" :key="d.label" class="relative flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end gap-1"
            @mouseenter="hover = i" @mouseleave="hover = null">
            <span class="gui-num rounded-md px-1.5 py-0.5 text-[11px] font-extrabold transition-all"
              :style="hover === i
                ? { background: 'var(--gui-ink)', color: 'var(--gui-bg)' }
                : { color: 'var(--gui-muted)' }">{{ fmt(d.value) }}</span>
            <div class="w-full max-w-14 transition-all duration-500"
              :style="{ height: `${(Math.max(d.value, 0) / max) * 78}%`, minHeight: '4px',
                borderRadius: 'var(--radius-sm) var(--radius-sm) 2px 2px',
                background: d.color ?? (hover === i ? 'var(--gui-brand-strong)' : 'var(--gui-brand)'),
                opacity: hover === null || hover === i ? 1 : 0.4 }" />
          </div>
        </div>
        <div v-if="type === 'line'" class="pointer-events-none absolute inset-0 flex">
          <div v-for="(d, i) in data" :key="d.label" class="pointer-events-auto relative flex-1 cursor-pointer"
            @mouseenter="hover = i" @mouseleave="hover = null">
            <span v-if="hover === i" class="gui-num absolute start-1/2 -translate-x-1/2 rounded-md px-1.5 py-0.5 text-[11px] font-extrabold rtl:translate-x-1/2"
              :style="{ top: `max(0px, calc(${(1 - Math.max(d.value, 0) / max) * 88}% - 1.6rem))`, background: 'var(--gui-ink)', color: 'var(--gui-bg)' }">{{ fmt(d.value) }}</span>
          </div>
        </div>
      </div>
      <div v-if="type !== 'donut'" class="flex gap-2 text-center text-[11px] font-bold gui-muted">
        <span v-for="d in data" :key="d.label" class="min-w-0 flex-1 truncate" :title="d.label">{{ d.label }}</span>
      </div>
    </div>
  </GuiRoot>
</template>
