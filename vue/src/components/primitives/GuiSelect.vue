<script setup lang="ts">
defineOptions({ inheritAttrs: false });
const model = defineModel<string | number>({ default: "" });
</script>
<template>
  <select v-bind="$attrs" v-model="model" class="gui-input"><slot /></select>
</template>
