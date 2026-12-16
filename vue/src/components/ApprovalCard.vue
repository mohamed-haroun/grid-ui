<script lang="ts">
export type ApprovalDecision = "approved" | "rejected" | "changes-requested";
export interface ApprovalRequest {
  id: string;
  requester: string;
  role: string;
  title: { en: string; ar: string } | string;
  reason?: string;
  amount?: number;
  changes?: Array<{ field: string; from: string; to: string }>;
  attachments?: Array<{ name: string; size: string }>;
  requestedAt: string;
  /** Hours until the SLA deadline. Negative = breached. */
  slaHoursLeft: number;
  priority?: "normal" | "high" | "urgent";
}
export const DEMO_APPROVAL: ApprovalRequest = {
  id: "APR-221",
  requester: "سارة محمود",
  role: "مسؤولة مبيعات",
  title: { en: "10% discount on order ORD-1042", ar: "خصم ١٠٪ على طلب ORD-1042" },
  reason: "العميل أحمد الشاذلي عمل ٥ طلبات الشهر دا وإجمالي مشترياته عدّى ٢٠ ألف. الخصم هيخليه يكمل الطلب بدل ما يلغيه.",
  amount: 485,
  changes: [
    { field: "إجمالي الطلب", from: "٤٬٨٥٠ ج.م", to: "٤٬٣٦٥ ج.م" },
    { field: "هامش الربح", from: "٣٢٪", to: "٢٤٪" },
  ],
  attachments: [
    { name: "سجل-مشتريات-العميل.pdf", size: "٢٤٠ ك.ب" },
    { name: "عرض-المنافس.png", size: "٨١٠ ك.ب" },
  ],
  requestedAt: new Date(Date.now() - 3.2 * 3600_000).toISOString(),
  slaHoursLeft: 4.8,
  priority: "high",
};
</script>
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { ArrowLeft, Check, Clock3, FileText, Paperclip, RotateCcw, ShieldCheck, X } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiCard from "./primitives/GuiCard.vue";
import GuiAvatar from "./primitives/GuiAvatar.vue";
import GuiButton from "./primitives/GuiButton.vue";
import StatusBadge from "./StatusBadge.vue";
import ToastStack from "./primitives/ToastStack.vue";
import { fmtMoney, fmtNum, relTime, useLang, useToasts, type GuiCommonProps } from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    request?: ApprovalRequest;
    compact?: boolean;
    onDecide?: (decision: ApprovalDecision, comment?: string) => void | Promise<void>;
  }>(),
  { request: () => DEMO_APPROVAL },
);
const decision = defineModel<ApprovalDecision | null>("decision", { default: null });
const emit = defineEmits<{ decide: [decision: ApprovalDecision, comment?: string] }>();
const { lang, tr } = useLang(props);
const mode = ref<ApprovalDecision | null>(null);
const comment = ref("");
const busy = ref(false);
const slaLeft = ref(props.request.slaHoursLeft);
const { toasts, push, dismiss } = useToasts();

let timer: ReturnType<typeof setInterval> | undefined;
watch(decision, (d) => {
  clearInterval(timer);
  if (!d) timer = setInterval(() => (slaLeft.value -= 1 / 360), 10_000);
}, { immediate: true });
onBeforeUnmount(() => clearInterval(timer));

const title = computed(() =>
  typeof props.request.title === "string" ? props.request.title : tr(props.request.title.en, props.request.title.ar));
const slaLabel = computed(() => slaLeft.value < 0
  ? tr(`SLA breached by ${Math.abs(slaLeft.value).toFixed(1)}h`,
       `عدّى وقت الرد بـ${fmtNum(Math.round(Math.abs(slaLeft.value) * 10) / 10, lang.value)} ساعة`)
  : tr(`${slaLeft.value.toFixed(1)}h left to respond`,
       `باقي ${fmtNum(Math.round(slaLeft.value * 10) / 10, lang.value)} ساعة للرد`));
const slaColor = computed(() =>
  slaLeft.value < 0 ? "var(--gui-danger)" : slaLeft.value < 6 ? "var(--gui-warning)" : "var(--gui-muted)");
const canSubmit = computed(() => mode.value !== "rejected" || comment.value.trim().length > 0);

async function decide(d: ApprovalDecision) {
  busy.value = true;
  try {
    await props.onDecide?.(d, comment.value.trim() || undefined);
    decision.value = d;
    emit("decide", d, comment.value.trim() || undefined);
    mode.value = null;
    push({
      title: d === "approved" ? tr("Request approved", "اتّوافق على الطلب")
        : d === "rejected" ? tr("Request rejected", "اترفض الطلب")
        : tr("Changes requested", "اتطلبت تعديلات"),
      hint: tr(`${props.request.requester} was notified.`, `وصل إشعار لـ${props.request.requester}.`),
      tone: d === "rejected" ? "danger" : "success",
      action: { label: tr("Undo", "تراجع"), onClick: () => (decision.value = null) },
    });
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <GuiCard :class="compact ? 'p-4' : 'p-5'">
      <div class="flex flex-wrap items-start gap-3">
        <GuiAvatar :name="request.requester" :size="44" />
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="font-extrabold">{{ title }}</h3>
            <span v-if="request.priority && request.priority !== 'normal'" class="gui-tag"
              :style="request.priority === 'urgent'
                ? { background: 'var(--gui-danger-soft)', color: 'var(--gui-danger)', borderColor: 'transparent' }
                : { background: 'var(--gui-warning-soft)', color: 'var(--gui-warning)', borderColor: 'transparent' }">
              {{ request.priority === "urgent" ? tr("Urgent", "عاجل") : tr("High priority", "أولوية عالية") }}
            </span>
          </div>
          <p class="text-[13px] gui-muted">
            {{ request.requester }} · {{ request.role }} · <span dir="ltr" class="gui-num">{{ request.id }}</span>
            · {{ relTime(request.requestedAt, lang) }}
          </p>
        </div>
        <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold"
          :style="{ background: `color-mix(in srgb, ${slaColor} 12%, transparent)`, color: slaColor }" aria-live="polite">
          <Clock3 :size="13" aria-hidden="true" />{{ slaLabel }}
        </span>
      </div>

      <p v-if="request.reason && !compact" class="mt-3 text-sm leading-relaxed gui-muted">{{ request.reason }}</p>

      <div v-if="request.changes?.length" class="gui-inset mt-4 grid gap-2 p-3.5">
        <span class="text-[11px] font-bold gui-faint">{{ tr("Impact", "التأثير") }}</span>
        <div v-for="c in request.changes" :key="c.field" class="flex flex-wrap items-center gap-2 text-sm">
          <span class="min-w-28 flex-1 font-bold sm:flex-none">{{ c.field }}</span>
          <span class="gui-num gui-muted" style="text-decoration: line-through">{{ c.from }}</span>
          <ArrowLeft :size="14" aria-hidden="true" class="gui-faint ltr:rotate-180" />
          <strong class="gui-num" style="color: var(--gui-brand-strong)">{{ c.to }}</strong>
        </div>
        <p v-if="request.amount" class="gui-num text-sm font-extrabold">
          {{ fmtMoney(request.amount, lang) }}
        </p>
      </div>

      <div v-if="request.attachments?.length && !compact" class="mt-3 flex flex-wrap gap-2">
        <button v-for="a in request.attachments" :key="a.name" type="button" class="gui-chip"
          @click="push({ title: tr(`Opening ${a.name}…`, `بيفتح ${a.name}…`), tone: 'info' })">
          <Paperclip :size="13" aria-hidden="true" /><span dir="ltr" class="max-w-44 truncate">{{ a.name }}</span>
          <span class="gui-count">{{ a.size }}</span>
        </button>
      </div>

      <div v-if="decision" class="mt-4 flex flex-wrap items-center gap-3 border-t pt-4" style="border-color: var(--gui-line)" aria-live="polite">
        <StatusBadge :lang="lang"
          :status="decision === 'approved' ? 'approved' : decision === 'rejected' ? 'rejected' : 'in-review'"
          :label="decision === 'changes-requested' ? tr('Changes requested', 'مطلوب تعديلات') : undefined" />
        <p class="flex-1 text-sm gui-muted">
          {{ comment || tr("Decision recorded in the audit log.", "القرار اتسجل في سجل المراجعة.") }}
        </p>
        <GuiButton size="sm" variant="ghost" @click="decision = null; comment = ''">
          <RotateCcw :size="14" aria-hidden="true" />{{ tr("Reopen", "افتح تاني") }}
        </GuiButton>
      </div>

      <div v-else-if="mode" class="gui-pop mt-4 grid gap-3 border-t pt-4" style="border-color: var(--gui-line)">
        <textarea v-model="comment" class="gui-input" rows="3"
          :placeholder="mode === 'rejected' ? tr('Why are you rejecting? (required)', 'ليه بترفض؟ (مطلوب)')
            : mode === 'changes-requested' ? tr('What should change?', 'إيه اللي محتاج يتغير؟')
            : tr('Optional note for the requester…', 'ملحوظة اختيارية لصاحب الطلب…')"
          :aria-label="tr('Decision comment', 'تعليق القرار')" />
        <div class="flex flex-wrap justify-end gap-2">
          <GuiButton variant="ghost" @click="mode = null">{{ tr("Back", "رجوع") }}</GuiButton>
          <GuiButton :variant="mode === 'rejected' ? 'danger' : 'primary'"
            :disabled="!canSubmit" :loading="busy" @click="decide(mode)">
            <Check v-if="mode === 'approved'" :size="16" aria-hidden="true" />
            <X v-else-if="mode === 'rejected'" :size="16" aria-hidden="true" />
            <FileText v-else :size="16" aria-hidden="true" />
            {{ mode === "approved" ? tr("Confirm approval", "تأكيد الموافقة")
              : mode === "rejected" ? tr("Confirm rejection", "تأكيد الرفض")
              : tr("Send back", "ابعت للمراجعة") }}
          </GuiButton>
        </div>
      </div>

      <div v-else class="mt-4 flex flex-wrap gap-2 border-t pt-4" style="border-color: var(--gui-line)">
        <GuiButton @click="mode = 'approved'">
          <ShieldCheck :size="17" aria-hidden="true" />{{ tr("Approve", "موافقة") }}
        </GuiButton>
        <GuiButton variant="soft" @click="mode = 'changes-requested'">{{ tr("Request changes", "طلب تعديلات") }}</GuiButton>
        <GuiButton variant="danger-soft" class="ms-auto" @click="mode = 'rejected'">
          <X :size="16" aria-hidden="true" />{{ tr("Reject", "رفض") }}
        </GuiButton>
      </div>
    </GuiCard>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
