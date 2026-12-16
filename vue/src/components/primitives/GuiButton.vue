<script setup lang="ts">
import { Loader2 } from "lucide-vue-next";
export type ButtonVariant = "primary" | "accent" | "ghost" | "soft" | "danger" | "danger-soft" | "quiet";
withDefaults(
  defineProps<{ variant?: ButtonVariant; size?: "sm" | "lg"; loading?: boolean; disabled?: boolean; type?: "button" | "submit" | "reset" }>(),
  { variant: "primary", type: "button" },
);
</script>
<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined" :data-loading="loading || undefined"
    :class="['gui-btn', `gui-btn-${variant}`, size && `gui-btn-${size}`]"
  >
    <Loader2 v-if="loading" class="gui-spin" :size="16" aria-hidden="true" />
    <slot />
  </button>
</template>
