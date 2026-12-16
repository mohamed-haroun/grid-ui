<script setup lang="ts">
defineOptions({ inheritAttrs: false });
const model = defineModel<string>({ default: "" });
</script>
<template>
  <textarea v-bind="$attrs" v-model="model" class="gui-input" />
</template>
