<script setup lang="ts">
import { computed } from "vue";
import { hueFrom, initials } from "../../lib/utils";
const props = withDefaults(
  defineProps<{ name: string; size?: number; ring?: boolean }>(),
  { size: 36, ring: true },
);
const h = computed(() => hueFrom(props.name));
const label = computed(() => [...initials(props.name)].join("\u200c"));
</script>
<template>
  <span aria-hidden="true" class="gui-avatar"
    :style="{
      width: `${size}px`, height: `${size}px`, fontSize: `${Math.max(size * 0.36, 10)}px`, lineHeight: 1,
      background: `linear-gradient(135deg,hsl(${h} 52% 36%),hsl(${(h + 45) % 360} 55% 28%))`,
      boxShadow: ring ? 'inset 0 0 0 2px rgb(255 255 255/.35), 0 0 0 2px var(--gui-surface)' : 'none',
    }" :title="name">{{ label }}</span>
</template>
