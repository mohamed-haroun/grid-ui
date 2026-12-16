<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Copy, MessageCircle, Phone, Printer, X } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiAvatar from "./primitives/GuiAvatar.vue";
import GuiDrawer from "./primitives/GuiDrawer.vue";
import GuiField from "./primitives/GuiField.vue";
import GuiIconButton from "./primitives/GuiIconButton.vue";
import GuiProgressBar from "./primitives/GuiProgressBar.vue";
import SegmentedControl from "./primitives/SegmentedControl.vue";
import StatusBadge from "./StatusBadge.vue";
import StatusSelect from "./StatusSelect.vue";
import ActivityTimeline from "./ActivityTimeline.vue";
import ToastStack from "./primitives/ToastStack.vue";
import {
  DEMO_ORDERS, fmtDate, fmtMoney, fmtNum, useLang, useToasts,
  type GuiCommonProps, type OrderRow, type StatusKey,
} from "../lib/utils";

const props = withDefaults(defineProps<GuiCommonProps & { row?: OrderRow }>(), {
  row: () => DEMO_ORDERS[0],
});
/** v-model:open. Omit the trigger slot to control it yourself. */
const open = defineModel<boolean>("open", { default: false });
const emit = defineEmits<{
  close: []; statusChange: [status: StatusKey, row: OrderRow]; save: [row: OrderRow];
}>();
const { lang, tr } = useLang(props);
const LINE_ITEMS = [
  { name: "سماعات بلوتوث برو", sku: "AUD-220", qty: 1, price: 2450 },
  { name: "جراب حماية جلد طبيعي", sku: "ACC-118", qty: 2, price: 650 },
  { name: "شاحن سريع ٦٥ واط", sku: "PWR-065", qty: 1, price: 1100 },
];
const tab = ref<"details" | "items" | "activity">("details");
const status = ref<StatusKey>(props.row.status);
const city = ref(props.row.city);
const address = ref("شقة ٤، عمارة ١٢، شارع مصطفى النحاس، مدينة نصر");
const paid = ref(Math.round(props.row.total / 2));
const saving = ref(false);
const { toasts, push, dismiss } = useToasts();
watch(() => props.row, (r) => {
  status.value = r.status;
  city.value = r.city;
  paid.value = Math.round(r.total / 2);
});
const shipping = computed(() => (props.row.total > 500 ? 85 : 40));
/* Demo line items are scaled so subtotal + shipping - 10% discount = row total. */
const subtotal = computed(() => Math.round((props.row.total - shipping.value) / 0.9));
const discount = computed(() => subtotal.value + shipping.value - props.row.total);
const lineItems = computed(() => {
  const base = LINE_ITEMS.reduce((sum, i) => sum + i.qty * i.price, 0);
  let assigned = 0;
  return LINE_ITEMS.map((i, idx) => {
    const lineTotal = idx === LINE_ITEMS.length - 1
      ? subtotal.value - assigned
      : Math.round((i.qty * i.price / base) * subtotal.value);
    assigned += lineTotal;
    return { ...i, price: Math.round(lineTotal / i.qty), lineTotal };
  });
});
const remaining = computed(() => props.row.total - paid.value);
const dirty = computed(() => city.value !== props.row.city || status.value !== props.row.status);
function close() { open.value = false; emit("close"); }
async function save() {
  saving.value = true;
  await new Promise((r) => setTimeout(r, 600));
  saving.value = false;
  emit("save", { ...props.row, status: status.value, city: city.value });
  push({
    title: tr("Changes saved", "اتحفظت التعديلات"),
    hint: tr("The customer was notified on WhatsApp.", "العميل وصله إشعار على واتساب."),
  });
  close();
}
function copyAddress() {
  void navigator.clipboard?.writeText(`${city.value} — ${address.value}`);
  push({ title: tr("Address copied", "اتنسخ العنوان") });
}
function onStatus(s: StatusKey) {
  status.value = s;
  emit("statusChange", s, props.row);
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir" class="min-w-0 max-w-full">
    <span @click="open = true">
      <slot name="trigger">
        <GuiButton variant="soft" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!">{{ tr(`Open ${row.id} details`, `افتح تفاصيل ${row.id}`) }}</GuiButton>
      </slot>
    </span>
    <GuiDrawer :open="open" :lang="lang" :label="tr(`Order ${row.id} details`, `تفاصيل الطلب ${row.id}`)" @close="close">
      <div class="grid gap-4 p-5">
        <header class="flex flex-wrap items-start gap-2.5">
          <GuiAvatar :name="row.customer" :size="40" />
          <div class="min-w-0 flex-1">
            <h3 class="truncate text-base font-bold">{{ row.customer }}</h3>
            <p class="flex flex-wrap items-center gap-x-1.5 text-[13px] gui-muted">
              <span dir="ltr" class="gui-num whitespace-nowrap">{{ row.id }}</span><span aria-hidden="true">·</span>
              <span class="whitespace-nowrap">{{ fmtDate(row.date, lang) }}</span><span aria-hidden="true">·</span>
              <span dir="ltr" class="gui-num whitespace-nowrap">{{ row.phone }}</span>
            </p>
          </div>
          <StatusBadge :status="status" :lang="lang" size="sm" class="whitespace-nowrap" />
          <GuiIconButton :label="tr('Close', 'إغلاق')" class="size-9!" @click="close"><X :size="18" aria-hidden="true" /></GuiIconButton>
        </header>
        <div class="flex flex-wrap gap-1.5">
          <a :href="`tel:${row.phone.replace(/[^+\d]/g, '')}`"
            class="gui-btn gui-btn-soft gui-btn-sm min-w-36 flex-1 min-h-9! px-2.5! py-0! text-[13px]! font-semibold!">
            <Phone :size="15" aria-hidden="true" /><span dir="ltr" class="gui-num">{{ row.phone }}</span>
          </a>
          <a :href="`https://wa.me/20${row.phone.replace(/\D/g, '').slice(1)}`" target="_blank" rel="noreferrer"
            class="gui-btn gui-btn-sm min-w-28 flex-1 min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" style="background: #25d366; color: #07331a"
            @click="push({ title: tr('Opening WhatsApp…', 'بيفتح واتساب…'), tone: 'info' })">
            <MessageCircle :size="15" aria-hidden="true" />واتساب
          </a>
          <GuiButton size="sm" variant="ghost" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!"
            @click="push({ title: tr('Invoice sent to printer', 'الفاتورة اتبعتت للطابعة'), tone: 'info' })">
            <Printer :size="15" aria-hidden="true" />{{ tr("Invoice", "الفاتورة") }}
          </GuiButton>
        </div>
        <SegmentedControl v-model="tab" class="flex w-full [&>button]:min-h-9! [&>button]:flex-1 [&>button]:px-2.5! [&>button]:py-1! [&>button]:font-semibold!" :label="tr('Drawer sections', 'أقسام الدرج')" :options="[
          { value: 'details', label: tr('Details', 'التفاصيل') },
          { value: 'items', label: `${tr('Items', 'المنتجات')} (${fmtNum(LINE_ITEMS.length, lang)})` },
          { value: 'activity', label: tr('Activity', 'النشاط') },
        ]" />

        <div v-if="tab === 'details'" class="grid gap-4">
          <section class="grid gap-2.5">
            <h3 class="gui-eyebrow">{{ tr("Status & payment", "الحالة والدفع") }}</h3>
            <div class="flex items-center justify-between gap-3">
              <span class="text-[13px] font-semibold">{{ tr("Order status", "حالة الطلب") }}</span>
              <StatusSelect :lang="lang" :model-value="status"
                :options="['pending', 'processing', 'shipped', 'delivered', 'cancelled']"
                @change="onStatus" />
            </div>
            <div class="grid gap-1.5">
              <div class="flex items-baseline justify-between gap-3 text-[13px]">
                <span class="min-w-0 gui-muted">{{ tr("Paid so far", "المدفوع لحد دلوقتي") }}</span>
                <strong class="gui-num whitespace-nowrap text-end">{{ fmtMoney(paid, lang) }} / {{ fmtMoney(row.total, lang) }}</strong>
              </div>
              <GuiProgressBar :value="row.total ? (paid / row.total) * 100 : 0" :label="tr('Paid portion', 'نسبة المدفوع')" />
              <div class="flex items-baseline justify-between gap-3 text-[13px]">
                <span class="min-w-0 gui-muted">{{ tr("Remaining on delivery", "الباقي عند الاستلام") }}</span>
                <strong class="gui-num whitespace-nowrap text-end" :style="{ color: remaining > 0 ? 'var(--gui-warning)' : 'var(--gui-success)' }">{{ fmtMoney(remaining, lang) }}</strong>
              </div>
            </div>
            <GuiButton v-if="remaining > 0" variant="soft" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!"
              @click="paid = row.total; push({ title: tr('Marked as fully paid', 'اتعلّم كمدفوع بالكامل') })">
              {{ tr(`Collect ${fmtMoney(remaining, lang)}`, `حصّل ${fmtMoney(remaining, lang)}`) }}
            </GuiButton>
          </section>
          <section class="grid gap-2.5">
            <h3 class="gui-eyebrow">{{ tr("Delivery", "التوصيل") }}</h3>
            <GuiField :label="tr('City', 'المدينة')">
              <input v-model="city" class="gui-input h-9! min-h-9! py-0! text-sm! leading-normal! max-sm:h-10! max-sm:text-base!" />
            </GuiField>
            <GuiField :label="tr('Address', 'العنوان')">
              <textarea v-model="address" class="gui-input min-h-16! py-2! text-sm! leading-relaxed! max-sm:text-base!" rows="2" />
            </GuiField>
            <p class="text-[13px] gui-muted">
              {{ tr("Courier arrives tomorrow between 12:00 and 15:00.", "المندوب هيوصل بكرة بين ١٢ و٣ العصر.") }}
            </p>
            <GuiButton size="sm" variant="ghost" class="justify-self-start min-h-9! px-2.5! py-0! text-[13px]! font-semibold!"
              @click="copyAddress">
              <Copy :size="14" aria-hidden="true" />{{ tr("Copy address", "انسخ العنوان") }}
            </GuiButton>
          </section>
          <section class="grid gap-1.5">
            <h3 class="gui-eyebrow">{{ tr("Summary", "الملخص") }}</h3>
            <div v-for="[label, value] in [
              [tr('Subtotal', 'المجموع الفرعي'), fmtMoney(subtotal, lang)],
              [tr('Shipping', 'الشحن'), fmtMoney(shipping, lang)],
              [tr('Discount (10%)', 'خصم (١٠٪)'), `− ${fmtMoney(discount, lang)}`],
            ]" :key="label" class="flex items-baseline justify-between gap-3 text-[13px]">
              <span class="min-w-0 gui-muted">{{ label }}</span><span class="gui-num whitespace-nowrap text-end font-semibold">{{ value }}</span>
            </div>
            <div class="flex items-baseline justify-between gap-3 border-t pt-2 text-sm font-bold" style="border-color: var(--gui-line)">
              <span>{{ tr("Total", "الإجمالي") }}</span>
              <span class="gui-num whitespace-nowrap text-end text-base font-bold">{{ fmtMoney(row.total, lang) }}</span>
            </div>
          </section>
        </div>

        <div v-else-if="tab === 'items'" class="grid gap-2">
          <div v-for="i in lineItems" :key="i.sku" class="gui-inset flex items-center gap-3 p-3">
            <div class="min-w-0 flex-1">
              <strong class="block truncate text-sm font-semibold">{{ i.name }}</strong>
              <span class="text-xs gui-muted"><span dir="ltr">{{ i.sku }}</span> · <span dir="ltr">×{{ fmtNum(i.qty, lang) }}</span></span>
            </div>
            <strong class="gui-num whitespace-nowrap text-sm font-bold">{{ fmtMoney(i.lineTotal, lang) }}</strong>
          </div>
          <div class="flex items-baseline justify-between gap-3 px-1 pt-1 text-[13px]">
            <span class="gui-muted">{{ tr("Items subtotal", "مجموع المنتجات") }}</span>
            <strong class="gui-num whitespace-nowrap">{{ fmtMoney(subtotal, lang) }}</strong>
          </div>
        </div>

        <ActivityTimeline v-else :lang="lang" bare :composer="false" :page-size="4" />

        <footer class="sticky -bottom-5 -mx-5 -mb-5 flex gap-2 border-t px-5 py-3" style="border-color: var(--gui-line); background: var(--gui-surface)">
          <GuiButton variant="ghost" class="flex-1 min-h-9! px-2.5! py-0! text-[13px]! font-semibold! min-h-10!" @click="close">{{ tr("Close", "إغلاق") }}</GuiButton>
          <GuiButton class="flex-[2] min-h-9! px-2.5! py-0! text-[13px]! font-semibold! min-h-10!" :disabled="!dirty" :loading="saving" @click="save">
            {{ dirty ? tr("Save changes", "احفظ التعديلات") : tr("No changes", "مفيش تعديلات") }}
          </GuiButton>
        </footer>
      </div>
    </GuiDrawer>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
