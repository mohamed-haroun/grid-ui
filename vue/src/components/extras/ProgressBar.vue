<script setup lang="ts">
import { computed } from "vue";
import GuiRoot from "../primitives/GuiRoot.vue";
import { fmtPct, useLang, type GuiCommonProps } from "../../lib/utils";
const props = defineProps<GuiCommonProps & { value: number; color?: string; label?: string }>();
const { lang } = useLang(props);
const pct = computed(() => Math.max(0, Math.min(100, props.value)));
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="grid gap-1.5">
      <div v-if="label" class="flex justify-between text-[13px] font-bold">
        <span>{{ label }}</span><span class="gui-num gui-muted">{{ fmtPct(Math.round(pct), lang) }}</span>
      </div>
      <div class="gui-progress" role="progressbar" :aria-valuenow="Math.round(pct)"
        aria-valuemin="0" aria-valuemax="100" :aria-label="label">
        <i :style="{ width: `${pct}%`, background: color }" />
      </div>
    </div>
  </GuiRoot>
</template>
