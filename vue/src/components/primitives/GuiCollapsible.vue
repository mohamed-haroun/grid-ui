<script setup lang="ts">
import { useId } from "vue";
import { ChevronDown } from "lucide-vue-next";
defineProps<{ title?: string; disabled?: boolean }>();
const open = defineModel<boolean>("open", { default: false });
const panelId = useId();
</script>
<template>
  <div class="gui-collapsible">
    <button type="button" class="gui-collapsible-trigger" :disabled="disabled"
      :aria-expanded="open" :aria-controls="panelId" @click="open = !open">
      <span class="min-w-0 flex-1"><slot name="trigger">{{ title }}</slot></span>
      <ChevronDown :size="18" class="gui-collapsible-chevron" aria-hidden="true" />
    </button>
    <div :id="panelId" role="region" class="gui-collapsible-panel" :data-open="open"
      :aria-hidden="!open" :inert="!open || undefined">
      <div><div class="px-4 pb-4 text-sm leading-relaxed gui-muted"><slot /></div></div>
    </div>
  </div>
</template>
