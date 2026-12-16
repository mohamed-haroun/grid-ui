<script lang="ts">
export interface OrderFormValues {
  customerId: string | null;
  phone: string;
  city: string;
  address: string;
  amount: number | null;
  payment: "cash" | "card" | "transfer" | "wallet";
  deposit: number | null;
  notes: string;
  notifyWhatsApp: boolean;
  giftWrap: boolean;
}
export const EMPTY_ORDER_FORM: OrderFormValues = {
  customerId: null, phone: "", city: "", address: "", amount: null,
  payment: "cash", deposit: null, notes: "", notifyWhatsApp: true, giftWrap: false,
};
</script>
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { CheckCircle2, RotateCcw } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiCard from "./primitives/GuiCard.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiField from "./primitives/GuiField.vue";
import GuiSwitch from "./primitives/GuiSwitch.vue";
import AsyncSelect from "./AsyncSelect.vue";
import PhoneField from "./PhoneField.vue";
import MoneyField from "./MoneyField.vue";
import ErrorSummary, { type FieldError } from "./ErrorSummary.vue";
import ToastStack from "./primitives/ToastStack.vue";
import {
  isValidEgyptianPhone, useLang, useToasts, type GuiCommonProps,
} from "../lib/utils";

/* Numeral policy (matches React): Arabic text, Western digits 0-9. */
const fmtNum = (v: number, l: string = "ar") =>
  new Intl.NumberFormat(l === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(v);

const fmtMoney = (v: number, l: string = "ar", currency = "EGP", digits = 0) =>
  new Intl.NumberFormat(l === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(v);

const props = withDefaults(
  defineProps<GuiCommonProps & {
    variant?: "single" | "two-column" | "steps";
    title?: string;
    initialValues?: Partial<OrderFormValues>;
    onSubmit?: (values: OrderFormValues) => void | Promise<void>;
  }>(),
  { variant: "two-column" },
);
const emit = defineEmits<{ submit: [values: OrderFormValues]; cancel: [] }>();
const { lang, tr } = useLang(props);
const CITIES = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط", "الزقازيق", "بنها"];
const values = ref<OrderFormValues>({ ...EMPTY_ORDER_FORM, ...props.initialValues });
const errors = ref<FieldError[]>([]);
const step = ref(0);
const saving = ref(false);
const submitError = ref<string | null>(null);
const submitCount = ref(0);
const saved = ref(false);
const { toasts, push, dismiss } = useToasts();

const remaining = computed(() =>
  (values.value.amount ?? 0) + (values.value.giftWrap ? 50 : 0) - (values.value.deposit ?? 0));
const stepsMeta = computed(() => [
  { en: "Customer", ar: "بيانات العميل" },
  { en: "Delivery", ar: "التوصيل" },
  { en: "Payment", ar: "الدفع" },
]);

function validate(): FieldError[] {
  const errs: FieldError[] = [];
  const add = (fieldId: string, label: string, message: string, section: string) =>
    errs.push({ fieldId, label, message, section });
  const v = values.value;
  if (!v.customerId)
    add("gui-form-customer", tr("Customer", "العميل"),
      tr("Pick a customer or create one", "اختر عميل أو اعمل واحد جديد"), tr("Customer", "بيانات العميل"));
  if (!isValidEgyptianPhone(v.phone))
    add("gui-form-phone", tr("Mobile", "رقم الموبايل"),
      tr("Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)"), tr("Customer", "بيانات العميل"));
  if (!v.city)
    add("gui-form-city", tr("City", "المدينة"),
      tr("City is required for shipping fees", "المدينة مطلوبة لحساب الشحن"), tr("Delivery", "التوصيل"));
  if (v.address.trim().length < 8)
    add("gui-form-address", tr("Address", "العنوان"),
      tr("Write the full address (street, building, flat)", "اكتب العنوان كامل (شارع، عمارة، شقة)"), tr("Delivery", "التوصيل"));
  if (!v.amount || v.amount <= 0)
    add("gui-form-amount", tr("Order total", "إجمالي الطلب"),
      tr("Total must be more than zero", "الإجمالي لازم يكون أكبر من صفر"), tr("Payment", "الدفع"));
  if (v.deposit != null && v.amount != null && v.deposit > v.amount)
    add("gui-form-deposit", tr("Deposit", "العربون"),
      tr("Deposit can't exceed the total", "العربون مينفعش يزيد عن الإجمالي"), tr("Payment", "الدفع"));
  return errs;
}
async function submit() {
  const errs = validate();
  errors.value = errs;
  submitCount.value++;
  if (errs.length) {
    const first = errs[0].section;
    step.value = first === tr("Customer", "بيانات العميل") ? 0
      : first === tr("Delivery", "التوصيل") ? 1 : 2;
    return;
  }
  saving.value = true;
  submitError.value = null;
  try {
    await props.onSubmit?.(values.value);
    emit("submit", values.value);
    saved.value = true;
    push({
      title: tr("Order ORD-1043 created", "اتعمل طلب ORD-1043"),
      hint: values.value.notifyWhatsApp
        ? tr("Confirmation sent on WhatsApp.", "اتأكيد اتبعت على واتساب.") : undefined,
    });
  } catch {
    submitError.value = tr(
      "Saving failed — your entries are still here. Check the connection and try again.",
      "الحفظ فشل — بياناتك لسه موجودة. اتأكد من الاتصال وحاول تاني.");
  } finally {
    saving.value = false;
  }
}
// Clear each error as its field is fixed (don't wait for the next submit).
watch(values, () => {
  if (!errors.value.length) return;
  const still = new Set(validate().map((e) => e.fieldId));
  errors.value = errors.value.filter((e) => still.has(e.fieldId));
}, { deep: true });
function reset() {
  values.value = { ...EMPTY_ORDER_FORM };
  errors.value = [];
  step.value = 0;
  saved.value = false;
}
const showSection = (i: number) => props.variant !== "steps" || step.value === i;
const errorFor = (fieldId: string) => errors.value.find((e) => e.fieldId === fieldId)?.message;
const STEP_FIELDS = [
  ["gui-form-customer", "gui-form-phone"],
  ["gui-form-city", "gui-form-address"],
  ["gui-form-amount", "gui-form-deposit"],
];
function goStep(i: number) {
  if (i <= step.value) { step.value = i; return; }
  const errs = validate().filter((e) => STEP_FIELDS[step.value].includes(e.fieldId));
  errors.value = errs;
  if (!errs.length) step.value = i;
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <GuiCard v-if="saved" class="grid place-items-center gap-3 p-10 text-center">
      <span class="gui-pop grid size-16 place-items-center rounded-full"
        style="background: var(--gui-success-soft); color: var(--gui-success)">
        <CheckCircle2 :size="30" aria-hidden="true" />
      </span>
      <h3 class="text-lg font-extrabold">{{ tr("Order ORD-1043 is in", "طلب ORD-1043 اتسجل") }}</h3>
      <p class="max-w-sm text-sm gui-muted">
        {{ tr("The warehouse sees it now. WhatsApp confirmation is on its way.",
              "المخزن شايفه دلوقتي، وتأكيد الواتساب في الطريق للعميل.") }}
      </p>
      <div class="flex flex-wrap justify-center gap-2">
        <GuiButton variant="ghost" @click="reset">
          <RotateCcw :size="15" aria-hidden="true" />{{ tr("New order", "طلب جديد") }}
        </GuiButton>
        <GuiButton @click="saved = false">{{ tr("View order", "شوف الطلب") }}</GuiButton>
      </div>
    </GuiCard>

    <GuiCard v-else class="p-5 sm:p-6">
      <div class="mb-6 flex flex-wrap items-start gap-3">
        <div class="flex-1">
          <h3 class="text-lg font-extrabold">{{ title ?? tr("New order", "طلب جديد") }}</h3>
          <p class="text-[13px] gui-muted">{{ tr("Fields marked * are required.", "الحقول اللي عليها * مطلوبة.") }}</p>
        </div>
        <span v-if="variant === 'steps'" class="gui-tag">
          {{ tr(`Step ${step + 1} of 3`, `خطوة ${fmtNum(step + 1, lang)} من ${fmtNum(3, lang)}`) }}
        </span>
      </div>
      <div v-if="variant === 'steps'" class="mb-6">
        <div class="flex items-center gap-2">
          <template v-for="(s, i) in stepsMeta" :key="s.en">
            <button type="button"
              class="flex min-h-11 items-center gap-2 text-sm font-extrabold"
              :style="{ color: step === i ? 'var(--gui-brand-strong)' : 'var(--gui-muted)' }"
              @click="goStep(i)" :aria-current="step === i ? 'step' : undefined">
              <span class="grid size-7 place-items-center rounded-full text-xs"
                :style="step > i
                  ? { background: 'var(--gui-success)', color: '#fff' }
                  : step === i
                    ? { background: 'var(--gui-brand)', color: 'var(--gui-brand-ink)' }
                    : { background: 'var(--gui-surface-2)', color: 'var(--gui-muted)' }">{{ i + 1 }}</span>
              <span class="hidden sm:inline">{{ tr(s.en, s.ar) }}</span>
            </button>
            <span v-if="i < 2" class="h-0.5 flex-1 rounded-full" aria-hidden="true"
              :style="{ background: step > i ? 'var(--gui-success)' : 'var(--gui-line)' }" />
          </template>
        </div>
      </div>

      <p v-if="submitError" role="alert" class="mb-5 rounded-[.85rem] px-4 py-3 text-sm font-bold"
        style="background: var(--gui-danger-soft); color: var(--gui-danger)">{{ submitError }}</p>
      <ErrorSummary v-if="errors.length" :key="submitCount" :lang="lang" :errors="errors" auto-focus class="mb-5" />

      <form class="grid gap-6" novalidate @submit.prevent="submit">
        <section v-if="showSection(0)" class="grid gap-4">
          <h4 v-if="variant !== 'steps'" class="gui-eyebrow">{{ tr("Customer", "بيانات العميل") }}</h4>
          <div :class="['grid gap-4', variant === 'two-column' && 'sm:grid-cols-2']">
            <div class="min-w-0">
              <AsyncSelect id="gui-form-customer" v-model="values.customerId" :lang="lang" allow-create required
                :error="errorFor('gui-form-customer')"
                :label="tr('Customer', 'العميل')"
                :hint="tr('Search by name or phone — or type a new name to create.', 'دوّر بالاسم أو الموبايل — أو اكتب اسم جديد عشان تعمله.')" />
            </div>
            <div class="min-w-0">
              <PhoneField id="gui-form-phone" v-model="values.phone" :lang="lang" required
                :error="errorFor('gui-form-phone')"
                :label="tr('Mobile (WhatsApp)', 'رقم الموبايل (واتساب)')" :actions="false" />
            </div>
          </div>
        </section>

        <section v-if="showSection(1)" :class="['grid gap-4', variant !== 'steps' && 'border-t pt-5']" style="border-color: var(--gui-line)">
          <h4 v-if="variant !== 'steps'" class="gui-eyebrow">{{ tr("Delivery", "التوصيل") }}</h4>
          <div :class="['grid gap-4', variant === 'two-column' && 'sm:grid-cols-2']">
            <GuiField :label="tr('City', 'المدينة')" required html-for="gui-form-city" :error="errorFor('gui-form-city')">
              <select id="gui-form-city" v-model="values.city" class="gui-input" :aria-invalid="!!errorFor('gui-form-city')">
                <option value="">{{ tr("Choose a city…", "اختر المدينة…") }}</option>
                <option v-for="c in CITIES" :key="c" :value="c">{{ c }}</option>
              </select>
            </GuiField>
            <GuiField :label="tr('Full address', 'العنوان بالتفصيل')" required html-for="gui-form-address" :error="errorFor('gui-form-address')">
              <input id="gui-form-address" v-model="values.address" class="gui-input" autocomplete="street-address" :aria-invalid="!!errorFor('gui-form-address')"
                :placeholder="tr('Street, building, flat, landmark…', 'شارع، عمارة، شقة، علامة مميزة…')" />
            </GuiField>
          </div>
        </section>

        <section v-if="showSection(2)" :class="['grid gap-4', variant !== 'steps' && 'border-t pt-5']" style="border-color: var(--gui-line)">
          <h4 v-if="variant !== 'steps'" class="gui-eyebrow">{{ tr("Payment", "الدفع") }}</h4>
          <div :class="['grid gap-4', variant === 'two-column' && 'sm:grid-cols-2']">
            <div class="min-w-0">
              <MoneyField id="gui-form-amount" v-model="values.amount" :lang="lang" required
                :error="errorFor('gui-form-amount')"
                :label="tr('Order total', 'إجمالي الطلب')" />
            </div>
            <GuiField :label="tr('Payment method', 'طريقة الدفع')" html-for="gui-form-payment">
              <select id="gui-form-payment" v-model="values.payment" class="gui-input">
                <option value="cash">{{ tr("Cash on delivery", "كاش عند الاستلام") }}</option>
                <option value="card">{{ tr("Card", "بطاقة") }}</option>
                <option value="transfer">{{ tr("Bank transfer", "تحويل بنكي") }}</option>
                <option value="wallet">{{ tr("Mobile wallet", "محفظة موبايل") }}</option>
              </select>
            </GuiField>
            <div class="min-w-0">
              <MoneyField id="gui-form-deposit" v-model="values.deposit" :lang="lang" :quick-amounts="[]"
                :error="errorFor('gui-form-deposit')"
                :label="tr('Deposit paid now (optional)', 'عربون مدفوع دلوقتي (اختياري)')"
                :hint="values.amount ? tr(`${fmtMoney(Math.max(remaining, 0), lang)} left on delivery`, `باقي ${fmtMoney(Math.max(remaining, 0), lang)} عند الاستلام`) : undefined" />
            </div>
            <GuiField :label="tr('Order notes', 'ملحوظات الطلب')" html-for="gui-form-notes"
              :hint="tr('Shown to the courier and warehouse.', 'بتظهر للمندوب والمخزن.')">
              <textarea id="gui-form-notes" v-model="values.notes" class="gui-input" rows="2"
                :placeholder="tr('e.g. Call before arriving, gift wrap…', 'مثال: اتصل قبل الوصول، تغليف هدية…')" />
            </GuiField>
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="gui-inset px-4 py-2"><GuiSwitch v-model="values.notifyWhatsApp" :label="tr('Send WhatsApp confirmation', 'ابعت تأكيد واتساب للعميل')" /></div>
            <div class="gui-inset px-4 py-2"><GuiSwitch v-model="values.giftWrap" :label="tr('Gift wrap (+50 EGP)', 'تغليف هدية (\u2066+50 ج.م\u2069)')" /></div>
          </div>
          <div class="gui-inset grid gap-2.5 p-5">
            <h3 class="font-extrabold">{{ tr("Order summary", "ملخص الطلب") }}</h3>
            <div v-for="[label, value] in [
              [tr('Total', 'الإجمالي'), values.amount != null ? fmtMoney(values.amount, lang) : '—'],
              [tr('Deposit', 'العربون'), values.deposit != null ? fmtMoney(values.deposit, lang) : fmtMoney(0, lang)],
              [tr('Gift wrap', 'تغليف هدية'), values.giftWrap ? fmtMoney(50, lang) : '—'],
            ]" :key="label" class="flex items-baseline gap-2 text-sm">
              <span class="gui-muted">{{ label }}</span>
              <span aria-hidden="true" class="mx-1 flex-1 border-b border-dotted" style="border-color: var(--gui-line-strong)" />
              <span class="gui-num font-bold">{{ value }}</span>
            </div>
            <div class="flex justify-between border-t pt-2 font-extrabold" style="border-color: var(--gui-line)">
              <span>{{ tr("Due on delivery", "المطلوب عند الاستلام") }}</span>
              <span class="gui-num">{{ fmtMoney(Math.max(remaining, 0), lang) }}</span>
            </div>
            <p class="text-[13px] leading-relaxed gui-muted">
              {{ tr("Shipping is calculated from the city after saving.", "الشحن بيتحسب من المدينة بعد الحفظ.") }}
            </p>
          </div>
        </section>

        <footer class="flex flex-wrap items-center gap-2 border-t pt-4" style="border-color: var(--gui-line)">
          <GuiButton v-if="variant === 'steps' && step > 0" variant="ghost" @click="step--">
            {{ tr("Back", "رجوع") }}
          </GuiButton>
          <span class="ms-auto flex flex-wrap items-center gap-2">
            <span v-if="errors.length" class="text-sm font-bold" style="color: var(--gui-danger)" aria-live="polite">
              {{ tr(`${errors.length} to fix`, `باقي ${errors.length} يتصلحوا`) }}
            </span>
            <GuiButton variant="quiet" @click="emit('cancel')">{{ tr("Cancel", "إلغاء") }}</GuiButton>
            <GuiButton v-if="variant === 'steps' && step < 2" @click="goStep(step + 1)">
              {{ tr("Continue", "كمّل") }}
            </GuiButton>
            <GuiButton v-else type="submit" :loading="saving">
              {{ saving ? tr("Saving…", "بيتحفظ…") : tr("Save order", "احفظ الطلب") }}
            </GuiButton>
          </span>
        </footer>
      </form>
    </GuiCard>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
