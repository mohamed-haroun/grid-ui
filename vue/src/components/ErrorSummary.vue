<script lang="ts">
export interface FieldError {
  /** id of the input element — clicking scrolls to and focuses it. */
  fieldId: string;
  label: string;
  message: string;
  section?: string;
}
export const DEMO_ERRORS: FieldError[] = [
  { fieldId: "gui-demo-name", label: "اسم العميل", message: "الاسم مطلوب", section: "بيانات العميل" },
  { fieldId: "gui-demo-phone", label: "رقم الموبايل", message: "الرقم ناقص رقمين — الموبايل المصري 11 رقم", section: "بيانات العميل" },
  { fieldId: "gui-demo-amount", label: "المبلغ", message: "المبلغ أكبر من حد الائتمان المتاح (5,000 ج.م)", section: "الدفع" },
  { fieldId: "gui-demo-date", label: "تاريخ التوصيل", message: "التاريخ في الماضي — اختر بكرة أو بعده", section: "التوصيل" },
];
</script>
<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { AlertOctagon, ArrowUpRight, CheckCircle2, ChevronDown, X } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import { useLang, type GuiCommonProps } from "../lib/utils";

/* Numeral policy (matches React): Arabic text, Western digits 0-9. */
const fmtNum = (v: number, l: string = "ar") =>
  new Intl.NumberFormat(l === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(v);

const props = withDefaults(
  defineProps<GuiCommonProps & {
    errors?: FieldError[]; title?: string; variant?: "error" | "success";
    dismissible?: boolean; autoFocus?: boolean;
  }>(),
  { errors: () => DEMO_ERRORS, variant: "error", dismissible: true },
);
const emit = defineEmits<{ dismiss: []; jump: [error: FieldError] }>();
const { lang, tr } = useLang(props);
const dismissed = ref(false);
const collapsed = ref(false);
const shakeKey = ref(0);
const rootEl = ref<HTMLElement | null>(null);

watch(() => props.errors, (e) => { if (e.length) { dismissed.value = false; shakeKey.value++; } });
watch([() => props.autoFocus, () => props.errors.length], async () => {
  if (props.autoFocus && props.errors.length) { await nextTick(); rootEl.value?.focus(); }
}, { immediate: true });

const isError = computed(() => props.variant === "error");
const color = computed(() => (isError.value ? "var(--gui-danger)" : "var(--gui-success)"));
const bg = computed(() => (isError.value ? "var(--gui-danger-soft)" : "var(--gui-success-soft)"));
const heading = computed(() => props.title ?? (isError.value
  ? tr(`${props.errors.length} thing${props.errors.length === 1 ? "" : "s"} to fix before saving`,
       `${fmtNum(props.errors.length, lang.value)} ${props.errors.length === 1 ? "حاجة محتاجة تتصلح" : "حاجات محتاجة تتصلح"} قبل الحفظ`)
  : tr("All good — ready to save", "كله تمام — جاهز للحفظ")));
const sections = computed(() => [...new Set(props.errors.map((e) => e.section ?? ""))]);

function jump(e: FieldError) {
  emit("jump", e);
  const found = document.getElementById(e.fieldId);
  const el = found && !/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(found.tagName)
    ? found.querySelector<HTMLElement>("input,select,textarea,button,[tabindex]") ?? found
    : found;
  if (el) {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    setTimeout(() => el.focus({ preventScroll: true }), reduced ? 0 : 350);
    if (!reduced && el.animate)
      el.animate(
        [{ boxShadow: "0 0 0 0 transparent" },
         { boxShadow: `0 0 0 4px color-mix(in srgb, ${color.value} 45%, transparent)` },
         { boxShadow: "0 0 0 0 transparent" }],
        { duration: 1100, iterations: 2 });
  }
}
</script>
<template>
  <GuiRoot v-if="!dismissed && errors.length" :lang="lang" :dir="dir">
    <div :key="shakeKey" ref="rootEl" tabindex="-1"
      :role="isError ? 'alert' : 'status'" :aria-live="isError ? 'assertive' : 'polite'"
      :class="['rounded-[var(--gui-radius)] p-4 outline-none sm:p-5', isError && 'gui-shake']"
      :style="{ background: bg, border: `1.5px solid color-mix(in srgb, ${color} 35%, transparent)` }">
      <div class="flex items-center gap-2.5">
        <span class="gui-pop grid size-9 flex-none place-items-center rounded-full text-white" :style="{ background: color }">
          <AlertOctagon v-if="isError" :size="18" aria-hidden="true" />
          <CheckCircle2 v-else :size="18" aria-hidden="true" />
        </span>
        <h3 class="min-w-0 flex-1 text-[15px] font-extrabold leading-snug" :style="{ color }">{{ heading }}</h3>
        <button type="button" :aria-expanded="!collapsed"
          :aria-label="collapsed ? tr('Show details', 'اعرض التفاصيل') : tr('Hide details', 'اخفي التفاصيل')"
          class="-my-1 grid size-10 flex-none place-items-center rounded-full transition-transform hover:bg-[color-mix(in_srgb,var(--gui-surface)_60%,transparent)]"
          :style="{ color }" @click="collapsed = !collapsed">
          <ChevronDown :size="17" aria-hidden="true"
            :style="{ transition: 'transform .2s', transform: collapsed ? undefined : 'rotate(180deg)' }" />
        </button>
        <button v-if="dismissible" type="button" :aria-label="tr('Dismiss', 'إغلاق')"
          class="-my-1 grid size-10 flex-none place-items-center rounded-full hover:bg-[color-mix(in_srgb,var(--gui-surface)_60%,transparent)]" :style="{ color }"
          @click="dismissed = true; emit('dismiss')">
          <X :size="17" aria-hidden="true" />
        </button>
      </div>
      <div class="grid transition-all duration-300" :aria-hidden="collapsed || undefined" :inert="collapsed || undefined"
        :style="{ gridTemplateRows: collapsed ? '0fr' : '1fr', opacity: collapsed ? 0 : 1 }">
        <div class="overflow-hidden">
          <div class="grid gap-3.5 pt-3.5">
            <div v-for="section in sections" :key="section || 'all'">
              <p v-if="section && sections.length > 1" class="gui-eyebrow mb-1.5" :style="{ color }">{{ section }}</p>
              <ul class="grid gap-1" style="list-style: none; margin: 0; padding: 0">
                <li v-for="e in errors.filter((x) => (x.section ?? '') === section)" :key="e.fieldId + e.message">
                  <button v-if="e.fieldId" type="button"
                    class="group flex min-h-11 w-full items-center gap-2 rounded-[.65rem] bg-[color-mix(in_srgb,var(--gui-surface)_55%,transparent)] px-3 py-2 text-start text-sm leading-relaxed transition-colors hover:bg-[color-mix(in_srgb,var(--gui-surface)_88%,transparent)]"
                    @click="jump(e)">
                    <span class="font-extrabold">{{ e.label }}:</span>
                    <span class="min-w-0 flex-1">{{ e.message }}</span>
                    <span class="grid size-7 flex-none place-items-center rounded-full transition-transform group-hover:-translate-y-px"
                      :style="{ background: `color-mix(in srgb, ${color} 14%, transparent)`, color }">
                      <ArrowUpRight :size="14" aria-hidden="true" class="rtl:-scale-x-100" />
                    </span>
                  </button>
                  <p v-else class="flex min-h-11 items-center gap-2 rounded-[.65rem] bg-[color-mix(in_srgb,var(--gui-surface)_55%,transparent)] px-3 py-2 text-sm leading-relaxed">
                    <span class="font-extrabold">{{ e.label }}:</span>
                    <span class="min-w-0 flex-1">{{ e.message }}</span>
                  </p>
                </li>
              </ul>
            </div>
            <p v-if="isError" class="text-[13px] gui-muted">
              {{ tr("Click any item to jump straight to the field.", "اضغط على أي بند عشان تروح للحقل على طول.") }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </GuiRoot>
</template>
