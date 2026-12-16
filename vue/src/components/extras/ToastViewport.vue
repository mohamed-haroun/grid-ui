<script setup lang="ts">
import { CheckCircle2, Info, X, XCircle } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import { useLang, type GuiCommonProps } from "../../lib/utils";
import type { ToastItem } from "./toast";
const props = defineProps<GuiCommonProps & { toasts: ToastItem[] }>();
const emit = defineEmits<{ dismiss: [id: number] }>();
const { lang, tr } = useLang(props);
const icon = (k: string) => (k === "error" ? XCircle : k === "info" ? Info : CheckCircle2);
const color = (k: string) =>
  k === "error" ? "var(--gui-danger)" : k === "info" ? "var(--gui-info)" : "var(--gui-success)";
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="pointer-events-none fixed bottom-5 inset-inline-end-5 z-[90] grid w-[min(22rem,calc(100vw-2rem))] gap-2" aria-live="polite">
      <div v-for="toast in toasts" :key="toast.id" role="status"
        class="gui-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5"
        style="background: var(--gui-surface); border-color: var(--gui-line); box-shadow: var(--gui-shadow-lg)">
        <component :is="icon(toast.kind)" :size="19" aria-hidden="true" class="mt-0.5 flex-none"
          :style="{ color: color(toast.kind) }" />
        <div class="min-w-0 flex-1">
          <p class="text-sm font-extrabold">{{ toast.title }}</p>
          <p v-if="toast.body" class="text-xs gui-muted">{{ toast.body }}</p>
          <button v-if="toast.actionLabel" type="button" class="mt-1 inline-flex min-h-9 items-center text-[13px] font-extrabold"
            style="color: var(--gui-brand-strong)"
            @click="toast.onAction?.(); emit('dismiss', toast.id)">{{ toast.actionLabel }}</button>
        </div>
        <button type="button" class="gui-icon-btn" style="width: 2.25rem; height: 2.25rem"
          :aria-label="tr('Dismiss', 'إغلاق')" @click="emit('dismiss', toast.id)">
          <X :size="14" aria-hidden="true" />
        </button>
      </div>
    </div>
  </GuiRoot>
</template>
