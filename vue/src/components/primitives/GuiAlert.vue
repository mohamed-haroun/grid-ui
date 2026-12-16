<script setup lang="ts">
import { computed, ref } from "vue";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-vue-next";
import { useLang, type GuiCommonProps } from "../../lib/utils";
export type GuiAlertVariant = "default" | "destructive" | "success" | "warning" | "info";
const props = withDefaults(
  defineProps<GuiCommonProps & { variant?: GuiAlertVariant; title?: string; dismissible?: boolean }>(),
  { variant: "default" },
);
const emit = defineEmits<{ dismiss: [] }>();
const { lang, dir, tr } = useLang(props);
void lang;
const visible = ref(true);
const Icon = computed(() =>
  props.variant === "success" ? CheckCircle2
  : props.variant === "destructive" ? XCircle
  : props.variant === "warning" ? AlertTriangle : Info);
function dismiss() { visible.value = false; emit("dismiss"); }
</script>
<template>
  <div v-if="visible" class="gui-alert" :data-variant="variant" :dir="dir"
    :role="variant === 'destructive' ? 'alert' : 'status'">
    <component :is="Icon" :size="19" aria-hidden="true" class="mt-0.5 flex-none" />
    <div class="min-w-0 flex-1">
      <p v-if="title" class="font-extrabold leading-snug">{{ title }}</p>
      <div class="text-sm leading-relaxed" :class="title && 'mt-0.5 opacity-90'"><slot /></div>
      <div v-if="$slots.action" class="mt-2.5 flex flex-wrap gap-2"><slot name="action" /></div>
    </div>
    <button v-if="dismissible" type="button" class="gui-icon-btn -me-1.5 -mt-1.5 flex-none"
      :aria-label="tr('Dismiss', 'إغلاق التنبيه')" @click="dismiss">
      <X :size="16" aria-hidden="true" />
    </button>
  </div>
</template>
