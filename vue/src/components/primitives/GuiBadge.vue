<script setup lang="ts">
export type GuiBadgeVariant = "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info";
withDefaults(defineProps<{ variant?: GuiBadgeVariant; dot?: boolean }>(), { variant: "default" });
</script>
<template>
  <span class="gui-badge" :data-variant="variant">
    <span v-if="dot" class="gui-dot" style="width:7px;height:7px;background:currentColor" aria-hidden="true" />
    <slot />
  </span>
</template>
