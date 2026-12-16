<script setup lang="ts">
import { computed } from "vue";
import GuiAvatar from "./GuiAvatar.vue";
const props = withDefaults(defineProps<{ names: string[]; size?: number; max?: number }>(), { size: 30, max: 4 });
const shown = computed(() => props.names.slice(0, props.max));
const extra = computed(() => props.names.length - shown.value.length);
</script>
<template>
  <span class="gui-avatar-stack inline-flex items-center" role="img" :aria-label="names.join('، ')" :title="names.join('، ')">
    <span
      v-for="(n, i) in shown" :key="n + i"
      :style="{ marginInlineStart: i ? `${-size * 0.32}px` : 0, zIndex: shown.length - i, position: 'relative' }"
    ><GuiAvatar :name="n" :size="size" /></span>
    <span
      v-if="extra > 0" class="gui-avatar"
      :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.32}px`, marginInlineStart: `${-size * 0.32}px`, position: 'relative', zIndex: 0, background: 'var(--gui-surface-2)', color: 'var(--gui-muted)', border: '1.5px solid var(--gui-line)' }"
    ><span dir="ltr">+{{ extra }}</span></span>
  </span>
</template>
