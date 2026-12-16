<script setup lang="ts">
import { computed, type Component } from "vue";
import { TrendingDown, TrendingUp } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import { fmtPct, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & {
    label: string; value: string; delta?: number; hint?: string;
    icon?: Component; spark?: number[]; variant?: "plain" | "gradient" | "compact";
  }>(),
  { variant: "plain" },
);
defineEmits<{ click: [] }>();
const { lang } = useLang(props);
const points = computed(() => {
  if (!props.spark?.length) return "";
  const max = Math.max(...props.spark), min = Math.min(...props.spark);
  return props.spark.map((v, i) =>
    `${(i / Math.max(props.spark!.length - 1, 1)) * 100},${30 - ((v - min) / Math.max(max - min, 1)) * 26}`).join(" ");
});
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir" class="h-full">
    <component :is="$attrs.onClick ? 'button' : 'div'" :type="$attrs.onClick ? 'button' : undefined"
      :class="['gui-card flex h-full w-full text-start transition-transform', variant === 'compact' ? 'items-center gap-3 p-4' : 'flex-col p-5', $attrs.onClick && 'cursor-pointer hover:-translate-y-0.5']"
      :style="variant === 'gradient'
        ? { background: 'var(--gradient,linear-gradient(135deg,var(--gui-brand),color-mix(in srgb,var(--gui-brand) 72%,black)))', color: 'var(--gui-brand-ink)', borderColor: 'transparent' }
        : undefined"
      @click="$emit('click')">
      <div :class="variant === 'compact' ? 'contents' : 'flex items-start justify-between gap-3'">
        <span v-if="icon" class="order-1 grid size-10 flex-none place-items-center"
          style="border-radius: var(--radius-md)"
          :style="variant === 'gradient'
            ? { background: 'rgb(255 255 255/.18)' }
            : { background: 'var(--gui-brand-soft)', color: 'var(--gui-brand-strong)' }">
          <component :is="icon" :size="19" aria-hidden="true" />
        </span>
        <span v-else-if="variant !== 'compact'" />
        <span v-if="delta !== undefined" class="order-3 inline-flex flex-none items-center gap-1 px-2.5 py-1 text-xs font-extrabold" style="border-radius: var(--chip-radius,999px)"
          role="img" :aria-label="`${delta >= 0 ? (lang === 'ar' ? 'زيادة' : 'Up') : (lang === 'ar' ? 'نقصان' : 'Down')} ${fmtPct(Math.abs(delta), lang)}`" 
          :style="variant === 'gradient'
            ? { background: 'rgb(255 255 255/.2)' }
            : delta >= 0
              ? { background: 'var(--gui-success-soft)', color: 'var(--gui-success)' }
              : { background: 'var(--gui-danger-soft)', color: 'var(--gui-danger)' }">
          <TrendingUp v-if="delta >= 0" :size="13" aria-hidden="true" />
          <TrendingDown v-else :size="13" aria-hidden="true" />
          <span class="gui-num">{{ fmtPct(Math.abs(delta), lang) }}</span>
        </span>
      </div>
      <div :class="variant === 'compact' ? 'order-2 min-w-0 flex-1' : 'contents'">
        <p class="break-words text-sm font-bold leading-snug" :class="[variant === 'compact' ? '' : 'mt-3', variant === 'gradient' ? 'opacity-85' : 'gui-muted']">{{ label }}</p>
        <p :class="['gui-num gui-stat-value break-words font-extrabold', variant === 'compact' ? 'text-xl leading-tight' : 'text-[26px] leading-snug']" style="unicode-bidi: isolate">{{ value }}</p>
        <p v-if="hint && variant === 'compact'" class="mt-0.5 text-[13px] font-semibold leading-snug gui-muted">{{ hint }}</p>
      </div>
      <svg v-if="spark && spark.length > 1" viewBox="0 0 100 32" :class="variant === 'compact' ? 'hidden h-8 w-20 shrink-0 sm:block' : 'mt-auto h-9 w-full pt-3'" preserveAspectRatio="none" aria-hidden="true">
        <polygon :points="`0,32 ${points} 100,32`"
          :fill="variant === 'gradient' ? 'rgb(255 255 255/.16)' : 'color-mix(in srgb,var(--gui-brand) 13%,transparent)'" />
        <polyline :points="points" fill="none" stroke-width="2.5" stroke-linecap="round" vector-effect="non-scaling-stroke"
          :stroke="variant === 'gradient' ? 'rgb(255 255 255/.9)' : 'var(--gui-brand)'" />
      </svg>
      <p v-if="hint && variant !== 'compact'" class="mt-2 text-[13px] font-semibold leading-snug" :class="variant === 'gradient' ? 'opacity-85' : 'gui-muted'">{{ hint }}</p>
    </component>
  </GuiRoot>
</template>
