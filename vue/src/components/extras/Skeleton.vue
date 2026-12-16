<script setup lang="ts">
import GuiRoot from "../primitives/GuiRoot.vue";
import { useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & { variant?: "lines" | "card" | "table" | "stat"; rows?: number }>(),
  { variant: "lines", rows: 4 },
);
const { lang, tr } = useLang(props);
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div aria-busy="true" role="status"><span class="sr-only">{{ tr("Loading…", "جاري التحميل…") }}</span><div aria-hidden="true">
      <div v-if="variant === 'lines'" class="grid gap-2.5">
        <div v-for="i in rows" :key="i" class="gui-skeleton"
          :style="{ height: '14px', width: `${Math.max(92 - (i - 1) * 13, 30)}%` }" />
      </div>
      <div v-else-if="variant === 'card'" class="gui-card overflow-hidden">
        <div class="gui-skeleton" style="height: 150px; border-radius: 0" />
        <div class="grid gap-2.5 p-5">
          <div class="gui-skeleton" style="height: 16px; width: 65%" />
          <div class="gui-skeleton" style="height: 13px; width: 45%" />
          <div class="gui-skeleton" style="height: 38px; width: 40%; border-radius: 999px" />
        </div>
      </div>
      <div v-else-if="variant === 'stat'" class="gui-card grid gap-2.5 p-5">
        <div class="gui-skeleton" style="height: 13px; width: 45%" />
        <div class="gui-skeleton" style="height: 30px; width: 65%" />
        <div class="gui-skeleton" style="height: 12px; width: 55%" />
      </div>
      <div v-else class="grid gap-2.5">
        <div v-for="i in rows" :key="i" class="flex items-center gap-3" :style="{ opacity: 1 - (i - 1) * 0.14 }">
          <div class="gui-skeleton" style="width: 36px; height: 36px; border-radius: 50%" />
          <div class="grid flex-1 gap-1.5">
            <div class="gui-skeleton" :style="{ height: '13px', width: `${Math.max(60 - (i - 1) * 6, 34)}%` }" />
            <div class="gui-skeleton" :style="{ height: '11px', width: `${Math.max(36 - (i - 1) * 4, 22)}%` }" />
          </div>
          <div class="gui-skeleton hidden sm:block" style="height: 22px; width: 72px; border-radius: 999px" />
          <div class="gui-skeleton hidden sm:block" style="height: 14px; width: 64px" />
        </div>
      </div>
    </div></div>
  </GuiRoot>
</template>
