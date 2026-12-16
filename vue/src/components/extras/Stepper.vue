<script setup lang="ts">
import { Check } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import { fmtNum, useLang, type GuiCommonProps } from "../../lib/utils";
export interface StepperStep { label: string; hint?: string }
const props = withDefaults(
  defineProps<GuiCommonProps & {
    steps: StepperStep[]; orientation?: "horizontal" | "vertical";
  }>(),
  { orientation: "horizontal" },
);
/** v-model = current step index (0-based). Clicking a step emits + moves. */
const model = defineModel<number>({ default: 0 });
const emit = defineEmits<{ step: [index: number] }>();
const { lang } = useLang(props);
function go(i: number) { model.value = i; emit("step", i); }
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <ol :class="orientation === 'horizontal' ? 'flex items-start' : 'grid gap-1'"
      style="list-style: none; margin: 0; padding: 0">
      <li v-for="(s, i) in steps" :key="i"
        :class="orientation === 'horizontal' ? 'relative flex flex-1 flex-col items-center text-center' : 'relative flex gap-3 pb-5'">
        <span v-if="i < steps.length - 1" aria-hidden="true"
          :class="orientation === 'horizontal' ? 'absolute top-5 h-0.5 w-full' : 'absolute bottom-0 start-4 top-9 w-0.5'"
          :style="{
            background: i < model ? 'var(--gui-brand)' : 'var(--gui-line)',
            insetInlineStart: orientation === 'horizontal' ? '50%' : undefined,
          }" />
        <button type="button" :aria-label="s.label" class="relative z-10 grid size-10 flex-none place-items-center rounded-full text-[13px] font-extrabold transition-all"
          :aria-current="i === model ? 'step' : undefined"
          :style="i < model
            ? { background: 'var(--gui-brand)', color: 'var(--gui-brand-ink)' }
            : i === model
              ? { background: 'var(--gui-surface)', color: 'var(--gui-brand-strong)', border: '2.5px solid var(--gui-brand)', boxShadow: '0 0 0 4px var(--gui-brand-soft)' }
              : { background: 'var(--gui-surface-2)', color: 'var(--gui-muted)', border: '1.5px solid var(--gui-line)' }"
          @click="go(i)">
          <Check v-if="i < model" :size="15" aria-hidden="true" />
          <span v-else class="gui-num">{{ fmtNum(i + 1, lang) }}</span>
        </button>
        <span :class="orientation === 'horizontal' ? 'mt-2 grid px-1' : 'grid pt-1'">
          <strong class="text-[13px] leading-snug" :style="{ color: i === model ? 'var(--gui-ink)' : 'var(--gui-muted)' }">{{ s.label }}</strong>
          <span v-if="s.hint" class="text-[11px] gui-faint">{{ s.hint }}</span>
        </span>
      </li>
    </ol>
  </GuiRoot>
</template>
