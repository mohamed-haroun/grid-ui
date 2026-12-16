<script setup lang="ts">
import { computed } from "vue";
import GuiRoot from "../primitives/GuiRoot.vue";
import { fmtPct, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & { value: number; label?: string; size?: number; color?: string }>(),
  { size: 96 },
);
const { lang } = useLang(props);
const pct = computed(() => Math.max(0, Math.min(100, props.value)));
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir" class="inline-block">
    <div class="grid place-items-center gap-1">
    <div class="relative inline-grid place-items-center" role="progressbar"
      :aria-valuenow="Math.round(pct)" aria-valuemin="0" aria-valuemax="100" :aria-valuetext="fmtPct(Math.round(pct), lang)" :aria-label="label">
      <svg :width="size" :height="size" viewBox="0 0 42 42" aria-hidden="true">
        <circle cx="21" cy="21" r="15.9" fill="none" stroke="var(--gui-line)" stroke-width="4.5" />
        <circle cx="21" cy="21" r="15.9" fill="none" :stroke="color ?? 'var(--gui-brand)'" stroke-width="4.5"
          stroke-linecap="round" :stroke-dasharray="`${pct} ${100 - pct}`" stroke-dashoffset="25"
          style="transition: stroke-dasharray .6s cubic-bezier(.22,1,.36,1)" />
      </svg>
      <span class="absolute grid place-items-center text-center">
        <strong class="gui-num" :style="{ fontSize: `${size * 0.24}px` }">{{ fmtPct(Math.round(pct), lang) }}</strong>
      </span>
    </div>
    <span v-if="label" class="max-w-36 break-words text-center text-sm font-bold leading-snug gui-muted">{{ label }}</span>
    </div>
  </GuiRoot>
</template>
