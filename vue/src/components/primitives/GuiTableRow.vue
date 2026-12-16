<script setup lang="ts">
defineProps<{ selected?: boolean }>();
</script>
<template>
  <tr :data-selected="selected || undefined"><slot /></tr>
</template>
