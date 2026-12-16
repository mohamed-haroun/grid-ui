<script setup lang="ts">
import { ref, useId, type Component } from "vue";
import { ChevronDown } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import { useLang, type GuiCommonProps } from "../../lib/utils";
export interface AccordionItem { title: string; body?: string; icon?: Component }
const props = withDefaults(
  defineProps<GuiCommonProps & { items: AccordionItem[]; multiple?: boolean; defaultOpen?: number[] }>(),
  { multiple: false, defaultOpen: () => [0] },
);
const { lang } = useLang(props);
const open = ref(new Set(props.defaultOpen));
const uid = useId();
function toggle(i: number) {
  const next = new Set(props.multiple ? open.value : []);
  if (open.value.has(i)) next.delete(i); else next.add(i);
  open.value = next;
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="gui-card overflow-hidden">
      <div v-for="(item, i) in items" :key="i" :class="i > 0 && 'border-t'" :style="{ borderColor: 'var(--gui-line)' }">
        <button type="button" :id="`${uid}-btn-${i}`"
          class="flex min-h-14 w-full items-center gap-3 px-5 py-4 text-start font-extrabold transition-colors hover:bg-[var(--gui-surface-2)]"
          :aria-expanded="open.has(i)" :aria-controls="`${uid}-panel-${i}`" @click="toggle(i)">
          <component :is="item.icon" v-if="item.icon" :size="18" aria-hidden="true" style="color: var(--gui-brand)" />
          <span class="flex-1">{{ item.title }}</span>
          <ChevronDown :size="17" aria-hidden="true" class="gui-muted"
            :style="{ transition: 'transform .25s', transform: open.has(i) ? 'rotate(180deg)' : undefined }" />
        </button>
        <div :id="`${uid}-panel-${i}`" role="region" :aria-labelledby="`${uid}-btn-${i}`"
          :inert="!open.has(i) || undefined" class="grid transition-all duration-300"
          :style="{ gridTemplateRows: open.has(i) ? '1fr' : '0fr', opacity: open.has(i) ? 1 : 0 }">
          <div class="overflow-hidden">
            <div class="px-5 pb-5 text-sm leading-relaxed gui-muted">
              <slot :name="`item-${i}`" :item="item">{{ item.body }}</slot>
            </div>
          </div>
        </div>
      </div>
    </div>
  </GuiRoot>
</template>
