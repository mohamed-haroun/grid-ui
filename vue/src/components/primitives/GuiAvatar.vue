<script setup lang="ts">
import { computed } from "vue";
import { hueFrom, initials } from "../../lib/utils";
const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 36 });
const h = computed(() => hueFrom(props.name));
</script>
<template>
  <span
    aria-hidden="true"
    class="gui-avatar"
    :style="{
      width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.32}px`, letterSpacing: 0,
      background: `linear-gradient(135deg,hsl(${h} 52% 36%),hsl(${(h + 45) % 360} 55% 28%))`,
    }"
  >{{ initials(name) }}</span>
</template>
