<script setup lang="ts">
defineProps<{ label?: string; hint?: string; disabled?: boolean }>();
const model = defineModel<boolean>({ default: false });
</script>
<template>
  <button v-if="label" type="button" role="switch" :aria-checked="model" :disabled="disabled"
    class="flex min-h-11 w-full items-center justify-between gap-3 text-start disabled:cursor-not-allowed disabled:opacity-50"
    @click="model = !model">
    <span class="grid">
      <span class="text-sm font-semibold">{{ label }}</span>
      <span v-if="hint" class="text-xs gui-muted">{{ hint }}</span>
    </span>
    <span class="gui-switch" :aria-checked="model" aria-hidden="true" />
  </button>
  <button v-else type="button" role="switch" :aria-checked="model" :disabled="disabled"
    class="inline-flex min-h-11 items-center disabled:cursor-not-allowed disabled:opacity-50"
    @click="model = !model">
    <span class="gui-switch" :aria-checked="model" aria-hidden="true" />
  </button>
</template>
