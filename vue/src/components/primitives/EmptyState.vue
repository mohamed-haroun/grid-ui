<script setup lang="ts">
import { Inbox } from "lucide-vue-next";
import { t, type Lang } from "../../lib/utils";
withDefaults(defineProps<{ lang?: Lang; title?: string; hint?: string; compact?: boolean }>(), { lang: "ar" });
</script>
<template>
  <div :class="['grid place-items-center gap-2 px-4 text-center', compact ? 'py-6' : 'py-12']">
    <span class="gui-pop grid place-items-center rounded-full"  :style="{ width: compact ? '48px' : '64px', height: compact ? '48px' : '64px' }" style=" background: var(--gui-brand-soft); color: var(--gui-brand-strong)">
      <slot name="icon"><Inbox :size="28" aria-hidden="true" /></slot>
    </span>
    <p class="text-base font-extrabold">{{ title ?? t(lang, "Nothing here yet", "لسه مفيش حاجة هنا") }}</p>
    <p v-if="hint" class="max-w-sm text-sm gui-muted">{{ hint }}</p>
    <div v-if="$slots.action" class="mt-2"><slot name="action" /></div>
  </div>
</template>
