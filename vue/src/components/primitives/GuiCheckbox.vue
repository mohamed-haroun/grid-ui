<script setup lang="ts">
import { ref, watchEffect } from "vue";
defineOptions({ inheritAttrs: false });
const props = defineProps<{ label?: string; hint?: string; indeterminate?: boolean; disabled?: boolean }>();
const model = defineModel<boolean>({ default: false });
const box = ref<HTMLInputElement | null>(null);
watchEffect(() => { if (box.value) box.value.indeterminate = !!props.indeterminate; });
</script>
<template>
  <label v-if="label" :class="['flex min-h-11 items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm font-semibold transition-colors',
      disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-[var(--gui-surface-2)]']">
    <input ref="box" v-bind="$attrs" v-model="model" type="checkbox" class="gui-check" :disabled="disabled" />
    <span class="grid">
      <span>{{ label }}</span>
      <span v-if="hint" class="text-xs font-normal gui-muted">{{ hint }}</span>
    </span>
  </label>
  <label v-else :class="['grid size-11 place-items-center rounded-lg transition-colors',
      disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-[var(--gui-surface-2)]']">
    <input ref="box" v-bind="$attrs" v-model="model" type="checkbox" class="gui-check" :disabled="disabled" />
  </label>
</template>
