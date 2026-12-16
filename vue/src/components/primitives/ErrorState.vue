<script setup lang="ts">
import { AlertTriangle, RotateCcw } from "lucide-vue-next";
import GuiButton from "./GuiButton.vue";
import { t, type Lang } from "../../lib/utils";
withDefaults(defineProps<{ lang?: Lang; title?: string; message?: string; retryable?: boolean; compact?: boolean }>(), { lang: "ar" });
defineEmits<{ retry: [] }>();
</script>
<template>
  <div role="alert" :class="['grid place-items-center gap-2 px-4 text-center', compact ? 'py-6' : 'py-12']">
    <span class="gui-pop grid place-items-center rounded-full" :style="{ width: compact ? '48px' : '64px', height: compact ? '48px' : '64px', background: 'var(--gui-danger-soft)', color: 'var(--gui-danger)' }">
      <AlertTriangle :size="28" aria-hidden="true" />
    </span>
    <p class="text-base font-extrabold">{{ title ?? t(lang, "Something went wrong", "حصلت مشكلة") }}</p>
    <p class="max-w-sm text-sm gui-muted">
      {{ message ?? t(lang, "We couldn't load this. Check your connection and try again.", "معرفناش نحمّل البيانات. اتأكد من الاتصال وحاول تاني.") }}
    </p>
    <GuiButton v-if="retryable" variant="ghost" size="sm" class="mt-2" @click="$emit('retry')">
      <RotateCcw :size="15" aria-hidden="true" />{{ t(lang, "Try again", "حاول تاني") }}
    </GuiButton>
  </div>
</template>
