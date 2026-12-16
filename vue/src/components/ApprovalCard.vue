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
  title: { en: "10% discount on order ORD-1042", ar: "خصم 10٪ على طلب ORD-1042" },
  reason: "العميل أحمد الشاذلي عمل 5 طلبات الشهر دا وإجمالي مشترياته عدّى 20 ألف. الخصم هيخليه يكمل الطلب بدل ما يلغيه.",
  amount: 485,
  changes: [
    { field: "إجمالي الطلب", from: "4,850 ج.م", to: "4,365 ج.م" },
    { field: "هامش الربح", from: "32٪", to: "24٪" },
  ],
  attachments: [
    { name: "سجل-مشتريات-العميل.pdf", size: "240 ك.ب" },
    { name: "عرض-المنافس.png", size: "810 ك.ب" },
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
import GuiProgressBar from "./primitives/GuiProgressBar.vue";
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
const failed = ref(false);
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
  slaLeft.value < 0 ? "var(--gui-danger)" : slaLeft.value < 2 ? "var(--gui-warning)" : "var(--gui-success)");
const slaPct = computed(() => Math.max(0, Math.min(100, (slaLeft.value / 8) * 100)));
const canSubmit = computed(() => mode.value === "approved" || comment.value.trim().length >= 3);

async function decide(d: ApprovalDecision) {
  if (busy.value) return;
  busy.value = true;
  failed.value = false;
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
  } catch {
    failed.value = true;
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <GuiCard :class="compact ? 'p-4' : 'p-5'">
      <div class="flex flex-wrap items-start gap-3.5">
        <GuiAvatar :name="request.requester" :size="46" />
        <div class="min-w-0 flex-1 leading-tight">
          <p class="flex flex-wrap items-center gap-2">
            <strong>{{ request.requester }}</strong>
            <span class="text-[13px] gui-muted">{{ request.role }}</span>
            <span v-if="request.priority && request.priority !== 'normal'"
              class="rounded-full px-2.5 py-1 text-xs font-extrabold"
              :style="request.priority === 'urgent'
                ? { background: 'var(--gui-danger-soft)', color: 'var(--gui-danger)' }
                : { background: 'var(--gui-accent-soft)', color: 'var(--gui-warning)' }">
              {{ request.priority === "urgent" ? tr("Urgent", "عاجل") : tr("High priority", "أولوية عالية") }}
            </span>
          </p>
          <h3 class="mt-1 break-words font-extrabold leading-snug">{{ title }}</h3>
          <p class="mt-0.5 text-[13px] gui-faint">
            <code dir="ltr" class="gui-num">{{ request.id }}</code> ·
            <time :datetime="request.requestedAt">{{ relTime(request.requestedAt, lang) }}</time>
          </p>
        </div>
        <span v-if="typeof request.amount === 'number'" class="ms-auto grid flex-none text-end leading-tight">
          <span class="text-xs font-bold gui-faint">{{ tr("Impact", "التأثير") }}</span>
          <strong class="gui-num text-lg" style="color: var(--gui-warning)">{{ fmtMoney(-request.amount, lang) }}</strong>
        </span>
      </div>

      <p v-if="request.reason && !compact" dir="auto"
        class="mt-4 break-words rounded-[.85rem] px-4 py-3 text-sm leading-[1.8]"
        style="background: var(--gui-surface-2); border: 1px solid var(--gui-line); border-inline-start: 3px solid var(--gui-accent)">{{ request.reason }}</p>

      <div v-if="request.changes?.length" class="mt-4 grid gap-1.5">
        <p v-for="c in request.changes" :key="c.field" class="flex flex-wrap items-center gap-2 text-sm">
          <span class="w-full font-bold leading-snug gui-muted sm:w-28 sm:flex-none">{{ c.field }}</span>
          <span class="sr-only">{{ tr("from", "من") }}</span>
          <span class="gui-num rounded-md px-2.5 py-1 line-through opacity-80"
            style="background: var(--gui-danger-soft); color: var(--gui-danger)">{{ c.from }}</span>
          <ArrowLeft :size="15" aria-hidden="true" class="gui-faint ltr:rotate-180" />
          <span class="sr-only">{{ tr("to", "إلى") }}</span>
          <span class="gui-num rounded-md px-2.5 py-1 font-extrabold"
            style="background: var(--gui-success-soft); color: var(--gui-success)">{{ c.to }}</span>
        </p>
      </div>

      <div v-if="request.attachments?.length && !compact" class="mt-3 flex flex-wrap gap-2">
        <button v-for="a in request.attachments" :key="a.name" type="button" :disabled="busy"
          class="inline-flex min-h-11 max-w-full items-center gap-2 rounded-[.7rem] px-3 py-2 text-sm font-bold transition-all hover:-translate-y-px disabled:opacity-50"
          style="border: 1.5px solid var(--gui-line); background: var(--gui-surface)"
          @click="push({ title: tr(`Opening ${a.name}…`, `بيفتح ${a.name}…`), tone: 'info' })">
          <Paperclip :size="14" aria-hidden="true" style="color: var(--gui-brand)" />
          <span dir="auto" class="min-w-0 truncate">{{ a.name }}</span>
          <span class="gui-num flex-none text-[13px] gui-faint">{{ a.size }}</span>
        </button>
      </div>

      <div v-if="!decision" class="mt-4 grid gap-1.5">
        <p class="flex items-center gap-1.5 text-[13px] font-bold" :style="{ color: slaColor }">
          <Clock3 :size="14" aria-hidden="true" />{{ slaLabel }}
        </p>
        <GuiProgressBar :value="slaPct" :tone="slaColor" :label="slaLabel" />
      </div>

      <div v-if="decision" class="gui-pop mt-4 flex flex-wrap items-center gap-3 rounded-[.9rem] px-4 py-3"
        :style="{ background: decision === 'approved' ? 'var(--gui-success-soft)' : decision === 'rejected' ? 'var(--gui-danger-soft)' : 'var(--gui-accent-soft)' }"
        aria-live="polite">
        <StatusBadge :lang="lang"
          :status="decision === 'approved' ? 'approved' : decision === 'rejected' ? 'rejected' : 'in-review'"
          :label="decision === 'changes-requested' ? tr('Changes requested', 'مطلوب تعديلات') : undefined" />
        <p dir="auto" class="min-w-0 flex-1 break-words text-sm font-semibold">
          {{ comment || tr("Decision recorded in the audit log.", "القرار اتسجل في سجل المراجعة.") }}
        </p>
        <GuiButton size="sm" variant="ghost" class="ms-auto" @click="decision = null; comment = ''">
          <RotateCcw :size="14" aria-hidden="true" />{{ tr("Reopen", "افتح تاني") }}
        </GuiButton>
      </div>

      <div v-else-if="mode" class="gui-pop mt-4 grid gap-3">
        <p v-if="failed" role="alert" class="rounded-[.8rem] px-3.5 py-2.5 text-sm font-bold"
          style="background: var(--gui-danger-soft); color: var(--gui-danger)">
          {{ tr("The decision didn't save — try again.", "القرار ما اتحفظش — حاول تاني.") }}
        </p>
        <textarea v-model="comment" class="gui-input" rows="2" autofocus
          :aria-required="mode !== 'approved' || undefined"
          @keydown.escape="mode = null"
          :placeholder="mode === 'rejected' ? tr('Why are you rejecting? (required)', 'ليه بترفض؟ (مطلوب)')
            : mode === 'changes-requested' ? tr('What should change?', 'إيه اللي محتاج يتغير؟')
            : tr('Optional note for the requester…', 'ملحوظة اختيارية لصاحب الطلب…')"
          :aria-label="tr('Decision comment', 'تعليق القرار')" />
        <p v-if="mode !== 'approved' && comment.trim().length < 3" class="text-[13px] font-semibold gui-muted">
          {{ tr("Write at least 3 characters so the requester knows what to fix.",
                "اكتب 3 حروف على الأقل عشان صاحب الطلب يعرف يصلّح إيه.") }}
        </p>
        <div class="flex flex-wrap justify-end gap-2">
          <GuiButton variant="ghost" :disabled="busy" @click="mode = null">{{ tr("Back", "رجوع") }}</GuiButton>
          <GuiButton :variant="mode === 'approved' ? 'primary' : mode === 'rejected' ? 'danger' : 'accent'"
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

      <div v-else class="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <GuiButton class="col-span-2 sm:min-w-36 sm:flex-1" @click="mode = 'approved'">
          <ShieldCheck :size="17" aria-hidden="true" />{{ tr("Approve", "موافقة") }}
        </GuiButton>
        <GuiButton variant="ghost" class="sm:min-w-36 sm:flex-1" @click="mode = 'changes-requested'">{{ tr("Request changes", "طلب تعديلات") }}</GuiButton>
        <GuiButton variant="danger-soft" class="sm:min-w-36 sm:flex-1" @click="mode = 'rejected'">
          <X :size="16" aria-hidden="true" />{{ tr("Reject", "رفض") }}
        </GuiButton>
      </div>
    </GuiCard>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
