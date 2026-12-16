<script setup lang="ts">
import { t, type Lang } from "../../lib/utils";
withDefaults(defineProps<{ lang?: Lang; rows?: number; label?: string }>(), { lang: "ar", rows: 4 });
</script>
<template>
  <div aria-busy="true" role="status" :aria-label="label ?? t(lang, 'Loading…', 'جاري التحميل…')" class="grid gap-2.5 p-1">
    <div v-for="i in rows" :key="i" class="flex items-center gap-3" :style="{ opacity: 1 - (i - 1) * 0.16 }">
      <div class="gui-skeleton" style="width: 36px; height: 36px; border-radius: 50%" />
      <div class="grid min-w-0 flex-1 gap-1.5">
        <div class="gui-skeleton" :style="{ height: '13px', width: `${62 - (i - 1) * 7}%` }" />
        <div class="gui-skeleton" :style="{ height: '11px', width: `${38 - (i - 1) * 4}%` }" />
      </div>
      <div class="gui-skeleton hidden sm:block" style="height: 22px; width: 72px; border-radius: 999px" />
    </div>
  </div>
</template>
