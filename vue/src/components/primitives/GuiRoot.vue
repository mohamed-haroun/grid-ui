<script setup lang="ts">
import { useLang, type GuiCommonProps } from "../../lib/utils";
const props = defineProps<GuiCommonProps>();
const { lang, dir } = useLang(props);
</script>
<template>
  <div class="gui-root" :lang="lang" :dir="dir"><slot /></div>
</template>
