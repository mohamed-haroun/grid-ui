<script setup lang="ts">
import { CheckCircle2, Info, X, XCircle } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import { useLang, type GuiCommonProps } from "../../lib/utils";
import type { ToastItem } from "./toast";
const props = defineProps<GuiCommonProps & { toasts: ToastItem[] }>();
const emit = defineEmits<{ dismiss: [id: number]; pause: [id: number]; resume: [id: number] }>();
const { lang, tr } = useLang(props);
const icon = (k: string) => (k === "error" ? XCircle : k === "info" ? Info : CheckCircle2);
const color = (k: string) =>
  k === "error" ? "var(--gui-danger)" : k === "info" ? "var(--gui-info)" : "var(--gui-success)";
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="pointer-events-none fixed inset-inline-end-4 z-[90] grid w-[min(22rem,calc(100vw-2rem))] gap-2" style="bottom: max(1rem, env(safe-area-inset-bottom))" aria-live="polite">
      <div v-for="toast in toasts" :key="toast.id" :role="toast.kind === 'error' ? 'alert' : 'status'"
        class="gui-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-4"
        :style="{ background: 'var(--gui-surface)', borderColor: 'var(--gui-line)', borderInlineStart: `4px solid ${color(toast.kind)}`, boxShadow: 'var(--gui-shadow-lg)' }"
        @mouseenter="emit('pause', toast.id)" @mouseleave="emit('resume', toast.id)"
        @focusin="emit('pause', toast.id)" @focusout="emit('resume', toast.id)">
        <component :is="icon(toast.kind)" :size="19" aria-hidden="true" class="mt-0.5 flex-none"
          :style="{ color: color(toast.kind) }" />
        <div class="min-w-0 flex-1">
          <p dir="auto" class="break-words font-extrabold leading-snug">{{ toast.title }}</p>
          <p v-if="toast.body" dir="auto" class="mt-0.5 break-words text-sm leading-relaxed gui-muted">{{ toast.body }}</p>
          <button v-if="toast.actionLabel" type="button" class="mt-1 inline-flex min-h-11 items-center px-1 text-sm font-extrabold underline underline-offset-2"
            style="color: var(--gui-brand-strong)"
            @click="toast.onAction?.(); emit('dismiss', toast.id)">{{ toast.actionLabel }}</button>
        </div>
        <button type="button" class="gui-icon-btn" style="width: 2.75rem; height: 2.75rem"
          :aria-label="tr('Dismiss', 'إغلاق')" @click="emit('dismiss', toast.id)">
          <X :size="16" aria-hidden="true" />
        </button>
      </div>
    </div>
  </GuiRoot>
</template>
