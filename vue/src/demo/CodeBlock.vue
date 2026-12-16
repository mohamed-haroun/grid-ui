<script setup lang="ts">
import { ref } from "vue";
import { Check, Copy } from "lucide-vue-next";
import type { Lang } from "../index";

const props = defineProps<{ code: string; lang: Lang; title?: string }>();
const copied = ref(false);
async function copy() {
  try {
    await navigator.clipboard.writeText(props.code);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1600);
  } catch { /* clipboard unavailable */ }
}
</script>

<template>
  <div class="gui-codeblock" data-codeblock>
    <div class="gui-codeblock-bar">
      <span>{{ title ?? (lang === "ar" ? "الكود" : "Code") }}</span>
      <button type="button" class="gui-copy-btn" @click="copy">
        <Check v-if="copied" :size="14" aria-hidden="true" />
        <Copy v-else :size="14" aria-hidden="true" />
        {{ copied ? (lang === "ar" ? "اتنسخ" : "Copied") : (lang === "ar" ? "انسخ" : "Copy") }}
      </button>
    </div>
    <pre dir="ltr" class="gui-scroll text-start"><code>{{ code }}</code></pre>
  </div>
</template>
