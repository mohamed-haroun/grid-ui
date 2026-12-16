<script setup lang="ts">
import { computed } from "vue";
const props = defineProps<{ value: number; label?: string; tone?: string }>();
const pct = computed(() => Math.max(0, Math.min(100, props.value)));
</script>
<template>
  <div class="gui-progress" role="progressbar" :aria-valuenow="Math.round(pct)" aria-valuemin="0" aria-valuemax="100" :aria-label="label">
    <i :style="{ width: `${pct}%`, background: tone }" />
  </div>
</template>
