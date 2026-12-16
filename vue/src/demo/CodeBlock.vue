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
  <div class="overflow-hidden border" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
    <div class="flex items-center gap-2 border-b px-4 py-2.5" style="border-color: var(--line)">
      <span class="text-[13px] font-bold gui-muted">{{ title ?? (lang === "ar" ? "الكود" : "Code") }}</span>
      <button type="button" class="ms-auto inline-flex min-h-8 items-center gap-1.5 px-2 text-[12.5px] font-semibold"
        style="color: var(--primary)" @click="copy">
        <Check v-if="copied" :size="14" aria-hidden="true" />
        <Copy v-else :size="14" aria-hidden="true" />
        {{ copied ? (lang === "ar" ? "اتنسخ" : "Copied") : (lang === "ar" ? "انسخ" : "Copy") }}
      </button>
    </div>
    <pre dir="ltr" class="gui-scroll max-w-full overflow-x-auto p-4 text-start text-[13.5px] leading-relaxed xl:p-5 xl:text-sm"><code>{{ code }}</code></pre>
  </div>
</template>
