<script setup lang="ts">
import { Loader2 } from "lucide-vue-next";
withDefaults(defineProps<{ size?: number }>(), { size: 16 });
</script>
<template><Loader2 class="gui-spin" :size="size" aria-hidden="true" /></template>
