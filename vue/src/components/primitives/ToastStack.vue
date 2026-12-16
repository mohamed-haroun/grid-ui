<script setup lang="ts">
import { CheckCircle2, Info, X, XCircle } from "lucide-vue-next";
import GuiRoot from "./GuiRoot.vue";
import { t, type GuiToast, type Lang } from "../../lib/utils";
withDefaults(defineProps<{ toasts: GuiToast[]; lang?: Lang }>(), { lang: "ar" });
const emit = defineEmits<{ dismiss: [id: string] }>();
const icon = (tone?: string) => (tone === "danger" ? XCircle : tone === "info" ? Info : CheckCircle2);
const color = (tone?: string) =>
  tone === "danger" ? "var(--gui-danger)" : tone === "info" ? "var(--gui-info)" : "var(--gui-success)";
</script>
<template>
  <GuiRoot :lang="lang">
    <div class="pointer-events-none fixed z-[90] grid w-[min(24rem,calc(100vw-2rem))] gap-2" style="inset-inline-start:1rem;bottom:max(1.25rem,env(safe-area-inset-bottom))" aria-live="polite">
      <div
        v-for="toast in toasts" :key="toast.id"
        class="gui-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5"
        style="background: var(--gui-surface); border-color: var(--gui-line); box-shadow: var(--gui-shadow-lg)"
        role="status"
      >
        <component :is="icon(toast.tone)" :size="19" :style="{ color: color(toast.tone) }" aria-hidden="true" class="mt-0.5 flex-none" />
        <div class="min-w-0 flex-1">
          <p class="text-sm font-extrabold">{{ toast.title }}</p>
          <p v-if="toast.hint" class="text-[13px] leading-relaxed gui-muted">{{ toast.hint }}</p>
          <button
            v-if="toast.action" type="button" class="mt-1 inline-flex min-h-10 items-center text-[13px] font-extrabold"
            style="color: var(--gui-brand-strong)"
            @click="toast.action.onClick(); emit('dismiss', toast.id)"
          >{{ toast.action.label }}</button>
        </div>
        <button type="button" class="gui-icon-btn" :aria-label="t(lang, 'Dismiss', 'إغلاق')" @click="emit('dismiss', toast.id)">
          <X :size="14" aria-hidden="true" />
        </button>
      </div>
    </div>
  </GuiRoot>
</template>
