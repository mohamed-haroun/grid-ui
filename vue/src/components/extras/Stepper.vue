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
const { lang, tr } = useLang(props);
const stepLabel = (i: number) =>
  `${fmtNum(i + 1, lang.value)}/${fmtNum(props.steps.length, lang.value)}: ${props.steps[i].label}` +
  (i < model.value ? tr(" (done)", " (خلصت)") : i === model.value ? tr(" (current)", " (الحالية)") : "");
function go(i: number) { model.value = i; emit("step", i); }
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <ol :class="orientation === 'horizontal' ? 'gui-nav-scroll flex items-start pb-1' : 'grid'"
      style="list-style: none; margin: 0; padding: 0">
      <li v-for="(s, i) in steps" :key="i"
        :class="orientation === 'horizontal' ? 'relative min-w-20 flex-1' : 'relative pb-6 last:pb-0'">
        <span v-if="i < steps.length - 1" aria-hidden="true"
          :class="orientation === 'horizontal' ? 'absolute top-5 h-0.5 w-full' : 'absolute bottom-1 start-[19px] top-11 w-0.5'"
          :style="{
            background: i < model ? 'var(--gui-brand)' : 'var(--gui-line)',
            insetInlineStart: orientation === 'horizontal' ? '50%' : undefined,
          }" />
        <button type="button" :aria-label="stepLabel(i)" :aria-current="i === model ? 'step' : undefined"
          :class="orientation === 'horizontal'
            ? 'relative z-10 grid min-h-11 w-full justify-items-center gap-2 px-1 text-center'
            : 'relative z-10 flex min-h-11 w-full items-start gap-3 text-start'"
          @click="go(i)">
          <span class="grid size-10 flex-none place-items-center rounded-full text-sm font-black transition-all"
            :style="i < model
              ? { background: 'var(--gui-brand)', color: 'var(--gui-brand-ink)' }
              : i === model
                ? { background: 'var(--gui-surface)', color: 'var(--gui-brand-strong)', border: '2.5px solid var(--gui-brand)', boxShadow: '0 0 0 5px var(--gui-brand-soft)' }
                : { background: 'var(--gui-surface)', color: 'var(--gui-muted)', border: '2px solid var(--gui-line)' }">
            <Check v-if="i < model" :size="16" aria-hidden="true" />
            <span v-else class="gui-num">{{ fmtNum(i + 1, lang) }}</span>
          </span>
          <span :class="orientation === 'horizontal' ? 'grid max-w-28' : 'grid pt-1.5'">
            <strong class="break-words text-[13px] leading-snug"
              :style="{ color: i <= model ? 'var(--gui-ink)' : 'var(--gui-muted)' }">{{ s.label }}</strong>
            <span v-if="s.hint" class="break-words text-xs font-semibold leading-snug gui-muted">{{ s.hint }}</span>
          </span>
        </button>
      </li>
    </ol>
  </GuiRoot>
</template>
