<script setup lang="ts">
import { computed, type CSSProperties } from "vue";
const props = withDefaults(
  defineProps<{ orientation?: "vertical" | "horizontal" | "both";
    height?: string; maxHeight?: string; label?: string }>(),
  { orientation: "vertical" },
);
const style = computed<CSSProperties>(() => ({
  height: props.height, maxHeight: props.maxHeight,
  overflowY: props.orientation === "horizontal" ? "hidden" : "auto",
  overflowX: props.orientation === "vertical" ? "hidden" : "auto",
}));
</script>
<template>
  <div class="gui-scroll-area" tabindex="0" :role="label ? 'region' : undefined"
    :aria-label="label" :style="style"><slot /></div>
</template>
