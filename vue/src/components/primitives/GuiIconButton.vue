<script setup lang="ts">
defineProps<{ label: string; disabled?: boolean }>();
</script>
<template>
  <button type="button" class="gui-icon-btn" :aria-label="label" :title="label" :disabled="disabled">
    <slot />
  </button>
</template>
