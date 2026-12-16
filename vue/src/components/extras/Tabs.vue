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
          ? 'gui-nav-scroll flex max-w-full gap-2 pb-0.5'
          : variant === 'boxed'
            ? 'gui-nav-scroll inline-flex max-w-full gap-1 border p-1'
            : 'gui-nav-scroll flex max-w-full gap-1 border-b'"
        :style="variant === 'underline'
          ? { borderColor: 'var(--gui-line)' }
          : variant === 'boxed'
            ? { background: 'var(--gui-surface-2)', borderColor: 'var(--gui-line)', borderRadius: 'calc(var(--chip-radius,999px) + 4px)' }
            : undefined">
        <button v-for="(tab, i) in tabs" :id="`${uid}-tab-${tab.id}`" :key="tab.id" ref="buttons" type="button" role="tab"
          :aria-selected="model === tab.id" :aria-controls="`${uid}-panel-${tab.id}`"
          :tabindex="model === tab.id ? 0 : -1"
          :class="[
            'inline-flex min-h-11 flex-none items-center gap-1.5 whitespace-nowrap px-4 py-2 text-sm font-extrabold transition-all',
            variant === 'underline' ? 'border-b-2' : '',
          ]"
          :style="{ borderRadius: variant === 'underline' ? 'var(--radius-sm) var(--radius-sm) 0 0' : 'var(--chip-radius,999px)',
            ...(model === tab.id
            ? variant === 'underline'
              ? { borderColor: 'var(--gui-brand)', color: 'var(--gui-brand-strong)' }
              : variant === 'pills'
                ? { background: 'var(--gui-brand)', color: 'var(--gui-brand-ink)', boxShadow: '0 6px 16px -6px color-mix(in srgb, var(--gui-brand) 60%, transparent)' }
                : { background: 'var(--gui-surface)', color: 'var(--gui-ink)', boxShadow: 'var(--gui-shadow)' }
            : variant === 'pills'
              ? { background: 'var(--gui-surface)', color: 'var(--gui-muted)', border: '1px solid var(--gui-line)' }
              : { color: 'var(--gui-muted)', borderColor: 'transparent' }) }"
          @click="model = tab.id" @keydown="onKey($event, i)">
          {{ tab.label }}
          <span v-if="tab.badge !== undefined" class="gui-num rounded-full px-2 py-0.5 text-xs font-black"
            :style="model === tab.id && variant === 'pills'
              ? { background: 'rgb(255 255 255/.25)', color: 'var(--gui-brand-ink)' }
              : { background: 'var(--gui-accent-soft)', color: 'var(--gui-ink)' }">{{ fmtNum(tab.badge, lang) }}</span>
        </button>
      </div>
      <div v-for="tab in tabs" v-show="model === tab.id" :id="`${uid}-panel-${tab.id}`" :key="tab.id" role="tabpanel" :aria-labelledby="`${uid}-tab-${tab.id}`" class="pt-4">
        <slot :name="`tab-${tab.id}`" :tab="tab" />
      </div>
    </div>
  </GuiRoot>
</template>
