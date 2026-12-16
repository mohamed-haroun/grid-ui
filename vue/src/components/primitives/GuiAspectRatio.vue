<script setup lang="ts">
import { computed } from "vue";
const props = withDefaults(defineProps<{ ratio?: number | string }>(), { ratio: 16 / 9 });
const style = computed(() => ({
  aspectRatio: typeof props.ratio === "number" ? String(props.ratio) : props.ratio.replace("/", " / "),
}));
</script>
<template>
  <div class="gui-aspect" :style="style"><slot /></div>
</template>
