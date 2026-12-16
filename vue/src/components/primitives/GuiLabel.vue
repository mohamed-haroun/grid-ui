<script setup lang="ts">
defineProps<{ htmlFor?: string; required?: boolean; disabled?: boolean }>();
</script>
<template>
  <label class="gui-label" :for="htmlFor" :data-disabled="disabled || undefined">
    <slot />
    <span v-if="required" style="color: var(--gui-danger)" aria-hidden="true">*</span>
    <span v-if="required" class="sr-only">(required)</span>
  </label>
</template>
