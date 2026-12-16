<script setup lang="ts">
import { computed, ref } from "vue";
import { AlertTriangle, Trash2 } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiCard from "./primitives/GuiCard.vue";
import GuiField from "./primitives/GuiField.vue";
import GuiModal from "./primitives/GuiModal.vue";
import ToastStack from "./primitives/ToastStack.vue";
import { useLang, useToasts, type GuiCommonProps } from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    variant?: "dialog" | "inline";
    title?: string; description?: string; confirmLabel?: string; cancelLabel?: string;
    tone?: "danger" | "warning" | "neutral";
    typeToConfirm?: string; requireReason?: boolean; consequences?: string[];
    /** Return a promise to show the loading state until it settles. */
    onConfirm?: (reason?: string) => void | Promise<void>;
  }>(),
  { variant: "dialog", tone: "danger" },
);
const open = defineModel<boolean>("open", { default: false });
const emit = defineEmits<{ confirm: [reason?: string]; cancel: [] }>();
const { lang, tr } = useLang(props);
const typed = ref("");
const reason = ref("");
const busy = ref(false);
const done = ref(false);
const { toasts, push, dismiss } = useToasts();

const title = computed(() => props.title ?? tr("Delete this order?", "تحذف الطلب دا؟"));
const description = computed(() => props.description ?? tr(
  "Order ORD-1042 and everything attached to it will be removed.",
  "طلب ORD-1042 وكل اللي مرتبط بيه هيتشال."));
const confirmLabel = computed(() => props.confirmLabel ?? tr("Yes, delete it", "أيوه، احذفه"));
const cancelLabel = computed(() => props.cancelLabel ?? tr("Keep it", "خلّيه"));
const consequences = computed(() => props.consequences ?? [
  tr("The invoice and payment history go with it", "الفاتورة وسجل المدفوعات هيتشالوا معاه"),
  tr("Stock quantities will not be restored automatically", "كميات المخزون مش هترجع تلقائيًا"),
  tr("This cannot be undone", "الإجراء دا مفيهوش تراجع"),
]);
const color = computed(() =>
  props.tone === "danger" ? "var(--gui-danger)" : props.tone === "warning" ? "var(--gui-warning)" : "var(--gui-brand)");
const canConfirm = computed(() =>
  (!props.typeToConfirm || typed.value === props.typeToConfirm) &&
  (!props.requireReason || reason.value.trim().length > 0) && !busy.value);

async function confirm() {
  if (!canConfirm.value) return;
  busy.value = true;
  try {
    await props.onConfirm?.(reason.value.trim() || undefined);
    emit("confirm", reason.value.trim() || undefined);
    done.value = true;
    push({ title: tr("Done — action completed", "تم — الإجراء اتنفذ"), tone: props.tone === "danger" ? "danger" : "success" });
    setTimeout(() => { open.value = false; done.value = false; typed.value = ""; reason.value = ""; }, 700);
  } finally {
    busy.value = false;
  }
}
function cancel() {
  open.value = false;
  emit("cancel");
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <span @click="open = true">
      <slot name="trigger">
        <GuiButton variant="danger-soft"><Trash2 :size="16" aria-hidden="true" />{{ tr("Delete order", "حذف الطلب") }}</GuiButton>
      </slot>
    </span>

    <GuiCard v-if="variant === 'inline'" class="mt-3 p-4" :style="{ borderColor: `color-mix(in srgb, ${color} 35%, transparent)` }">
      <div class="flex flex-wrap items-center gap-3">
        <span class="grid size-10 place-items-center rounded-full" :style="{ background: `color-mix(in srgb, ${color} 12%, transparent)`, color }">
          <AlertTriangle :size="19" aria-hidden="true" />
        </span>
        <div class="flex-1">
          <h3 class="font-extrabold">{{ tr("Danger zone", "منطقة الخطر") }}</h3>
          <p class="text-[13px] gui-muted">{{ tr("Irreversible actions for this record.", "إجراءات لا يمكن التراجع عنها للسجل دا.") }}</p>
        </div>
      </div>
      <div v-if="open" class="gui-pop mt-4 grid gap-3 border-t pt-4" style="border-color: var(--gui-line)">
        <div>
          <h4 class="font-extrabold">{{ title }}</h4>
          <p class="text-sm gui-muted">{{ description }}</p>
        </div>
        <ul class="grid gap-1 text-sm" style="list-style: none; margin: 0; padding: 0">
          <li v-for="c in consequences" :key="c" class="flex gap-2">
            <span aria-hidden="true" :style="{ color }">•</span>{{ c }}
          </li>
        </ul>
        <GuiField v-if="typeToConfirm" :label="`${tr('Type', 'اكتب')} ${typeToConfirm} ${tr('to confirm', 'للتأكيد')}`">
          <input v-model="typed" class="gui-input" dir="ltr" :placeholder="typeToConfirm"
            :aria-label="tr('Type to confirm', 'اكتب للتأكيد')" />
        </GuiField>
        <GuiField v-if="requireReason" :label="tr('Reason (kept in the audit log)', 'السبب (هيتسجل في سجل المراجعة)')">
          <input v-model="reason" class="gui-input"
            :placeholder="tr('e.g. Duplicate of ORD-1041', 'مثال: تكرار لطلب ORD-1041')" />
        </GuiField>
        <div class="flex flex-wrap justify-end gap-2">
          <GuiButton variant="ghost" @click="cancel">{{ cancelLabel }}</GuiButton>
          <GuiButton :variant="tone === 'danger' ? 'danger' : 'primary'" :disabled="!canConfirm" :loading="busy" @click="confirm">
            {{ done ? tr("Done ✓", "تم ✓") : confirmLabel }}
          </GuiButton>
        </div>
      </div>
    </GuiCard>

    <GuiModal v-else :open="open" :lang="lang" :title="title" :description="description" @close="cancel">
      <div class="grid gap-3">
        <span class="grid size-12 place-items-center rounded-full" :style="{ background: `color-mix(in srgb, ${color} 12%, transparent)`, color }">
          <AlertTriangle :size="22" aria-hidden="true" />
        </span>
        <ul class="grid gap-1 text-sm" style="list-style: none; margin: 0; padding: 0">
          <li v-for="c in consequences" :key="c" class="flex gap-2">
            <span aria-hidden="true" :style="{ color }">•</span>{{ c }}
          </li>
        </ul>
        <GuiField v-if="typeToConfirm" :label="`${tr('Type', 'اكتب')} ${typeToConfirm} ${tr('to confirm', 'للتأكيد')}`">
          <input v-model="typed" class="gui-input" dir="ltr" :placeholder="typeToConfirm"
            :aria-label="tr('Type to confirm', 'اكتب للتأكيد')" />
        </GuiField>
        <GuiField v-if="requireReason" :label="tr('Reason (kept in the audit log)', 'السبب (هيتسجل في سجل المراجعة)')">
          <input v-model="reason" class="gui-input"
            :placeholder="tr('e.g. Duplicate of ORD-1041', 'مثال: تكرار لطلب ORD-1041')" />
        </GuiField>
      </div>
      <template #footer>
        <GuiButton variant="ghost" @click="cancel">{{ cancelLabel }}</GuiButton>
        <GuiButton :variant="tone === 'danger' ? 'danger' : 'primary'" :disabled="!canConfirm" :loading="busy" @click="confirm">
          {{ done ? tr("Done ✓", "تم ✓") : confirmLabel }}
        </GuiButton>
      </template>
    </GuiModal>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
