<script setup lang="ts">
withDefaults(defineProps<{ scope?: "col" | "row"; numeric?: boolean }>(), { scope: "col" });
</script>
<template>
  <th :scope="scope" :class="numeric && 'text-end'"><slot /></th>
</template>
