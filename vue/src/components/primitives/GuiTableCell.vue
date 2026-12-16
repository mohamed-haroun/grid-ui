<script setup lang="ts">
defineProps<{ numeric?: boolean }>();
</script>
<template>
  <td :class="[numeric && 'gui-num text-end']"><slot /></td>
</template>
