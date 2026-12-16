<script setup lang="ts">
import { ref, useId } from "vue";
import { X } from "lucide-vue-next";
import GuiRoot from "./GuiRoot.vue";
import GuiIconButton from "./GuiIconButton.vue";
import { t, useOverlay, type Lang } from "../../lib/utils";
const props = withDefaults(
  defineProps<{ open: boolean; lang?: Lang; title?: string; description?: string; width?: number }>(),
  { lang: "ar", width: 480 },
);
const emit = defineEmits<{ close: [] }>();
const id = useId();
const descId = useId();
const root = ref<HTMLElement | null>(null);
useOverlay(() => props.open, () => emit("close"), root);
</script>
<template>
  <GuiRoot v-if="open" :lang="lang">
    <div class="gui-overlay" @mousedown.self="emit('close')">
      <div ref="root" role="dialog" aria-modal="true" tabindex="-1"
        :aria-labelledby="title ? id : undefined"
        :aria-describedby="description ? descId : undefined"
        class="gui-modal gui-scroll" :style="{ maxWidth: `${width}px` }">
        <header v-if="title || description" class="flex items-start gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div class="min-w-0 flex-1">
            <h2 v-if="title" :id="id" class="text-lg font-extrabold">{{ title }}</h2>
            <p v-if="description" :id="descId" class="mt-1 text-sm gui-muted">{{ description }}</p>
          </div>
          <GuiIconButton :label="t(lang, 'Close', 'إغلاق')" @click="emit('close')"><X :size="18" aria-hidden="true" /></GuiIconButton>
        </header>
        <div class="px-5 py-5 sm:px-6"><slot /></div>
        <footer v-if="$slots.footer" class="flex flex-wrap justify-end gap-2 px-5 pb-5 sm:px-6 sm:pb-6"><slot name="footer" /></footer>
      </div>
    </div>
  </GuiRoot>
</template>
