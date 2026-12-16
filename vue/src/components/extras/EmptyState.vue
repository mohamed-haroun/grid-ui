<script setup lang="ts">
import { computed } from "vue";
import { CheckCircle2, Inbox, SearchX, TriangleAlert } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import { useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & {
    variant?: "inbox" | "search" | "error" | "success";
    title?: string; hint?: string; compact?: boolean;
  }>(),
  { variant: "inbox" },
);
const { lang, tr } = useLang(props);
const meta = computed(() => ({
  inbox: { icon: Inbox, bg: "var(--gui-accent-soft)", fg: "var(--gui-accent)",
    title: tr("Nothing here yet", "لسه مفيش حاجة هنا"),
    hint: tr("When something arrives, it will show up here.", "أول ما يوصل حاجة هتظهر هنا.") },
  search: { icon: SearchX, bg: "var(--gui-info-soft)", fg: "var(--gui-info)",
    title: tr("No matches", "مفيش نتائج مطابقة"),
    hint: tr("Try a different search or clear the filters.", "جرّب بحث تاني أو امسح الفلاتر.") },
  error: { icon: TriangleAlert, bg: "var(--gui-danger-soft)", fg: "var(--gui-danger)",
    title: tr("Something went wrong", "حصلت مشكلة"),
    hint: tr("We couldn't load this. Try again in a moment.", "معرفناش نحمّل البيانات. حاول تاني بعد شوية.") },
  success: { icon: CheckCircle2, bg: "var(--gui-success-soft)", fg: "var(--gui-success)",
    title: tr("All done", "كله تمام"),
    hint: tr("Nothing left waiting on you.", "مفيش حاجة مستنياك.") },
}[props.variant]));
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div :role="variant === 'error' ? 'alert' : 'status'" :class="['grid place-items-center gap-2 px-4 text-center', compact ? 'py-6' : 'py-12']">
      <span class="gui-pop grid place-items-center rounded-full"
        :style="{ width: compact ? '48px' : '64px', height: compact ? '48px' : '64px', background: meta.bg, color: meta.fg }">
        <component :is="meta.icon" :size="compact ? 22 : 28" aria-hidden="true" />
      </span>
      <p class="break-words text-lg font-black leading-snug">{{ title ?? meta.title }}</p>
      <p class="max-w-sm break-words text-sm font-semibold leading-relaxed gui-muted">{{ hint ?? meta.hint }}</p>
      <div v-if="$slots.action" class="mt-2"><slot name="action" /></div>
    </div>
  </GuiRoot>
</template>
