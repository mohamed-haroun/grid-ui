<script setup lang="ts">
import { computed } from "vue";
import { CheckCircle2, CircleDashed, Clock3, PauseCircle, XCircle } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import { STATUS_META, useLang, type GuiCommonProps, type StatusKey, type StatusTone } from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    status?: StatusKey; label?: string; tone?: StatusTone;
    variant?: "dot" | "soft" | "solid"; size?: "sm" | "md"; pulse?: boolean; icon?: boolean;
  }>(),
  { status: "pending", variant: "soft", size: "md" },
);
const { lang, tr } = useLang(props);
const TONE: Record<StatusTone, { fg: string; bg: string; solid: string }> = {
  success: { fg: "var(--gui-success)", bg: "var(--gui-success-soft)", solid: "#15803d" },
  warning: { fg: "var(--gui-warning)", bg: "var(--gui-warning-soft)", solid: "#d97706" },
  danger: { fg: "var(--gui-danger)", bg: "var(--gui-danger-soft)", solid: "#c62828" },
  info: { fg: "var(--gui-info)", bg: "var(--gui-info-soft)", solid: "#0369a1" },
  neutral: { fg: "var(--gui-muted)", bg: "var(--gui-surface-2)", solid: "#64748b" },
  brand: { fg: "var(--gui-brand-strong)", bg: "var(--gui-brand-soft)", solid: "var(--gui-brand)" },
};
const meta = computed(() => STATUS_META[props.status]);
const toneKey = computed(() => props.tone ?? meta.value.tone);
const c = computed(() => TONE[toneKey.value]);
const text = computed(() => props.label ?? tr(meta.value.en, meta.value.ar));
const Icon = computed(() =>
  toneKey.value === "success" ? CheckCircle2
  : toneKey.value === "danger" ? XCircle
  : toneKey.value === "warning" ? Clock3
  : toneKey.value === "neutral" ? PauseCircle : CircleDashed);
void lang;
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir" class="inline-block">
    <span
      v-if="variant === 'dot'"
      :class="['inline-flex items-center gap-1.5 font-bold', size === 'sm' ? 'text-xs' : 'text-[13px]']"
      :style="{ color: c.fg }"
    >
      <span :class="['gui-dot', pulse && 'gui-dot-pulse']" :style="{ background: c.fg, color: c.fg }" aria-hidden="true" />
      {{ text }}
    </span>
    <span
      v-else
      :class="['gui-badge inline-flex items-center gap-1.5 rounded-full font-extrabold', size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs']"
      :style="variant === 'solid'
        ? { background: c.solid, color: '#fff', boxShadow: `0 4px 12px -4px ${c.solid}` }
        : { background: c.bg, color: c.fg, border: `1px solid color-mix(in srgb, ${c.fg} 22%, transparent)` }"
    >
      <component :is="Icon" v-if="icon" :size="size === 'sm' ? 12 : 14" aria-hidden="true" />
      <span
        v-else :class="['gui-dot', pulse && 'gui-dot-pulse']"
        :style="{ width: '6px', height: '6px', background: variant === 'solid' ? '#fff' : c.fg, color: c.fg }"
        aria-hidden="true"
      />
      {{ text }}
    </span>
  </GuiRoot>
</template>
