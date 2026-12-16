<script setup lang="ts">
import { ref } from "vue";
import GuiRoot from "./GuiRoot.vue";
import { useOverlay, type Lang } from "../../lib/utils";
const props = withDefaults(defineProps<{ open: boolean; lang?: Lang; label?: string }>(), { lang: "ar" });
const emit = defineEmits<{ close: [] }>();
const root = ref<HTMLElement | null>(null);
useOverlay(() => props.open, () => emit("close"), root);
</script>
<template>
  <GuiRoot v-if="open" :lang="lang">
    <div class="gui-drawer-wrap" @mousedown.self="emit('close')">
      <aside ref="root" class="gui-drawer gui-scroll" role="dialog" aria-modal="true" tabindex="-1" :aria-label="label"><slot /></aside>
    </div>
  </GuiRoot>
</template>
