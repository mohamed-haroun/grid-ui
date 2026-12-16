<script setup lang="ts">
import { computed, useId } from "vue";
import { fmtNum, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & { min?: number; max?: number; step?: number;
    label?: string; showValue?: boolean; disabled?: boolean; id?: string }>(),
  { min: 0, max: 100, step: 1 },
);
const model = defineModel<number>({ default: 0 });
const { lang, dir } = useLang(props);
const autoId = useId();
const inputId = computed(() => props.id ?? autoId);
const clamped = computed(() => Math.max(props.min, Math.min(props.max, model.value)));
const fill = computed(() =>
  props.max === props.min ? 100 : ((clamped.value - props.min) / (props.max - props.min)) * 100);
function onInput(e: Event) { model.value = Number((e.target as HTMLInputElement).value); }
</script>
<template>
  <div class="grid min-w-0 gap-1" :dir="dir">
    <div v-if="label || showValue" class="flex items-baseline justify-between gap-3">
      <label v-if="label" :for="inputId" class="text-sm font-bold">{{ label }}</label>
      <output v-if="showValue" :for="inputId" class="gui-num text-sm font-extrabold"
        style="color: var(--gui-brand-strong)">{{ fmtNum(clamped, lang) }}</output>
    </div>
    <input :id="inputId" type="range" class="gui-range" :min="min" :max="max" :step="step"
      :value="clamped" :disabled="disabled" :aria-label="label"
      :style="{ '--fill': `${fill}%` }" @input="onInput" />
    <div v-if="$slots.min || $slots.max" class="flex justify-between text-xs gui-muted">
      <span><slot name="min" /></span><span><slot name="max" /></span>
    </div>
  </div>
</template>
