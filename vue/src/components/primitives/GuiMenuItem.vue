<script setup lang="ts">
import { Check } from "lucide-vue-next";
defineProps<{ danger?: boolean; checked?: boolean; hint?: string; disabled?: boolean }>();
</script>
<template>
  <button type="button" role="menuitem" class="gui-menu-item" :data-danger="danger || undefined" :disabled="disabled">
    <slot name="icon" />
    <span class="min-w-0 flex-1"><slot /></span>
    <span v-if="hint" class="text-[13px] gui-faint">{{ hint }}</span>
    <Check v-if="checked" :size="16" style="color: var(--gui-brand)" aria-hidden="true" />
  </button>
</template>
