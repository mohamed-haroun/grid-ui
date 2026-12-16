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
const failed = ref(false);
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
  failed.value = false;
  try {
    await props.onConfirm?.(reason.value.trim() || undefined);
    emit("confirm", reason.value.trim() || undefined);
    done.value = true;
    push({ title: tr("Done — action completed", "تم — الإجراء اتنفذ"), tone: props.tone === "danger" ? "danger" : "success" });
    setTimeout(() => { open.value = false; done.value = false; typed.value = ""; reason.value = ""; }, 700);
  } catch {
    failed.value = true;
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

    <GuiCard v-if="variant === 'inline'" class="mt-3 p-5 sm:p-6" :style="{ borderColor: `color-mix(in srgb, ${color} 35%, transparent)` }">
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
          <h4 class="text-base font-extrabold leading-snug">{{ title }}</h4>
          <p class="mt-1 text-sm leading-relaxed gui-muted">{{ description }}</p>
        </div>
        <ul class="grid gap-2 rounded-[.85rem] px-4 py-3.5 text-sm leading-relaxed"
          :style="{ background: `color-mix(in srgb, ${color} 9%, transparent)`,
            borderInlineStart: `3px solid color-mix(in srgb, ${color} 55%, transparent)`, listStyle: 'none', margin: 0 }">
          <li v-for="c in consequences" :key="c" class="flex items-start gap-2">
            <AlertTriangle :size="14" aria-hidden="true" class="mt-0.5 flex-none" :style="{ color }" />{{ c }}
          </li>
        </ul>
        <GuiField v-if="typeToConfirm" :label="`${tr('Type', 'اكتب')} ${typeToConfirm} ${tr('to confirm', 'للتأكيد')}`">
          <input v-model="typed" class="gui-input" dir="ltr" :placeholder="typeToConfirm"
            :aria-label="tr('Type to confirm', 'اكتب للتأكيد')" />
        </GuiField>
        <GuiField v-if="requireReason" :label="tr('Reason (kept in the audit log)', 'السبب (هيتسجل في سجل المراجعة)')">
          <textarea v-model="reason" class="gui-input" rows="2"
            :aria-invalid="reason.length > 0 && reason.trim().length < 3"
            :placeholder="tr('e.g. Duplicate of ORD-1041', 'مثال: تكرار لطلب ORD-1041')" />
        </GuiField>
        <p v-if="failed" role="alert" class="rounded-[.8rem] px-3.5 py-2.5 text-sm font-bold"
          style="background: var(--gui-danger-soft); color: var(--gui-danger)">
          {{ tr("It didn't go through — nothing was changed. Try again.", "الإجراء ما اتنفذش — مفيش حاجة اتغيرت. حاول تاني.") }}
        </p>
        <div class="flex flex-wrap justify-end gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">
          <GuiButton variant="ghost" class="min-w-28" :disabled="busy" @click="cancel">{{ cancelLabel }}</GuiButton>
          <GuiButton :variant="tone === 'danger' ? 'danger' : tone === 'warning' ? 'accent' : 'primary'" class="min-w-28" :disabled="!canConfirm" :loading="busy" @click="confirm">
            {{ done ? tr("Done ✓", "تم ✓") : confirmLabel }}
          </GuiButton>
        </div>
      </div>
    </GuiCard>

    <GuiModal v-else :open="open" :lang="lang" :title="title" :description="description" @close="cancel">
      <div class="grid gap-3">
        <span class="grid size-11 place-items-center rounded-xl" :style="{ background: `color-mix(in srgb, ${color} 12%, transparent)`, color }">
          <AlertTriangle :size="22" aria-hidden="true" />
        </span>
        <ul class="grid gap-2 rounded-[.85rem] px-4 py-3.5 text-sm leading-relaxed"
          :style="{ background: `color-mix(in srgb, ${color} 9%, transparent)`,
            borderInlineStart: `3px solid color-mix(in srgb, ${color} 55%, transparent)`, listStyle: 'none', margin: 0 }">
          <li v-for="c in consequences" :key="c" class="flex items-start gap-2">
            <AlertTriangle :size="14" aria-hidden="true" class="mt-0.5 flex-none" :style="{ color }" />{{ c }}
          </li>
        </ul>
        <GuiField v-if="typeToConfirm" :label="`${tr('Type', 'اكتب')} ${typeToConfirm} ${tr('to confirm', 'للتأكيد')}`">
          <input v-model="typed" class="gui-input" dir="ltr" :placeholder="typeToConfirm"
            :aria-label="tr('Type to confirm', 'اكتب للتأكيد')" />
        </GuiField>
        <GuiField v-if="requireReason" :label="tr('Reason (kept in the audit log)', 'السبب (هيتسجل في سجل المراجعة)')">
          <textarea v-model="reason" class="gui-input" rows="2"
            :aria-invalid="reason.length > 0 && reason.trim().length < 3"
            :placeholder="tr('e.g. Duplicate of ORD-1041', 'مثال: تكرار لطلب ORD-1041')" />
        </GuiField>
      </div>
      <p v-if="failed" role="alert" class="mt-3 rounded-[.8rem] px-3.5 py-2.5 text-sm font-bold"
        style="background: var(--gui-danger-soft); color: var(--gui-danger)">
        {{ tr("It didn't go through — nothing was changed. Try again.", "الإجراء ما اتنفذش — مفيش حاجة اتغيرت. حاول تاني.") }}
      </p>
      <template #footer>
        <GuiButton variant="ghost" class="min-w-28 flex-1 sm:flex-none" :disabled="busy" @click="cancel">{{ cancelLabel }}</GuiButton>
        <GuiButton :variant="tone === 'danger' ? 'danger' : tone === 'warning' ? 'accent' : 'primary'" class="min-w-28 flex-1 sm:flex-none" :disabled="!canConfirm" :loading="busy" @click="confirm">
          {{ done ? tr("Done ✓", "تم ✓") : confirmLabel }}
        </GuiButton>
      </template>
    </GuiModal>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
