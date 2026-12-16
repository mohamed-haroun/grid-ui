<script setup lang="ts">
import { ref, useId } from "vue";
import GuiRoot from "../primitives/GuiRoot.vue";
import { fmtNum, useLang, type GuiCommonProps } from "../../lib/utils";
export interface GuiTab { id: string; label: string; badge?: number }
const props = withDefaults(
  defineProps<GuiCommonProps & { tabs: GuiTab[]; variant?: "pills" | "underline" | "boxed" }>(),
  { variant: "pills" },
);
/** v-model = active tab id; content via `tab-<id>` slots. */
const model = defineModel<string>({ default: "" });
const { lang } = useLang(props);
if (!model.value && props.tabs.length) model.value = props.tabs[0].id;
const buttons = ref<HTMLButtonElement[]>([]);
const uid = useId();
function onKey(e: KeyboardEvent, i: number) {
  const rtl = lang.value === "ar";
  let next: number | null = null;
  if (e.key === "ArrowRight") next = i + (rtl ? -1 : 1);
  else if (e.key === "ArrowLeft") next = i + (rtl ? 1 : -1);
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = props.tabs.length - 1;
  if (next !== null) {
    e.preventDefault();
    const idx = (next + props.tabs.length) % props.tabs.length;
    model.value = props.tabs[idx].id;
    buttons.value[idx]?.focus();
  }
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div>
      <div role="tablist"
        :class="variant === 'pills'
          ? 'gui-nav-scroll inline-flex max-w-full gap-1 border p-1'
          : variant === 'boxed'
            ? 'inline-flex flex-wrap gap-1 rounded-2xl border p-1.5'
            : 'gui-nav-scroll flex max-w-full gap-1 border-b'"
        :style="variant === 'underline'
          ? { borderColor: 'var(--gui-line)' }
          : { background: 'var(--gui-surface-2)', borderColor: 'var(--gui-line)', borderRadius: 'calc(var(--chip-radius,999px) + 4px)' }">
        <button v-for="(tab, i) in tabs" :id="`${uid}-tab-${tab.id}`" :key="tab.id" ref="buttons" type="button" role="tab"
          :aria-selected="model === tab.id" :aria-controls="`${uid}-panel-${tab.id}`"
          :tabindex="model === tab.id ? 0 : -1"
          :class="[
            'inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-sm font-extrabold transition-all',
            variant === 'underline' ? 'border-b-2' : '',
          ]"
          :style="{ borderRadius: variant === 'underline' ? 'var(--radius-sm) var(--radius-sm) 0 0' : 'var(--chip-radius,999px)',
            ...(model === tab.id
            ? variant === 'underline'
              ? { borderColor: 'var(--gui-brand)', color: 'var(--gui-brand-strong)' }
              : { background: 'var(--gui-surface)', color: 'var(--gui-ink)', boxShadow: 'var(--gui-shadow)' }
            : { color: 'var(--gui-muted)', borderColor: 'transparent' }) }"
          @click="model = tab.id" @keydown="onKey($event, i)">
          {{ tab.label }}
          <span v-if="tab.badge !== undefined" class="gui-num rounded-full px-1.5 text-[11px]"
            style="background: var(--gui-accent-soft); color: var(--gui-accent)">{{ fmtNum(tab.badge, lang) }}</span>
        </button>
      </div>
      <div v-for="tab in tabs" v-show="model === tab.id" :id="`${uid}-panel-${tab.id}`" :key="tab.id" role="tabpanel" :aria-labelledby="`${uid}-tab-${tab.id}`" class="pt-4">
        <slot :name="`tab-${tab.id}`" :tab="tab" />
      </div>
    </div>
  </GuiRoot>
</template>
