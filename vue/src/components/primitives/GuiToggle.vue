<script setup lang="ts">
withDefaults(defineProps<{ variant?: "default" | "outline"; size?: "sm" | "md"; disabled?: boolean; label?: string }>(),
  { variant: "default", size: "md" });
const model = defineModel<boolean>({ default: false });
</script>
<template>
  <button type="button" class="gui-toggle" :class="size === 'sm' && 'gui-toggle-sm'"
    :data-variant="variant" :aria-pressed="model" :aria-label="label" :disabled="disabled"
    @click="model = !model">
    <slot />
  </button>
</template>
