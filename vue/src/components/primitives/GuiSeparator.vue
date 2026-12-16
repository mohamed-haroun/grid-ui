<script setup lang="ts">
withDefaults(defineProps<{ orientation?: "horizontal" | "vertical"; decorative?: boolean }>(),
  { orientation: "horizontal", decorative: true });
</script>
<template>
  <div class="gui-separator" :data-orientation="orientation"
    :role="decorative ? 'none' : 'separator'"
    :aria-orientation="decorative ? undefined : orientation"
    :aria-hidden="decorative || undefined" />
</template>
