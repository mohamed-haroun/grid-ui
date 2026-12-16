<script setup lang="ts">
/**
 * Live preview for one catalog component (#/components/<id>).
 * Every demo that used to live in the single-page App.vue lives here,
 * reorganised per component so each page shows the real thing working.
 */
import { computed, ref, watch } from "vue";
import { byId, variantOf } from "./catalog";
import {
  Banknote, Bell, Bold, Copy, PackageCheck, Plus, Settings, ShoppingBag, Users,
} from "lucide-vue-next";
import {
  Accordion, ActivityTimeline, ApprovalCard, AsyncBoundary, AsyncSelect,
  Avatar, AvatarStack, BulkActions, Calendar, Chart, Chat, CommandPalette,
  ConfirmAction, DateRange, DateRangeSummary, EmptyState, ErrorState,
  ErrorSummary, ErrorSummaryDemo, ExportMenu, ExtrasEmptyState, FilterBar, GuiAvatar,
  GuiAvatarStack, GuiButton, GuiCard, GuiCheckbox, GuiDrawer, GuiDropdown,
  GuiField, GuiIconButton, GuiInput, GuiMenuItem, GuiModal, GuiProgressBar,
  GuiRoot, GuiSelect, GuiSpinner, GuiSwitch, GuiTextarea, Kanban,
  LoadingState, MoneyField, PhoneField, Pricing, ProgressBar, ProgressRing,
  ResourceForm, ResourceTable, RowDrawer, SavedViews, SegmentedControl,
  Skeleton, StatCard, StatusBadge, StatusBadgeShowcase, StatusSelect,
  Stepper, TableSuite, AppSuite, Tabs, ToastStack,
  GuiAlert, GuiAspectRatio, GuiBadge, GuiBreadcrumb, GuiCarousel,
  GuiCollapsible, GuiInputOtp, GuiLabel, GuiPagination, GuiPopover,
  GuiRadioGroup, GuiScrollArea, GuiSeparator, GuiSlider, GuiTable,
  GuiTableBody, GuiTableCell, GuiTableFooter, GuiTableHead, GuiTableHeader,
  GuiTableRow, GuiToggle, GuiToggleGroup, GuiTooltip,
  Dialog, Sheet, DropdownMenu,
  DEMO_ORDERS, useToasts,
  type AppSuiteState, type ChatMessage, type FilterState, type GuiBadgeVariant, type KanbanColumn, type Lang, type OrderRow,
  type SavedView, type ToastKind,
} from "../index";

const props = defineProps<{ id: string; lang: Lang; variant?: string }>();
const emit = defineEmits<{ notify: [title: string, kind?: ToastKind] }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);
const notify = (title: string, kind?: ToastKind) => emit("notify", title, kind);

/**
 * The selected variant (#/components/<id>/<variant>). Every catalog item
 * has >= 2 variants and each one changes this preview for real — a prop,
 * a state, a layout or the data — never just the label above it.
 */
const item = computed(() => byId(props.id));
const selectedVariant = computed(() =>
  item.value ? variantOf(item.value, props.variant) : undefined);
const v = computed(() => selectedVariant.value?.id ?? "");
/* typed views of v for prop bindings */
const btnVariant = computed(() => v.value as "primary" | "accent" | "soft" | "ghost" | "danger-soft" | "quiet");
const badgeVariant = computed(() => v.value as GuiBadgeVariant);
const asyncState = computed(() => v.value as "ready" | "loading" | "empty" | "error");
const appState = computed(() => v.value as AppSuiteState);
const resourceVariant = computed(() => v.value as "connected" | "compact" | "cards");
const filterVariant = computed(() => v.value as "horizontal" | "sidebar" | "chips");
const formVariant = computed(() => v.value as "single" | "two-column" | "steps");
const bulkVariant = computed(() => v.value as "floating" | "inline");
const exportVariant = computed(() => v.value as "menu" | "panel");
const statVariant = computed(() => v.value as "plain" | "gradient" | "compact");
const chartType = computed(() => v.value as "bar" | "line" | "donut");
const tabsVariant = computed(() => v.value as "pills" | "underline" | "boxed");
const stepperOrientation = computed(() => v.value as "horizontal" | "vertical");
const skeletonVariant = computed(() => v.value as "lines" | "card" | "table" | "stat");
const extrasEmptyVariant = computed(() => v.value as "inbox" | "search" | "error" | "success");
const statusVariant = computed(() => v.value as "dot" | "soft" | "solid");
const scrollOrientation = computed(() => v.value as "vertical" | "horizontal" | "both");
const radioOrientation = computed(() => v.value as "vertical" | "horizontal");
const popoverAlign = computed(() => v.value as "start" | "center" | "end");
const toastKind = computed(() => v.value as ToastKind);

/* shared demo state (same fictional Egyptian-commerce data as before) */
const filters = ref<FilterState>({
  query: "", statuses: [], cities: [], channels: [], assignees: [],
  maxAmount: 15000, datePreset: "all",
});
const selected = ref<Array<string | number>>([]);
const drawerRow = ref<OrderRow>(DEMO_ORDERS[0]);
const drawerOpen = ref(false);
const tableState = ref<"ready" | "loading" | "empty" | "error">("ready");
const money = ref<number | null>(4850);
const phone = ref(props.variant === "invalid" ? "0123" : "01001234567");
const customer = ref<string | string[] | null>(null);
const step = ref(1);
const calDay = ref(new Date().toISOString().slice(0, 10));
const paletteOpen = ref(false);
const primSwitch = ref(true);
const primCheck = ref(true);
const primSeg = ref(props.variant === "view" ? "grid" : "week");
const primModal = ref(false);
const primDrawer = ref(false);
const primName = ref("");
const boundaryState = ref<"ready" | "loading" | "empty" | "error">(
  props.id === "async-boundary" && props.variant ? (props.variant as "ready") : "ready");
const statusValue = ref<"pending" | "processing" | "approved" | "rejected" | "archived">("pending");
const { toasts: stackToasts, push: pushStack, dismiss: dismissStack } = useToasts();

const kanbanSeed = (): KanbanColumn[] => v.value === "tasks" ? [
  { id: "todo", title: tr("To do", "لسه"), color: "#0369a1", cards: [
    { id: "t1", title: tr("Photograph the new products", "تصوير المنتجات الجديدة"), tag: tr("Catalog", "كتالوج"), assignees: ["ريم أشرف"] },
    { id: "t2", title: tr("Reply to Instagram comments", "الرد على تعليقات انستجرام"), tag: tr("Social", "سوشيال"), assignees: ["نورهان خالد"] },
  ]},
  { id: "doing", title: tr("In progress", "شغالين عليه"), color: "#b45309", cards: [
    { id: "t3", title: tr("Ramadan offers page", "صفحة عروض رمضان"), tag: tr("Marketing", "تسويق"), meta: tr("Due Thursday", "الخميس"), assignees: ["كريم سامي", "سارة محمود"] },
  ]},
  { id: "done", title: tr("Done", "خلص"), color: "#15803d", cards: [
    { id: "t4", title: tr("Update delivery prices", "تحديث أسعار التوصيل"), tag: tr("Ops", "تشغيل"), assignees: ["محمد هارون"] },
  ]},
] : [
  { id: "new", title: tr("New", "جديد"), color: "#0369a1", cards: [
    { id: "k1", title: tr("Confirm order ORD-1042 with the customer", "تأكيد طلب ORD-1042 مع العميل"), tag: tr("Orders", "طلبات"), meta: tr("Today, 2 PM", "النهارده ٢ العصر"), assignees: ["سارة محمود"] },
    { id: "k2", title: tr("Check headphone stock", "مراجعة مخزون السماعات"), tag: tr("Stock", "مخزون"), assignees: ["كريم سامي", "نورهان خالد"] },
  ]},
  { id: "doing", title: tr("In progress", "شغالين عليه"), color: "#b45309", cards: [
    { id: "k3", title: tr("Prepare the Alexandria shipment", "تجهيز شحنة الإسكندرية"), tag: tr("Shipping", "شحن"), meta: tr("5 orders", "٥ طلبات"), assignees: ["أحمد الشاذلي"] },
  ]},
  { id: "done", title: tr("Done", "خلص"), color: "#15803d", cards: [
    { id: "k4", title: tr("Close yesterday's accounts", "إغلاق حسابات امبارح"), tag: tr("Accounts", "حسابات"), assignees: ["محمد هارون"] },
  ]},
];
const kanban = ref<KanbanColumn[]>(kanbanSeed());
const chatSeed = (): ChatMessage[] => [
  { id: "m1", from: "them", name: "أحمد الشاذلي", text: tr("Good evening, has my order arrived?", "مساء الخير، الطلب وصل؟"), time: tr("6:02 PM", "٦:٠٢ م") },
  { id: "m2", from: "me", text: tr("Hello! It shipped — the courier arrives tomorrow between 12 and 3.", "أهلًا بيك، الشحنة خرجت وهيوصلك المندوب بكرة بين ١٢ و٣."), time: tr("6:04 PM", "٦:٠٤ م") },
];
const chat = ref<ChatMessage[]>(chatSeed());
watch(() => props.lang, () => { kanban.value = kanbanSeed(); chat.value = chatSeed(); });
const allCommands = computed(() => [
  { id: "orders", label: tr("Go to orders", "روح للطلبات"), group: tr("Navigate", "تنقّل"), icon: ShoppingBag, run: () => notify(tr("Orders", "الطلبات")) },
  { id: "customers", label: tr("Go to customers", "روح للعملاء"), group: tr("Navigate", "تنقّل"), icon: Users, run: () => notify(tr("Customers", "العملاء")) },
  { id: "new", label: tr("New order", "طلب جديد"), group: tr("Actions", "إجراءات"), hint: "N", run: () => notify(tr("New order", "طلب جديد")) },
  { id: "export", label: tr("Export CSV", "صدّر CSV"), group: tr("Actions", "إجراءات"), run: () => notify("CSV") },
]);
const commands = computed(() => v.value === "navigation"
  ? allCommands.value.filter((cmd) => cmd.id === "orders" || cmd.id === "customers")
  : v.value === "actions"
    ? allCommands.value.filter((cmd) => cmd.id === "new" || cmd.id === "export")
    : allCommands.value);
function onViewSelect(v: SavedView) {
  if (v.filters) filters.value = { ...filters.value, ...v.filters };
  notify(v.name);
}

/* new primitives demo state */
const primRadio = ref("cash");
const primSlider = ref(props.variant === "percent" ? 65 : 7500);
const primToggle = ref(true);
const primToggleDays = ref<string[]>(["sat", "sun"]);
const primToggleView = ref("grid");
const primPage = ref(props.variant === "few" ? 2 : 4);
const primPopover = ref(false);
const primCollapsible = ref(props.variant !== "closed");
const primOtp = ref(props.variant === "invalid" ? "000000" : "");
const primSlide = ref(0);
const aliasDialog = ref(false);
const aliasSheet = ref(false);
const carouselSlides = computed(() => v.value === "offers" ? [
  { title: tr("Weekend offer", "عرض الويك إند"), value: tr("25% off", "خصم ٢٥٪"), hint: tr("On electronics, until Saturday", "على الإلكترونيات لحد السبت") },
  { title: tr("Free delivery", "توصيل مجاني"), value: tr("Orders over EGP 500", "طلبات فوق ٥٠٠ ج.م"), hint: tr("Cairo and Giza only", "القاهرة والجيزة بس") },
  { title: tr("Buy 2 get 1", "اشتري ٢ وخد ١"), value: tr("Accessories", "الإكسسوارات"), hint: tr("Mix and match", "اخلط وطابق براحتك") },
] : [
  { title: tr("Orders today", "طلبات النهارده"), value: tr("128 orders", "١٢٨ طلب"), hint: tr("Up 8% on yesterday", "زيادة ٨٪ عن امبارح") },
  { title: tr("Sales today", "مبيعات النهارده"), value: tr("EGP 48.5k", "٤٨٫٥ ألف ج.م"), hint: tr("Up 12% on yesterday", "زيادة ١٢٪ عن امبارح") },
  { title: tr("Waiting to ship", "مستني الشحن"), value: tr("17 orders", "١٧ طلب"), hint: tr("Oldest is 2 days old", "أقدمهم من يومين") },
]);
const pricingPlans = computed(() => [
  { name: tr('Starter', 'البداية'), blurb: tr('For small stores', 'للمتاجر الصغيرة'), monthly: 299, yearly: 2990,
    cta: tr('Start now', 'ابدأ دلوقتي'),
    features: [
      { label: tr('100 orders/mo', '١٠٠ طلب/شهر'), included: true },
      { label: tr('WhatsApp confirmations', 'تأكيدات واتساب'), included: true },
      { label: tr('Reports', 'تقارير'), included: false },
    ] },
  { name: tr('Growth', 'النمو'), blurb: tr('For growing teams', 'للفرق اللي بتكبر'), monthly: 599, yearly: 5990, featured: true,
    cta: tr('Choose Growth', 'اختر النمو'),
    features: [
      { label: tr('1,000 orders/mo', '١٠٠٠ طلب/شهر'), included: true },
      { label: tr('WhatsApp confirmations', 'تأكيدات واتساب'), included: true },
      { label: tr('Reports', 'تقارير'), included: true },
    ] },
  { name: tr('Scale', 'التوسع'), blurb: tr('Unlimited', 'بدون حدود'), monthly: 1199, yearly: 11990,
    cta: tr('Talk to us', 'كلّمنا'),
    features: [
      { label: tr('Unlimited orders', 'طلبات بلا حدود'), included: true },
      { label: tr('API access', 'وصول API'), included: true },
      { label: tr('Priority support', 'دعم أولوية'), included: true },
    ] },
]);
const team = ["سارة محمود", "كريم سامي", "نورهان خالد", "عمر فاروق", "ريم أشرف", "منى حسان"];

/* Switching variant without remounting still lands on that version. */
watch(v, (next) => {
  if (props.id === "async-boundary") boundaryState.value = next as typeof boundaryState.value;
  if (props.id === "gui-collapsible") primCollapsible.value = next !== "closed";
  if (props.id === "segmented-control") primSeg.value = next === "view" ? "grid" : "week";
  if (props.id === "gui-slider") primSlider.value = next === "percent" ? 65 : 7500;
  if (props.id === "gui-pagination") primPage.value = next === "few" ? 2 : 4;
  if (props.id === "gui-input-otp") primOtp.value = next === "invalid" ? "000000" : "";
  if (props.id === "kanban") kanban.value = kanbanSeed();
  if (props.id === "phone-field") phone.value = next === "invalid" ? "0123" : "01001234567";
});
</script>

<template>
  <div class="grid min-w-0" :data-component="id" :data-variant="v">
  <!-- ================= primitives ================= -->
  <GuiCard v-if="id === 'gui-root'" class="grid gap-3 p-4 sm:p-5">
    <GuiRoot v-if="v === 'ar-rtl'" lang="ar"><p class="text-sm">جزء عربي RTL جوه الصفحة — <span class="gui-num">ORD-1042</span> · ٤٨٥٠ ج.م</p></GuiRoot>
    <GuiRoot v-else lang="en"><p class="text-sm">An English LTR island inside the page — <span class="gui-num">ORD-1042</span> · EGP 4,850</p></GuiRoot>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-button'" class="grid gap-4 p-4 sm:p-5">
    <div class="flex flex-wrap items-center gap-2">
      <GuiButton :variant="btnVariant" size="sm"><Plus :size="15" aria-hidden="true" />{{ tr("Small", "صغير") }}</GuiButton>
      <GuiButton :variant="btnVariant">{{ selectedVariant ? tr(selectedVariant.en, selectedVariant.ar) : "" }}</GuiButton>
      <GuiButton :variant="btnVariant" size="lg">{{ tr("Large", "كبير") }}</GuiButton>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <GuiButton :variant="btnVariant" loading>{{ tr("Saving…", "بيتحفظ…") }}</GuiButton>
      <GuiButton :variant="btnVariant" disabled>{{ tr("Disabled", "معطّل") }}</GuiButton>
      <span class="text-sm gui-muted" dir="ltr"><code>variant="{{ v }}"</code></span>
    </div>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-icon-button'" class="flex flex-wrap items-center gap-2 p-4 sm:p-5">
    <GuiIconButton v-if="v === 'notifications'" :label="tr('Notifications', 'الإشعارات')" @click="notify(tr('Notifications', 'الإشعارات'))"><Bell :size="18" aria-hidden="true" /></GuiIconButton>
    <GuiIconButton v-else-if="v === 'settings'" :label="tr('Settings', 'الإعدادات')" @click="notify(tr('Settings', 'الإعدادات'))"><Settings :size="18" aria-hidden="true" /></GuiIconButton>
    <GuiIconButton v-else :label="tr('Add', 'إضافة')" @click="notify(tr('Add', 'إضافة'))"><Plus :size="18" aria-hidden="true" /></GuiIconButton>
    <span class="text-sm gui-muted">{{ selectedVariant ? tr(selectedVariant.en, selectedVariant.ar) : "" }}</span>
  </GuiCard>

  <div v-else-if="id === 'gui-card'" class="grid max-w-xl gap-4 [&>*]:min-w-0">
    <GuiCard v-if="v === 'plain'" class="grid content-start gap-2 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("Card", "بطاقة") }}</p>
      <p class="text-sm gui-muted">{{ tr("A plain surface. Padding and content are yours.", "سطح بسيط. الحشو والمحتوى عليك.") }}</p>
    </GuiCard>
    <GuiCard v-else class="grid content-start gap-2 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("With actions", "مع إجراءات") }}</p>
      <p class="text-sm gui-muted">{{ tr("Borders and corners follow the active theme.", "الحدود والزوايا بتتبع الثيم الحالي.") }}</p>
      <div><GuiButton size="sm" variant="soft" @click="notify(tr('Done', 'تمام'))">{{ tr("Action", "إجراء") }}</GuiButton></div>
    </GuiCard>
  </div>

  <GuiCard v-else-if="id === 'gui-field'" class="grid max-w-xl gap-5 p-5 sm:p-6 xl:p-7 [&>*]:min-w-0">
    <GuiField v-if="v === 'with-hint'" :label="tr('Store name', 'اسم المتجر')" required html-for="pv-field-name"
      :hint="tr('Shown on invoices and WhatsApp messages.', 'بيظهر في الفواتير ورسائل واتساب.')">
      <GuiInput id="pv-field-name" v-model="primName" :placeholder="tr('e.g. Noor Store', 'مثال: متجر النور')" />
    </GuiField>
    <GuiField v-else :label="tr('City', 'المدينة')" html-for="pv-field-city"
      :error="tr('Pick a city', 'اختر مدينة')">
      <GuiSelect id="pv-field-city" model-value="cairo">
        <option value="cairo">{{ tr("Cairo", "القاهرة") }}</option>
        <option value="giza">{{ tr("Giza", "الجيزة") }}</option>
        <option value="alex">{{ tr("Alexandria", "الإسكندرية") }}</option>
      </GuiSelect>
    </GuiField>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-input'" class="grid max-w-xl gap-5 p-5 sm:p-6 xl:p-7 [&>*]:min-w-0">
    <GuiField v-if="v === 'text'" :label="tr('Store name', 'اسم المتجر')" html-for="pv-input">
      <GuiInput id="pv-input" v-model="primName" :placeholder="tr('e.g. Noor Store', 'مثال: متجر النور')" />
    </GuiField>
    <GuiField v-else-if="v === 'search'" :label="tr('Search', 'بحث')" html-for="pv-input-search">
      <GuiInput id="pv-input-search" type="search" :placeholder="tr('Order, customer, phone…', 'طلب، عميل، موبايل…')" />
    </GuiField>
    <GuiField v-else :label="tr('Store link (locked)', 'رابط المتجر (مقفول)')" html-for="pv-input-disabled">
      <GuiInput id="pv-input-disabled" model-value="noor-store" disabled />
    </GuiField>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-textarea'" class="grid max-w-4xl gap-4 p-5 sm:p-6 xl:p-7">
    <GuiField :label="tr('Notes', 'ملحوظات')" html-for="pv-notes"
      :hint="tr('Anything the team should know.', 'أي حاجة الفريق لازم يعرفها.')">
      <GuiTextarea id="pv-notes" :rows="v === 'compact' ? 2 : 4" :disabled="v === 'disabled'" :placeholder="tr('Delivery notes, customer wishes…', 'ملحوظات توصيل، طلبات العميل…')" />
    </GuiField>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-select'" class="grid max-w-3xl gap-4 p-5 sm:p-6 xl:p-7">
    <GuiField v-if="v === 'payment'" :label="tr('Payment method', 'وسيلة الدفع')" html-for="pv-pay">
      <GuiSelect id="pv-pay" model-value="cod">
        <option value="cod">{{ tr("Cash on delivery", "كاش عند الاستلام") }}</option>
        <option value="card">{{ tr("Card", "كارت") }}</option>
        <option value="wallet">{{ tr("Mobile wallet", "محفظة موبايل") }}</option>
      </GuiSelect>
    </GuiField>
    <GuiField v-else :label="tr('City', 'المدينة')" html-for="pv-city">
      <GuiSelect id="pv-city" model-value="cairo" :disabled="v === 'disabled'">
        <option value="cairo">{{ tr("Cairo", "القاهرة") }}</option>
        <option value="giza">{{ tr("Giza", "الجيزة") }}</option>
        <option value="alex">{{ tr("Alexandria", "الإسكندرية") }}</option>
        <option value="mansoura">{{ tr("Mansoura", "المنصورة") }}</option>
      </GuiSelect>
    </GuiField>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-checkbox'" class="grid max-w-xl gap-4 p-5 sm:p-6 xl:p-7 [&>*]:min-w-0">
    <GuiCheckbox v-if="v === 'checked'" v-model="primCheck" :label="tr('Email me the daily report', 'ابعتلي التقرير اليومي بالإيميل')" />
    <GuiCheckbox v-else-if="v === 'unchecked'" :model-value="false" :label="tr('Include cancelled orders', 'شمل الطلبات الملغية')"
      :hint="tr('Off by default in reports.', 'مقفول افتراضيًا في التقارير.')" />
    <GuiCheckbox v-else-if="v === 'indeterminate'" :model-value="false" indeterminate
      :label="tr('Select all orders (some selected)', 'تحديد كل الطلبات (بعضها محدد)')" />
    <GuiCheckbox v-else :model-value="true" disabled :label="tr('Locked by your plan', 'مقفول حسب خطتك')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-switch'" class="grid max-w-xl gap-4 p-5 sm:p-6 xl:p-7 [&>*]:min-w-0">
    <GuiSwitch v-if="v === 'on'" v-model="primSwitch" :label="tr('WhatsApp notifications', 'إشعارات واتساب')"
      :hint="tr('Order updates go to the customer', 'تحديثات الطلب بتروح للعميل')" />
    <GuiSwitch v-else-if="v === 'off'" :model-value="false" :label="tr('Cash on delivery', 'الدفع عند الاستلام')"
      :hint="tr('Customers can pay the courier.', 'العملاء يقدروا يدفعوا للمندوب.')" />
    <GuiSwitch v-else :model-value="true" disabled :label="tr('Locked by your plan', 'مقفول حسب خطتك')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-avatar'" class="flex flex-wrap items-center gap-4 p-4 sm:p-5">
    <GuiAvatar v-if="v === 'large'" name="سارة محمود" :size="64" />
    <GuiAvatar v-else-if="v === 'medium'" name="Ahmed Samy" :size="44" />
    <GuiAvatar v-else name="نورهان خالد" :size="28" />
    <span class="text-sm gui-muted">{{ selectedVariant ? tr(selectedVariant.en, selectedVariant.ar) : "" }}</span>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-avatar-stack'" class="grid gap-3 p-4 sm:p-5">
    <div v-if="v === 'with-counter'" class="flex items-center gap-3">
      <GuiAvatarStack :names="team" :max="4" />
      <span class="text-sm gui-muted">{{ tr("Order team — the rest collapse into +N", "فريق الطلبات — الباقيين في عدّاد +N") }}</span>
    </div>
    <div v-else-if="v === 'all-shown'" class="flex items-center gap-3">
      <GuiAvatarStack :names="team.slice(0, 3)" :max="5" />
      <span class="text-sm gui-muted">{{ tr("Everyone shown, no counter", "الكل ظاهر، من غير عدّاد") }}</span>
    </div>
    <div v-else class="flex items-center gap-3">
      <GuiAvatarStack :names="team" :max="4" :size="48" />
      <span class="text-sm gui-muted">{{ tr("Large size", "مقاس كبير") }}</span>
    </div>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-progress-bar'" class="grid max-w-xl gap-5 p-5 sm:p-6 xl:p-7 [&>*]:min-w-0">
    <GuiProgressBar v-if="v === 'in-progress'" :value="64" :label="tr('Upload progress', 'تقدم الرفع')" />
    <GuiProgressBar v-else-if="v === 'complete'" :value="100" :label="tr('Import finished', 'الاستيراد خلص')" />
    <GuiProgressBar v-else :value="18" :label="tr('Monthly goal', 'هدف الشهر')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-spinner'" class="flex flex-wrap items-center gap-6 p-4 sm:p-5">
    <span v-if="v === 'inline'" class="inline-flex items-center gap-2 text-sm gui-muted"><GuiSpinner :size="18" />{{ tr("Loading…", "جاري التحميل…") }}</span>
    <GuiButton v-else-if="v === 'in-button'" loading>{{ tr("Saving…", "بيتحفظ…") }}</GuiButton>
    <GuiSpinner v-else :size="36" />
  </GuiCard>

  <GuiCard v-else-if="id === 'loading-state'" class="p-4 sm:p-5">
    <LoadingState :lang="lang" :rows="v === 'compact' ? 2 : 5" />
  </GuiCard>

  <GuiCard v-else-if="id === 'empty-state'" class="p-2">
    <EmptyState v-if="v === 'compact'" :lang="lang" compact />
    <EmptyState v-else-if="v === 'custom'" :lang="lang"
      :title="tr('No orders yet today', 'لسه مفيش طلبات النهارده')"
      :hint="tr('New orders will appear here as soon as they arrive.', 'الطلبات الجديدة هتظهر هنا أول ما توصل.')" />
    <EmptyState v-else :lang="lang" />
  </GuiCard>

  <GuiCard v-else-if="id === 'error-state'" class="p-2">
    <ErrorState v-if="v === 'retryable'" :lang="lang" retryable @retry="notify(tr('Retrying…', 'بنحاول تاني…'))" />
    <ErrorState v-else-if="v === 'compact'" :lang="lang" compact retryable @retry="notify(tr('Retrying…', 'بنحاول تاني…'))" />
    <ErrorState v-else :lang="lang" />
  </GuiCard>

  <div v-else-if="id === 'async-boundary'" class="grid gap-4">
    <div class="flex flex-wrap gap-2" role="group" :aria-label="tr('State', 'الحالة')">
      <button v-for="s in (['ready', 'loading', 'empty', 'error'] as const)" :key="s" type="button"
        class="gui-chip" :data-active="boundaryState === s" :aria-pressed="boundaryState === s"
        @click="boundaryState = s">
        {{ { ready: tr("Ready", "جاهز"), loading: tr("Loading", "تحميل"), empty: tr("Empty", "فاضي"), error: tr("Error", "خطأ") }[s] }}
      </button>
    </div>
    <GuiCard class="p-4 sm:p-5">
      <AsyncBoundary :state="boundaryState" :lang="lang" retryable
        @retry="boundaryState = 'ready'">
        <p class="text-sm">{{ tr("Content is ready — 128 orders loaded.", "المحتوى جاهز — اتحمّل ١٢٨ طلب.") }}</p>
      </AsyncBoundary>
    </GuiCard>
  </div>

  <GuiCard v-else-if="id === 'gui-menu-item'" class="grid max-w-xs gap-1 p-2">
    <GuiMenuItem v-if="v === 'default'" @click="notify(tr('Edit', 'تعديل'))">{{ tr("Edit", "تعديل") }}</GuiMenuItem>
    <GuiMenuItem v-else-if="v === 'checked'" checked>{{ tr("Pinned", "مثبّت") }}</GuiMenuItem>
    <GuiMenuItem v-else-if="v === 'disabled'" disabled>{{ tr("Unavailable", "مش متاح") }}</GuiMenuItem>
    <GuiMenuItem v-else danger @click="notify(tr('Deleted', 'اتحذف'))">{{ tr("Delete", "حذف") }}</GuiMenuItem>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-dropdown'" class="flex flex-wrap items-center gap-3 p-4 sm:p-5">
    <GuiDropdown :align="v === 'align-end' ? 'end' : 'start'" :label="tr('Menu', 'القائمة')">
      <template #trigger><GuiButton variant="ghost">{{ tr("Menu", "القائمة") }}</GuiButton></template>
      <template #default="{ close }">
        <GuiMenuItem @click="close(); notify(tr('Edit', 'تعديل'))">{{ tr("Edit", "تعديل") }}</GuiMenuItem>
        <GuiMenuItem checked @click="close()">{{ tr("Pinned", "مثبّت") }}</GuiMenuItem>
        <GuiMenuItem disabled>{{ tr("Unavailable", "مش متاح") }}</GuiMenuItem>
        <GuiMenuItem danger @click="close(); notify(tr('Deleted', 'اتحذف'))">{{ tr("Delete", "حذف") }}</GuiMenuItem>
      </template>
    </GuiDropdown>
    <span class="text-sm gui-muted">{{ v === 'align-end' ? tr("Opens aligned to the end edge. Arrow keys + Enter, Escape closes.", "بتفتح بمحاذاة حافة النهاية. الأسهم وEnter، وEsc بيقفل.") : tr("Opens aligned to the start edge. Arrow keys + Enter, Escape closes.", "بتفتح بمحاذاة حافة البداية. الأسهم وEnter، وEsc بيقفل.") }}</span>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-modal'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <p class="text-sm gui-muted">{{ v === 'wide' ? tr("Wide dialog (760px) for forms and tables. Focus is trapped, Escape closes.", "حوار عريض (٧٦٠px) للنماذج والجداول. التركيز محبوس جوه، وEsc بيقفل.") : tr("Standard dialog (480px). Focus is trapped, Escape closes, focus returns to the button.", "حوار قياسي (٤٨٠px). التركيز محبوس جوه، وEsc بيقفل، والتركيز بيرجع للزرار.") }}</p>
    <GuiButton variant="soft" @click="primModal = true">{{ tr("Open modal", "افتح المودال") }}</GuiButton>
    <GuiModal :open="primModal" :lang="lang" :width="v === 'wide' ? 760 : 480"
      :title="tr('Modal example', 'مثال على المودال')"
      :description="tr('Try Tab and Shift+Tab — you stay inside until you close.', 'جرّب Tab وShift+Tab — هتفضل جوه لحد ما تقفل.')"
      @close="primModal = false">
      <p class="text-sm gui-muted">{{ tr("Modal body content goes here.", "محتوى المودال هنا.") }}</p>
      <template #footer>
        <GuiButton variant="ghost" @click="primModal = false">{{ tr("Cancel", "إلغاء") }}</GuiButton>
        <GuiButton @click="primModal = false; notify(tr('Saved', 'اتحفظ'))">{{ tr("Save", "احفظ") }}</GuiButton>
      </template>
    </GuiModal>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-drawer'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <p class="text-sm gui-muted">{{ v === 'form' ? tr("An edit form inside the drawer, with save/cancel. Slides from the inline-end edge.", "نموذج تعديل جوه الدرج، بحفظ وإلغاء. وبينزلق من حافة النهاية.") : tr("Read-only details inside the drawer. Slides from the inline-end edge — left in Arabic, right in English.", "تفاصيل للقراءة جوه الدرج. وبينزلق من حافة النهاية — شمال في العربي ويمين في الإنجليزي.") }}</p>
    <GuiButton variant="soft" @click="primDrawer = true">{{ tr("Open drawer", "افتح الدرج") }}</GuiButton>
    <GuiDrawer :open="primDrawer" :lang="lang" :label="tr('Drawer example', 'مثال على الدرج')" @close="primDrawer = false">
      <div class="grid gap-3 p-5">
        <h3 class="text-base font-bold">{{ v === 'form' ? tr("Edit customer", "تعديل العميل") : tr("Drawer example", "مثال على الدرج") }}</h3>
        <template v-if="v === 'form'">
          <GuiField :label="tr('Customer name', 'اسم العميل')" html-for="pv-drawer-name">
            <GuiInput id="pv-drawer-name" model-value="أحمد الشاذلي" />
          </GuiField>
          <GuiField :label="tr('City', 'المدينة')" html-for="pv-drawer-city">
            <GuiSelect id="pv-drawer-city" model-value="cairo">
              <option value="cairo">{{ tr("Cairo", "القاهرة") }}</option>
              <option value="giza">{{ tr("Giza", "الجيزة") }}</option>
            </GuiSelect>
          </GuiField>
          <div class="flex gap-2">
            <GuiButton size="sm" @click="primDrawer = false; notify(tr('Saved', 'اتحفظ'))">{{ tr("Save", "احفظ") }}</GuiButton>
            <GuiButton size="sm" variant="ghost" @click="primDrawer = false">{{ tr("Cancel", "إلغاء") }}</GuiButton>
          </div>
        </template>
        <template v-else>
          <p class="text-sm gui-muted">{{ tr("Details, forms and tabs live here. Escape or the backdrop closes it.", "التفاصيل والنماذج والتبويبات هنا. Esc أو الخلفية بيقفلوه.") }}</p>
          <div><GuiButton size="sm" @click="primDrawer = false">{{ tr("Close", "اقفل") }}</GuiButton></div>
        </template>
      </div>
    </GuiDrawer>
  </GuiCard>

  <GuiCard v-else-if="id === 'toast-stack'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <p class="text-sm gui-muted">{{ v === 'danger' ? tr("Danger tone: red icon for failures.", "درجة الخطر: أيقونة حمرا للفشل.") : v === 'info' ? tr("Info tone: blue icon for news.", "درجة المعلومة: أيقونة زرقا للأخبار.") : tr("Success tone: green check for saved work. Core-block toasts sit bottom-inline-start.", "درجة النجاح: علامة خضرا للي اتحفظ. وتنبيهات البلوكات الأساسية تحت عند البداية.") }}</p>
    <GuiButton variant="soft" @click="pushStack({
      tone: v === 'danger' ? 'danger' : v === 'info' ? 'info' : 'success',
      title: v === 'danger' ? tr('Payment failed', 'الدفع فشل') : v === 'info' ? tr('New order arrived', 'وصل طلب جديد') : tr('Order saved', 'الطلب اتحفظ'),
      hint: 'ORD-1042',
    })">
      {{ tr("Show toast", "اعرض تنبيه") }} — {{ selectedVariant ? tr(selectedVariant.en, selectedVariant.ar) : "" }}
    </GuiButton>
    <ToastStack :lang="lang" :toasts="stackToasts" @dismiss="dismissStack" />
  </GuiCard>

  <GuiCard v-else-if="id === 'segmented-control'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <SegmentedControl v-if="v === 'view'" v-model="primSeg" :label="tr('View', 'العرض')" :options="[
      { value: 'grid', label: tr('Grid', 'شبكة') },
      { value: 'list', label: tr('List', 'قائمة') },
    ]" />
    <SegmentedControl v-else v-model="primSeg" :label="tr('Period', 'الفترة')" :options="[
      { value: 'day', label: tr('Day', 'يوم') },
      { value: 'week', label: tr('Week', 'أسبوع') },
      { value: 'month', label: tr('Month', 'شهر') },
    ]" />
    <p class="text-sm gui-muted">{{ tr("Selected", "المحدد") }}: <span class="gui-num">{{ primSeg }}</span></p>
  </GuiCard>


  <GuiCard v-else-if="id === 'gui-badge'" class="grid gap-4 p-4 sm:p-5">
    <div class="flex flex-wrap items-center gap-2">
      <GuiBadge :variant="badgeVariant" :dot="v === 'success' || v === 'warning' || v === 'info'">
        {{ v === 'success' ? tr("Paid", "مدفوع") : v === 'warning' ? tr("Pending", "قيد الانتظار") : v === 'info' ? tr("Shipped", "اتشحن") : v === 'destructive' ? tr("Overdue", "متأخر") : selectedVariant ? tr(selectedVariant.en, selectedVariant.ar) : "" }}
      </GuiBadge>
      <span class="text-sm gui-muted" dir="ltr"><code>variant="{{ v }}"</code></span>
    </div>
    <p class="text-sm gui-muted">{{ tr("Fully round, like buttons — panels and menus keep moderate corners.", "مدوّرة بالكامل زي الأزرار — واللوحات والقوائم حوافها معتدلة.") }}</p>
  </GuiCard>

  <div v-else-if="id === 'gui-alert'" class="grid max-w-2xl gap-4 [&>*]:min-w-0">
    <GuiAlert v-if="v === 'warning'" :lang="lang" variant="warning" dismissible
      :title="tr('Stock is running low', 'المخزون قرب يخلص')">
      {{ tr("Only 3 headphone units left in the Cairo branch.", "باقي ٣ سماعات بس في فرع القاهرة.") }}
      <template #action>
        <GuiButton size="sm" variant="soft" @click="notify(tr('Reorder', 'طلب توريد'))">{{ tr("Reorder", "اطلب توريد") }}</GuiButton>
      </template>
    </GuiAlert>
    <GuiAlert v-else-if="v === 'success'" :lang="lang" variant="success" :title="tr('Payout sent', 'التحويل اتبعت')">
      {{ tr("EGP 12,400 will arrive within one business day.", "١٢٬٤٠٠ ج.م هيوصلوا خلال يوم عمل.") }}
    </GuiAlert>
    <GuiAlert v-else-if="v === 'destructive'" :lang="lang" variant="destructive" :title="tr('Payment failed', 'الدفع فشل')">
      {{ tr("The customer's card was declined. Ask for another method.", "كارت العميل اترفض. اطلب وسيلة دفع تانية.") }}
    </GuiAlert>
    <GuiAlert v-else-if="v === 'info'" :lang="lang" variant="info" :title="tr('New feature', 'حاجة جديدة')">
      {{ tr("You can now export orders as Excel with Arabic headers.", "دلوقتي تقدر تصدّر الطلبات Excel بعناوين عربية.") }}
    </GuiAlert>
    <GuiAlert v-else :lang="lang" :title="tr('Heads up', 'خد بالك')">
      {{ tr("The default alert carries no status colour.", "التنبيه الافتراضي من غير لون حالة.") }}
    </GuiAlert>
  </div>

  <GuiCard v-else-if="id === 'gui-label'" class="grid max-w-3xl gap-4 p-5 sm:p-6 xl:p-7">
    <div v-if="v === 'required'" class="grid gap-1.5">
      <GuiLabel html-for="pv-label-name" required>{{ tr("Store name", "اسم المتجر") }}</GuiLabel>
      <GuiInput id="pv-label-name" v-model="primName" :placeholder="tr('e.g. Noor Store', 'مثال: متجر النور')" />
    </div>
    <div v-else-if="v === 'plain'" class="grid gap-1.5">
      <GuiLabel html-for="pv-label-city">{{ tr("City", "المدينة") }}</GuiLabel>
      <GuiInput id="pv-label-city" model-value="القاهرة" />
    </div>
    <div v-else class="grid gap-1.5">
      <GuiLabel html-for="pv-label-slug" disabled>{{ tr("Store link (locked)", "رابط المتجر (مقفول)") }}</GuiLabel>
      <GuiInput id="pv-label-slug" model-value="noor-store" disabled />
    </div>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-separator'" class="grid gap-4 p-5 sm:p-6 xl:p-7">
    <div v-if="v === 'vertical'" class="flex flex-wrap items-center gap-3 text-sm font-semibold">
      <span>{{ tr("Orders", "الطلبات") }}</span>
      <GuiSeparator orientation="vertical" class="h-5" />
      <span>{{ tr("Customers", "العملاء") }}</span>
      <GuiSeparator orientation="vertical" class="h-5" />
      <span>{{ tr("Reports", "التقارير") }}</span>
    </div>
    <template v-else>
      <p class="text-sm font-semibold">{{ tr("Orders", "الطلبات") }}</p>
      <GuiSeparator />
      <p class="text-sm gui-muted">{{ tr("Customers and reports below the line.", "العملاء والتقارير تحت الخط.") }}</p>
    </template>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-radio-group'" class="grid gap-5 p-5 sm:p-6 xl:grid-cols-2 xl:p-7 [&>*]:min-w-0">
    <GuiRadioGroup v-model="primRadio" :orientation="radioOrientation" :label="tr('Payment method', 'طريقة الدفع')" :options="[
      { value: 'cash', label: tr('Cash on delivery', 'كاش عند الاستلام'), hint: tr('The courier collects it', 'المندوب بيحصّله') },
      { value: 'card', label: tr('Card', 'كارت'), hint: tr('Visa / Mastercard / Meeza', 'فيزا / ماستركارد / ميزة') },
      { value: 'wallet', label: tr('Mobile wallet', 'محفظة موبايل') },
      { value: 'later', label: tr('Pay later', 'ادفع بعدين'), disabled: true },
    ]" />
    <p class="text-sm gui-muted">{{ tr("Selected", "المحدد") }}: <span class="gui-num font-bold">{{ primRadio }}</span><br>
      {{ tr("Tab in, then arrow keys move — that is native radio behaviour.", "ادخل بـTab وبعدين الأسهم بتتنقل — ده سلوك الراديو الأصلي.") }}</p>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-slider'" class="grid max-w-4xl gap-5 p-5 sm:p-6 xl:p-7">
    <GuiSlider v-if="v === 'percent'" v-model="primSlider" :lang="lang" :min="0" :max="100" :step="5"
      :label="tr('Discount percentage', 'نسبة الخصم')" show-value>
      <template #min>0%</template>
      <template #max>100%</template>
    </GuiSlider>
    <GuiSlider v-else v-model="primSlider" :lang="lang" :min="0" :max="15000" :step="500"
      :label="tr('Maximum order total', 'أقصى إجمالي طلب')" show-value>
      <template #min>{{ tr("EGP 0", "٠ ج.م") }}</template>
      <template #max>{{ tr("EGP 15,000", "١٥٬٠٠٠ ج.م") }}</template>
    </GuiSlider>
    <p class="text-sm gui-muted">{{ tr("Arrow keys nudge by the step; the value is formatted for the language.", "الأسهم بتحرّك بالخطوة، والقيمة بتتنسق حسب اللغة.") }}</p>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-toggle'" class="flex flex-wrap items-center gap-3 p-4 sm:p-5">
    <GuiToggle v-model="primToggle"
      :variant="v === 'default' ? 'default' : 'outline'"
      :size="v === 'small' ? 'sm' : 'md'">
      <Bold :size="15" aria-hidden="true" />{{ tr("Bold", "عريض") }}
    </GuiToggle>
    <GuiToggle :model-value="false" disabled>{{ tr("Disabled", "معطّل") }}</GuiToggle>
    <span class="text-sm gui-muted">aria-pressed: <span class="gui-num">{{ primToggle }}</span></span>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-toggle-group'" class="grid gap-5 p-5 sm:p-6 xl:p-7">
    <div v-if="v === 'multiple'" class="grid gap-2">
      <p class="text-sm font-bold">{{ tr("Working days (multiple)", "أيام الشغل (متعدد)") }}</p>
      <GuiToggleGroup v-model="primToggleDays" type="multiple" :label="tr('Working days', 'أيام الشغل')" :options="[
        { value: 'sat', label: tr('Sat', 'السبت') }, { value: 'sun', label: tr('Sun', 'الأحد') },
        { value: 'mon', label: tr('Mon', 'الاثنين') }, { value: 'tue', label: tr('Tue', 'الثلاثاء') },
        { value: 'wed', label: tr('Wed', 'الأربعاء') }, { value: 'thu', label: tr('Thu', 'الخميس') },
      ]" />
    </div>
    <div v-else class="grid gap-2">
      <p class="text-sm font-bold">{{ tr("View (single)", "العرض (واحد)") }}</p>
      <GuiToggleGroup v-model="primToggleView" :label="tr('View', 'العرض')" :options="[
        { value: 'grid', label: tr('Grid', 'شبكة') }, { value: 'list', label: tr('List', 'قائمة') },
      ]" />
    </div>
    <p v-if="v === 'multiple'" class="text-sm gui-muted">{{ tr("Selected days", "الأيام المحددة") }}: <span class="gui-num">{{ primToggleDays.join(", ") || "—" }}</span></p>
    <p v-else class="text-sm gui-muted">{{ tr("Selected view", "العرض المحدد") }}: <span class="gui-num">{{ primToggleView }}</span></p>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-breadcrumb'" class="grid gap-4 p-5 sm:p-6 xl:p-7">
    <GuiBreadcrumb v-if="v === 'short'" :lang="lang" :items="[
      { label: tr('Home', 'الرئيسية'), href: '#/' },
      { label: tr('Orders', 'الطلبات'), href: '#/catalog?cat=core' },
      { label: 'ORD-1042' },
    ]" />
    <GuiBreadcrumb v-else :lang="lang" :items="[
      { label: tr('Settings', 'الإعدادات'), href: '#/docs' },
      { label: '…' },
      { label: tr('Team', 'الفريق'), href: '#/catalog' },
      { label: tr('Permissions', 'الصلاحيات') },
    ]" />
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-pagination'" class="grid gap-4 p-5 sm:p-6 xl:p-7">
    <GuiPagination v-model="primPage" :total-pages="v === 'few' ? 5 : 12" :disabled="v === 'disabled'" :lang="lang" />
    <p class="text-sm gui-muted">{{ tr("Page", "صفحة") }} <span class="gui-num font-bold">{{ primPage }}</span> {{ v === 'few' ? tr("of 5 — every page fits, no ellipsis.", "من ٥ — كل الصفحات ظاهرة من غير اختصار.") : tr("of 12 — try the first and last pages to see the ellipsis move.", "من ١٢ — جرّب أول وآخر صفحة وشوف الاختصار بيتحرك.") }}</p>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-tooltip'" class="flex flex-wrap items-center gap-4 p-5 sm:p-6 xl:p-7">
    <GuiTooltip v-if="v === 'top'" :text="tr('Copy order number', 'نسخ رقم الطلب')" side="top">
      <GuiIconButton :label="tr('Copy', 'نسخ')" @click="notify('ORD-1042')"><Copy :size="17" aria-hidden="true" /></GuiIconButton>
    </GuiTooltip>
    <GuiTooltip v-else :text="tr('Notifications: 3 unread', 'الإشعارات: ٣ غير مقروءة')" side="bottom">
      <GuiIconButton :label="tr('Notifications', 'الإشعارات')"><Bell :size="17" aria-hidden="true" /></GuiIconButton>
    </GuiTooltip>
    <span class="text-sm gui-muted">{{ tr("Hover, Tab to it, or tap on touch. Escape hides it.", "مرّر، أو روح له بـTab، أو دوس على اللمس. وEsc بيخفيه.") }}</span>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-popover'" class="grid justify-items-start gap-3 p-5 sm:p-6 xl:p-7">
    <GuiPopover v-model:open="primPopover" :align="popoverAlign" :label="tr('Quick filter', 'فلترة سريعة')">
      <template #trigger><GuiButton variant="ghost">{{ tr("Quick filter", "فلترة سريعة") }}</GuiButton></template>
      <template #default="{ close }">
        <div class="grid gap-3">
          <p class="font-extrabold">{{ tr("Show only", "اعرض بس") }}</p>
          <GuiCheckbox :model-value="true" :label="tr('Paid orders', 'الطلبات المدفوعة')" />
          <GuiCheckbox :model-value="false" :label="tr('Orders over EGP 1,000', 'طلبات فوق ١٬٠٠٠ ج.م')" />
          <div class="flex justify-end gap-2">
            <GuiButton size="sm" variant="ghost" @click="close">{{ tr("Cancel", "إلغاء") }}</GuiButton>
            <GuiButton size="sm" @click="close(); notify(tr('Filter applied', 'الفلتر اتطبق'))">{{ tr("Apply", "طبّق") }}</GuiButton>
          </div>
        </div>
      </template>
    </GuiPopover>
    <p class="text-sm gui-muted">{{ v === 'center' ? tr("The panel centres on the trigger.", "اللوحة بتتوسّط الزرار.") : v === 'end' ? tr("The panel hugs the end edge of the trigger.", "اللوحة بتلزق في حافة نهاية الزرار.") : tr("The panel hugs the start edge of the trigger.", "اللوحة بتلزق في حافة بداية الزرار.") }} {{ tr("Focus moves inside; Escape or an outside click closes and returns focus.", "التركيز بيدخل جوه؛ وEsc أو ضغطة بره بيقفلوا ويرجعوا التركيز.") }}</p>
  </GuiCard>

  <div v-else-if="id === 'gui-collapsible'" class="grid max-w-4xl gap-4">
    <GuiCollapsible v-model:open="primCollapsible" :disabled="v === 'disabled'" :title="tr('Shipping details', 'تفاصيل الشحن')">
      {{ tr("Cairo and Giza: next day. Alexandria: 2 days. Upper Egypt: 3–4 days. Cash on delivery everywhere.",
            "القاهرة والجيزة: تاني يوم. الإسكندرية: يومين. الصعيد: ٣–٤ أيام. والدفع عند الاستلام في كل حتة.") }}
    </GuiCollapsible>
    <GuiCollapsible :title="tr('Returns', 'المرتجعات')">
      {{ tr("14 days, unused, with the invoice. Refund to the original payment method.",
            "١٤ يوم، غير مستخدم، مع الفاتورة. والفلوس بترجع لنفس وسيلة الدفع.") }}
    </GuiCollapsible>
  </div>

  <GuiTable v-else-if="id === 'gui-table'" :caption="tr('Latest orders — a simple semantic table', 'آخر الطلبات — جدول دلالي بسيط')">
    <GuiTableHeader>
      <GuiTableRow>
        <GuiTableHead>{{ tr("Order", "الطلب") }}</GuiTableHead>
        <GuiTableHead>{{ tr("Customer", "العميل") }}</GuiTableHead>
        <GuiTableHead>{{ tr("Status", "الحالة") }}</GuiTableHead>
        <GuiTableHead numeric>{{ tr("Total", "الإجمالي") }}</GuiTableHead>
      </GuiTableRow>
    </GuiTableHeader>
    <GuiTableBody>
      <GuiTableRow>
        <GuiTableCell><span class="gui-num">ORD-1042</span></GuiTableCell>
        <GuiTableCell>{{ tr("Ahmed El-Shazly", "أحمد الشاذلي") }}</GuiTableCell>
        <GuiTableCell><GuiBadge variant="success" dot>{{ tr("Paid", "مدفوع") }}</GuiBadge></GuiTableCell>
        <GuiTableCell numeric>{{ tr("EGP 4,850", "٤٬٨٥٠ ج.م") }}</GuiTableCell>
      </GuiTableRow>
      <GuiTableRow :selected="v === 'full'">
        <GuiTableCell><span class="gui-num">ORD-1041</span></GuiTableCell>
        <GuiTableCell>{{ tr("Sara Mahmoud", "سارة محمود") }}</GuiTableCell>
        <GuiTableCell><GuiBadge variant="warning" dot>{{ tr("Pending", "قيد الانتظار") }}</GuiBadge></GuiTableCell>
        <GuiTableCell numeric>{{ tr("EGP 1,290", "١٬٢٩٠ ج.م") }}</GuiTableCell>
      </GuiTableRow>
      <GuiTableRow>
        <GuiTableCell><span class="gui-num">ORD-1040</span></GuiTableCell>
        <GuiTableCell>{{ tr("Mahmoud Abdel Rahman", "محمود عبد الرحمن") }}</GuiTableCell>
        <GuiTableCell><GuiBadge variant="info" dot>{{ tr("Processing", "قيد التنفيذ") }}</GuiBadge></GuiTableCell>
        <GuiTableCell numeric>{{ tr("EGP 12,750", "١٢٬٧٥٠ ج.م") }}</GuiTableCell>
      </GuiTableRow>
    </GuiTableBody>
    <GuiTableFooter v-if="v === 'full'">
      <GuiTableRow>
        <GuiTableCell colspan="3">{{ tr("Total", "المجموع") }}</GuiTableCell>
        <GuiTableCell numeric>{{ tr("EGP 18,890", "١٨٬٨٩٠ ج.م") }}</GuiTableCell>
      </GuiTableRow>
    </GuiTableFooter>
  </GuiTable>

  <div v-else-if="id === 'gui-aspect-ratio'" class="grid max-w-md gap-4 [&>*]:min-w-0">
    <div v-if="v === 'video'" class="grid gap-2">
      <GuiAspectRatio ratio="16/9">
        <div class="grid place-items-center text-sm font-bold" style="background: var(--gui-brand-soft); color: var(--gui-brand-strong)">16 / 9</div>
      </GuiAspectRatio>
      <p class="text-sm gui-muted">{{ tr("Video / banner", "فيديو / بانر") }}</p>
    </div>
    <div v-else-if="v === 'photo'" class="grid gap-2">
      <GuiAspectRatio ratio="4/3">
        <div class="grid place-items-center text-sm font-bold" style="background: var(--gui-accent-soft); color: var(--gui-accent-strong)">4 / 3</div>
      </GuiAspectRatio>
      <p class="text-sm gui-muted">{{ tr("Product photo", "صورة منتج") }}</p>
    </div>
    <div v-else class="grid gap-2">
      <GuiAspectRatio :ratio="1">
        <div class="grid place-items-center text-sm font-bold" style="background: var(--gui-info-soft); color: var(--gui-info)">1 / 1</div>
      </GuiAspectRatio>
      <p class="text-sm gui-muted">{{ tr("Avatar / thumbnail", "أفاتار / مصغّرة") }}</p>
    </div>
  </div>

  <div v-else-if="id === 'gui-scroll-area'" class="grid max-w-2xl gap-4 [&>*]:min-w-0">
    <GuiCard v-if="v !== 'horizontal'" class="grid gap-3 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ v === 'both' ? tr("Both directions", "اتجاهين") : tr("Vertical", "رأسي") }}</p>
      <GuiScrollArea :orientation="scrollOrientation" max-height="11rem" :label="tr('Recent activity', 'آخر النشاط')">
        <ul :class="v === 'both' ? 'grid min-w-[36rem] gap-1 pe-2 text-sm' : 'grid gap-1 pe-2 text-sm'">
          <li v-for="n in 12" :key="n" class="rounded-lg px-3 py-2" style="background: var(--gui-surface-2)">
            {{ tr(`Order ORD-${1042 - n} updated`, `طلب ORD-${1042 - n} اتحدّث`) }}
          </li>
        </ul>
      </GuiScrollArea>
    </GuiCard>
    <GuiCard v-else class="grid content-start gap-3 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("Horizontal", "أفقي") }}</p>
      <GuiScrollArea orientation="horizontal" :label="tr('Categories', 'التصنيفات')">
        <div class="flex gap-2 pb-2">
          <GuiBadge v-for="c in ['إلكترونيات','ملابس','أحذية','إكسسوارات','منزل','جمال','رياضة','أطفال']" :key="c" variant="secondary">{{ c }}</GuiBadge>
        </div>
      </GuiScrollArea>
      <p class="text-sm gui-muted">{{ tr("Tab into the area, then scroll with the keyboard.", "ادخل للمنطقة بـTab وبعدين مرّر بالكيبورد.") }}</p>
    </GuiCard>
  </div>

  <GuiCard v-else-if="id === 'gui-input-otp'" class="grid justify-items-start gap-3 p-5 sm:p-6 xl:p-7">
    <GuiInputOtp v-model="primOtp" :length="v === 'four' ? 4 : 6" :invalid="v === 'invalid'" :lang="lang"
      :label="tr('Verification code', 'كود التحقق')"
      @complete="(code) => notify(tr(`Code complete: ${code}`, `الكود اكتمل: ${code}`))" />
    <p class="text-sm gui-muted">
      {{ tr("Paste a whole code, or type Arabic-Indic digits — they convert. Code so far:", "الصق كود كامل، أو اكتب أرقام عربية — بتتحول. الكود لحد دلوقتي:") }}
      <span class="gui-num font-bold">{{ primOtp || "—" }}</span>
    </p>
  </GuiCard>

  <div v-else-if="id === 'gui-carousel'" class="mx-auto w-full max-w-3xl">
    <GuiCarousel v-model="primSlide" :items="carouselSlides" :lang="lang"
      :label="tr('Today at a glance', 'النهارده في لمحة')">
      <template #default="{ item }">
        <GuiCard class="grid gap-2 p-6 text-center sm:p-8">
          <p class="gui-eyebrow">{{ item.title }}</p>
          <p class="text-3xl font-extrabold">{{ item.value }}</p>
          <p class="text-sm gui-muted">{{ item.hint }}</p>
        </GuiCard>
      </template>
    </GuiCarousel>
  </div>

  <GuiCard v-else-if="id === 'gui-aliases'" class="flex flex-wrap items-center gap-3 p-5 sm:p-6 xl:p-7">
    <span class="w-full text-sm gui-muted">
      {{ v === 'sheet' ? tr("Sheet is GuiDrawer under a familiar name — a slide-over from the edge.", "Sheet هي GuiDrawer باسم مألوف — لوحة منزلقة من الحافة.")
        : v === 'dropdown' ? tr("DropdownMenu is GuiDropdown under a familiar name — a keyboard menu.", "DropdownMenu هي GuiDropdown باسم مألوف — قائمة بالكيبورد.")
        : tr("Dialog is GuiModal under a familiar name — a centred dialog with trapped focus.", "Dialog هي GuiModal باسم مألوف — حوار في النص بتركيز محبوس.") }}
    </span>
    <GuiButton v-if="v === 'dialog'" variant="soft" @click="aliasDialog = true">Dialog</GuiButton>
    <GuiButton v-else-if="v === 'sheet'" variant="soft" @click="aliasSheet = true">Sheet</GuiButton>
    <DropdownMenu v-else align="start" :label="tr('Menu', 'القائمة')">
      <template #trigger><GuiButton variant="ghost">DropdownMenu</GuiButton></template>
      <template #default="{ close }">
        <GuiMenuItem @click="close(); notify(tr('Edit', 'تعديل'))">{{ tr("Edit", "تعديل") }}</GuiMenuItem>
        <GuiMenuItem danger @click="close(); notify(tr('Deleted', 'اتحذف'))">{{ tr("Delete", "حذف") }}</GuiMenuItem>
      </template>
    </DropdownMenu>
    <Dialog :open="aliasDialog" :lang="lang" :title="tr('Dialog = GuiModal', 'Dialog هي GuiModal')"
      :description="tr('Same component, familiar name, GridUI API.', 'نفس المكوّن، اسم مألوف، وAPI بتاعة GridUI.')"
      @close="aliasDialog = false">
      <p class="text-sm gui-muted">{{ tr("Focus trap, Escape and focus return all included.", "حبس التركيز وEsc ورجوع التركيز كلهم موجودين.") }}</p>
      <template #footer>
        <GuiButton @click="aliasDialog = false">{{ tr("Got it", "تمام") }}</GuiButton>
      </template>
    </Dialog>
    <Sheet :open="aliasSheet" :lang="lang" :label="tr('Sheet = GuiDrawer', 'Sheet هي GuiDrawer')" @close="aliasSheet = false">
      <div class="grid gap-3 p-5">
        <h3 class="text-base font-bold">Sheet = GuiDrawer</h3>
        <p class="text-sm gui-muted">{{ tr("Slides from the inline-end edge in both languages.", "بينزلق من حافة النهاية في اللغتين.") }}</p>
        <div><GuiButton size="sm" @click="aliasSheet = false">{{ tr("Close", "اقفل") }}</GuiButton></div>
      </div>
    </Sheet>
  </GuiCard>

  <!-- ================= core blocks ================= -->
  <div v-else-if="id === 'resource-table'" class="grid gap-4">
    <div class="flex flex-wrap items-center gap-2" role="group" :aria-label="tr('Table state', 'حالة الجدول')">
      <button v-for="s in (['ready', 'loading', 'empty', 'error'] as const)" :key="s" type="button"
        class="gui-chip" :data-active="tableState === s" :aria-pressed="tableState === s" @click="tableState = s">
        {{ { ready: tr("Ready", "جاهز"), loading: tr("Loading", "تحميل"), empty: tr("Empty", "فاضي"), error: tr("Error", "خطأ") }[s] }}
      </button>
      <span class="ms-auto text-sm gui-muted">{{ tr("Click a row to open its drawer.", "دوس على صف عشان تفتح الدرج بتاعه.") }}</span>
    </div>
    <ResourceTable v-model:selected="selected" :lang="lang" :variant="resourceVariant" :state="tableState"
      :page-size="v === 'cards' ? 3 : v === 'compact' ? 4 : undefined"
      @row-click="(r) => { drawerRow = r as OrderRow; drawerOpen = true; }"
      @retry="tableState = 'ready'" />
    <BulkActions :lang="lang" variant="inline" :count="selected.length" @clear="selected = []" />
    <RowDrawer v-model:open="drawerOpen" :lang="lang" :row="drawerRow">
      <template #trigger><span /></template>
    </RowDrawer>
  </div>

  <AppSuite v-else-if="id === 'form-register'" kind="register" :lang="lang" :state="appState" />
  <AppSuite v-else-if="id === 'form-login'" kind="login" :lang="lang" :state="appState" />
  <AppSuite v-else-if="id === 'form-multi-step'" kind="multi-step" :lang="lang" :state="appState" />
  <AppSuite v-else-if="id === 'form-upload'" kind="upload" :lang="lang" :state="appState" />
  <AppSuite v-else-if="id === 'form-payment'" kind="payment" :lang="lang" :state="appState" />
  <AppSuite v-else-if="id === 'form-settings'" kind="settings-form" :lang="lang" :state="appState" />
  <AppSuite v-else-if="id === 'dashboard-overview'" kind="dashboard" :lang="lang" :state="appState" />
  <AppSuite v-else-if="id === 'reports-overview'" kind="reports" :lang="lang" :state="appState" />
  <AppSuite v-else-if="id === 'settings-overview'" kind="settings" :lang="lang" :state="appState" />
  <TableSuite v-else-if="id === 'table-orders'" kind="orders" :lang="lang" :state="asyncState" />
  <TableSuite v-else-if="id === 'table-employees'" kind="employees" :lang="lang" :state="asyncState" />
  <TableSuite v-else-if="id === 'table-products'" kind="products" :lang="lang" :state="asyncState" />
  <TableSuite v-else-if="id === 'table-finance'" kind="finance" :lang="lang" :state="asyncState" />
  <TableSuite v-else-if="id === 'table-editable'" kind="editable" :lang="lang" :state="asyncState" />
  <TableSuite v-else-if="id === 'table-tree'" kind="tree" :lang="lang" :state="asyncState" />

  <div v-else-if="id === 'filter-bar'" :class="v === 'sidebar' ? 'max-w-sm' : ''">
    <GuiCard class="grid gap-3 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("Filters", "الفلاتر") }} — {{ selectedVariant ? tr(selectedVariant.en, selectedVariant.ar) : "" }}</p>
      <FilterBar v-model="filters" :lang="lang" :variant="filterVariant" :result-count="23" />
    </GuiCard>
  </div>

  <GuiCard v-else-if="id === 'saved-views'" class="grid gap-4 p-4 sm:p-5">
    <SavedViews :lang="lang" :dirty="v === 'dirty'" @select="onViewSelect" />
    <p class="text-sm gui-muted">{{ tr("Create, rename, duplicate, pin, set default, delete with undo.", "إنشاء وتسمية ونسخ وتثبيت وافتراضي وحذف مع تراجع.") }}</p>
  </GuiCard>

  <div v-else-if="id === 'bulk-actions'" class="grid gap-4">
    <GuiCard class="grid gap-3 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ selectedVariant ? tr(selectedVariant.en, selectedVariant.ar) : "" }}</p>
      <BulkActions :lang="lang" :variant="bulkVariant" :count="4" />
    </GuiCard>
    <p class="text-sm gui-muted">{{ tr("Select rows on the ResourceTable page to see it over a real table.", "حدد صفوف في صفحة جدول الموارد عشان تشوفها فوق جدول حقيقي.") }}</p>
  </div>

  <GuiCard v-else-if="id === 'row-drawer'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <p class="text-sm gui-muted">
      {{ tr("Status editing, payment collection, delivery info, line items and an activity tab.", "تعديل الحالة وتحصيل الدفع والتوصيل والبنود وتبويب نشاط.") }}
      <span class="font-semibold" style="color: var(--ink)">
        {{ (v === 'order-1041' ? DEMO_ORDERS[1] : DEMO_ORDERS[0]).customer }}
      </span>
    </p>
    <GuiButton variant="soft" @click="drawerOpen = true">
      {{ v === 'order-1041' ? tr("Open order ORD-1041", "افتح طلب ORD-1041") : tr("Open order ORD-1042", "افتح طلب ORD-1042") }}
    </GuiButton>
    <RowDrawer v-model:open="drawerOpen" :lang="lang"
      :row="v === 'order-1041' ? DEMO_ORDERS[1] : DEMO_ORDERS[0]">
      <template #trigger><span /></template>
    </RowDrawer>
  </GuiCard>

  <div v-else-if="id === 'resource-form'" class="grid gap-2">
    <p class="gui-eyebrow">{{ tr("Form", "النموذج") }} — {{ selectedVariant ? tr(selectedVariant.en, selectedVariant.ar) : "" }}</p>
    <ResourceForm :lang="lang" :variant="formVariant" />
  </div>

  <GuiCard v-else-if="id === 'async-select'" class="grid max-w-4xl gap-3 p-5 sm:p-6 xl:p-7">
    <AsyncSelect v-if="v === 'multiple'" v-model="customer" :lang="lang" multiple allow-create
      :label="tr('Customers (async, multi)', 'العملاء (بحثي، متعدد)')"
      :hint="tr('Type خطأ to see the error state.', 'اكتب «خطأ» عشان تشوف حالة الخطأ.')" />
    <AsyncSelect v-else-if="v === 'single'" v-model="customer" :lang="lang"
      :label="tr('Customer (async, single)', 'العميل (بحثي، واحد)')" />
    <AsyncSelect v-else v-model="customer" :lang="lang"
      :label="tr('Customer', 'العميل')"
      :error="tr('Could not load customers — try again.', 'معرفناش نحمّل العملاء — حاول تاني.')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'date-range'" class="grid items-start gap-5 p-5 sm:p-6 xl:grid-cols-2 xl:p-7 [&>*]:min-w-0">
    <DateRange :lang="lang" :disabled="v === 'disabled'" :label="tr('Order date', 'تاريخ الطلب')" />
    <DateRangeSummary v-if="v === 'with-summary'" :lang="lang" />
  </GuiCard>

  <GuiCard v-else-if="id === 'money-field'" class="grid max-w-4xl gap-3 p-5 sm:p-6 xl:p-7">
    <MoneyField v-if="v === 'fixed-currency'" v-model="money" :lang="lang" fixed-currency :label="tr('Amount (EGP, fixed)', 'المبلغ (ج.م، ثابتة)')" />
    <MoneyField v-else-if="v === 'compact'" v-model="money" :lang="lang" :show-words="false" :quick-amounts="[]" :label="tr('Amount', 'المبلغ')" />
    <MoneyField v-else v-model="money" :lang="lang" :label="tr('Amount', 'المبلغ')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'phone-field'" class="grid max-w-4xl gap-3 p-5 sm:p-6 xl:p-7">
    <PhoneField v-model="phone" :lang="lang" :actions="v === 'with-actions'"
      :error="v === 'invalid' ? tr('Enter a valid Egyptian mobile number.', 'اكتب رقم موبايل مصري صح.') : undefined"
      :label="tr('Mobile', 'رقم الموبايل')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'error-summary'" class="p-4 sm:p-5">
    <ErrorSummaryDemo v-if="v === 'error'" :lang="lang" />
    <ErrorSummary v-else :lang="lang" variant="success"
      :errors="[{ fieldId: '', label: tr('Form', 'النموذج'), message: tr('Every field passes validation.', 'كل الحقول عدّت التحقق.') }]" />
  </GuiCard>

  <GuiCard v-else-if="id === 'confirm-action'" class="grid max-w-2xl items-start gap-5 p-5 sm:p-6 xl:p-7 [&>*]:min-w-0">
    <ConfirmAction v-if="v === 'dialog'" :lang="lang" type-to-confirm="ORD-1042" require-reason />
    <ConfirmAction v-else :lang="lang" variant="inline" tone="warning"
      :title="tr('Archive this customer?', 'تأرشف العميل دا؟')"
      :confirm-label="tr('Yes, archive', 'أيوه، أرشفه')" />
  </GuiCard>

  <ApprovalCard v-else-if="id === 'approval-card'" :lang="lang" :compact="v === 'compact'" />

  <ActivityTimeline v-else-if="id === 'activity-timeline'" :lang="lang"
    :composer="v === 'composer'" :state="v === 'loading' ? 'loading' : 'ready'" />

  <GuiCard v-else-if="id === 'status-badge'" class="grid gap-5 p-4 sm:p-5">
    <div class="flex flex-wrap items-center gap-3">
      <span class="text-sm font-semibold">{{ tr("Click to change:", "دوس للتغيير:") }}</span>
      <StatusSelect v-model="statusValue" :lang="lang" :variant="statusVariant" />
      <StatusBadge status="shipped" :lang="lang" :variant="statusVariant" pulse />
      <StatusBadge status="paid" :lang="lang" :variant="statusVariant" />
    </div>
    <StatusBadgeShowcase :lang="lang" />
  </GuiCard>

  <div v-else-if="id === 'export-menu'" class="grid gap-4">
    <GuiCard v-if="v === 'menu'" class="flex flex-wrap items-center gap-3 p-4 sm:p-5">
      <span class="text-sm font-semibold">{{ tr("Menu:", "القائمة:") }}</span>
      <ExportMenu :lang="lang" />
      <span class="text-sm gui-muted">{{ tr("Downloads are real files.", "التنزيلات ملفات حقيقية.") }}</span>
    </GuiCard>
    <GuiCard v-else class="grid gap-3 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("Export — panel", "التصدير — لوحة") }}</p>
      <ExportMenu :lang="lang" :variant="exportVariant" />
    </GuiCard>
  </div>

  <!-- ================= extras ================= -->
  <div v-else-if="id === 'stat-card'" class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 xl:gap-5 [&>*]:min-w-0">
    <StatCard :lang="lang" :variant="statVariant" :icon="Banknote"
      :label="tr('Sales today', 'مبيعات النهارده')" :value="tr('EGP 48.5k', '٤٨٫٥ ألف ج.م')" :delta="12"
      :spark="[12, 18, 15, 22, 26, 24, 31]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
    <StatCard :lang="lang" :variant="statVariant" :icon="ShoppingBag" :label="tr('Orders', 'الطلبات')" :value="tr('128', '١٢٨')" :delta="8"
      :spark="[40, 52, 48, 61, 58, 70, 76]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
    <StatCard :lang="lang" :variant="statVariant" :icon="PackageCheck" :label="tr('Delivered', 'تم توصيلها')" :value="tr('96', '٩٦')" :delta="-3"
      :spark="[30, 28, 34, 31, 29, 27, 26]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
    <StatCard :lang="lang" :variant="statVariant" :icon="Users" :label="tr('New customers', 'عملاء جداد')" :value="tr('23', '٢٣')" :delta="20"
      :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
  </div>

  <div v-else-if="id === 'chart'" class="grid max-w-2xl min-w-0 items-start gap-4 [&>*]:min-w-0">
    <GuiCard v-if="v === 'bar'" class="grid content-start gap-3 p-4">
      <h3 class="text-[15px] font-semibold">{{ tr("Orders by day — bar", "الطلبات حسب اليوم — أعمدة") }}</h3>
      <Chart :lang="lang" :type="chartType" :data="[
        { label: tr('Sat', 'السبت'), value: 42 }, { label: tr('Sun', 'الأحد'), value: 58 },
        { label: tr('Mon', 'الاثنين'), value: 51 }, { label: tr('Tue', 'الثلاثاء'), value: 73 },
        { label: tr('Wed', 'الأربعاء'), value: 66 }, { label: tr('Thu', 'الخميس'), value: 89 },
      ]" />
    </GuiCard>
    <GuiCard v-else-if="v === 'line'" class="grid content-start gap-3 p-4">
      <h3 class="text-[15px] font-semibold">{{ tr("Revenue trend — line", "اتجاه الإيرادات — خط") }}</h3>
      <Chart :lang="lang" :type="chartType" :data="[
        { label: tr('Jan', 'يناير'), value: 30 }, { label: tr('Feb', 'فبراير'), value: 44 },
        { label: tr('Mar', 'مارس'), value: 39 }, { label: tr('Apr', 'أبريل'), value: 57 },
        { label: tr('May', 'مايو'), value: 71 },
      ]" />
    </GuiCard>
    <GuiCard v-else class="grid content-start gap-3 p-4">
      <h3 class="text-[15px] font-semibold">{{ tr("Orders by channel — donut", "الطلبات حسب القناة — دونات") }}</h3>
      <Chart :lang="lang" :type="chartType" :height="150" :data="[
        { label: tr('Store', 'المتجر'), value: 52 }, { label: tr('WhatsApp', 'واتساب'), value: 31 },
        { label: tr('Instagram', 'انستجرام'), value: 17 },
      ]" />
    </GuiCard>
  </div>

  <div v-else-if="id === 'calendar'" class="max-w-xl">
    <Calendar v-if="v === 'with-events'" v-model="calDay" :lang="lang" :events="{ [calDay]: 3 }" />
    <Calendar v-else-if="v === 'bounded'" v-model="calDay" :lang="lang"
      :min="calDay" :max="calDay" />
    <Calendar v-else v-model="calDay" :lang="lang" />
  </div>

  <GuiCard v-else-if="id === 'tabs'" class="grid gap-5 p-4 sm:p-5">
    <Tabs :lang="lang" :variant="tabsVariant" :tabs="[
      { id: 'a', label: tr('Overview', 'نظرة عامة') },
      { id: 'b', label: tr('Orders', 'الطلبات'), badge: 12 },
      { id: 'c', label: tr('Settings', 'الإعدادات') },
    ]">
      <template #tab-a><p class="text-sm gui-muted">{{ tr("Overview content.", "محتوى النظرة العامة.") }}</p></template>
      <template #tab-b><p class="text-sm gui-muted">{{ tr("12 orders waiting.", "١٢ طلب مستنيين.") }}</p></template>
      <template #tab-c><p class="text-sm gui-muted">{{ tr("Settings content.", "محتوى الإعدادات.") }}</p></template>
    </Tabs>
  </GuiCard>

  <GuiCard v-else-if="id === 'accordion'" class="max-w-5xl p-5 sm:p-6 xl:p-7">
    <Accordion :key="v" :lang="lang" :multiple="v === 'multiple'"
      :default-open="v === 'multiple' ? [0, 1] : [0]" :items="[
      { title: tr('How does shipping work?', 'الشحن بيشتغل إزاي؟'), body: tr('Orders ship within 24 hours.', 'الطلبات بتتشحن خلال ٢٤ ساعة.') },
      { title: tr('Can I pay on delivery?', 'ينفع أدفع عند الاستلام؟'), body: tr('Yes, cash or card.', 'أيوه، كاش أو كارت.') },
      { title: tr('What about returns?', 'والمرتجعات؟'), body: tr('14 days, unused, with the invoice.', '١٤ يوم، غير مستخدم، مع الفاتورة.') },
    ]" />
  </GuiCard>

  <GuiCard v-else-if="id === 'avatar'" class="grid gap-4 p-4 sm:p-5">
    <div v-if="v === 'single'" class="flex flex-wrap items-center gap-4">
      <Avatar name="سارة محمود" :size="52" />
      <Avatar name="Ahmed Samy" :size="44" />
      <Avatar name="نورهان خالد" :size="36" />
    </div>
    <div v-else-if="v === 'no-ring'" class="flex flex-wrap items-center gap-4">
      <Avatar name="سارة محمود" :size="52" :ring="false" />
      <Avatar name="Ahmed Samy" :size="44" :ring="false" />
      <Avatar name="نورهان خالد" :size="36" :ring="false" />
    </div>
    <div v-else class="flex items-center gap-3">
      <AvatarStack :lang="lang" :names="team" />
      <span class="text-sm gui-muted">{{ tr("6 people on this order", "٦ أشخاص على الطلب دا") }}</span>
    </div>
  </GuiCard>

  <GuiCard v-else-if="id === 'progress'" class="grid max-w-4xl gap-6 p-5 sm:p-6 xl:p-7">
    <div v-if="v === 'ring'" class="flex flex-wrap items-center gap-6">
      <ProgressRing :lang="lang" :value="72" :label="tr('Goal', 'الهدف')" />
      <ProgressRing :lang="lang" :value="34" :label="tr('Stock', 'المخزون')" />
    </div>
    <template v-else>
      <ProgressBar :lang="lang" :value="72" :label="tr('Monthly goal', 'هدف الشهر')" />
      <ProgressBar :lang="lang" :value="45" :label="tr('Orders shipped', 'طلبات اتشحنت')" />
    </template>
  </GuiCard>

  <GuiCard v-else-if="id === 'stepper'" class="grid gap-6 p-4 sm:p-5">
    <Stepper v-model="step" :lang="lang" :orientation="stepperOrientation" :steps="[
      { label: tr('Cart', 'السلة') }, { label: tr('Delivery', 'التوصيل') },
      { label: tr('Payment', 'الدفع') }, { label: tr('Done', 'تم') },
    ]" />
    <div class="flex gap-2">
      <GuiButton size="sm" variant="ghost" :disabled="step === 0" @click="step--">{{ tr("Back", "رجوع") }}</GuiButton>
      <GuiButton size="sm" :disabled="step === 3" @click="step++">{{ tr("Next", "التالي") }}</GuiButton>
    </div>
  </GuiCard>

  <GuiCard v-else-if="id === 'toast'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <p class="text-sm gui-muted">{{ v === 'error' ? tr("Error kind: announced as an alert, red edge.", "نوع الخطأ: بيُعلن كتنبيه، بحافة حمرا.") : v === 'info' ? tr("Info kind: blue edge for news.", "نوع المعلومة: حافة زرقا للأخبار.") : tr("Success kind: green edge. The site-wide toasts come from useToast + ToastViewport — this button uses them.", "نوع النجاح: حافة خضرا. وتنبيهات الموقع كله من useToast وToastViewport — الزرار دا بيستخدمهم.") }}</p>
    <GuiButton variant="soft" @click="notify(
      v === 'error' ? tr('Payment failed', 'الدفع فشل') : v === 'info' ? tr('New order arrived', 'وصل طلب جديد') : tr('Order saved', 'الطلب اتحفظ'),
      toastKind)">
      {{ tr("Show toast", "اعرض تنبيه") }} — {{ selectedVariant ? tr(selectedVariant.en, selectedVariant.ar) : "" }}
    </GuiButton>
  </GuiCard>

  <Kanban v-else-if="id === 'kanban'" v-model="kanban" :lang="lang" />

  <div v-else-if="id === 'chat'" class="max-w-3xl">
    <Chat v-model="chat" :lang="lang" title="أحمد الشاذلي"
      :subtitle="tr('Customer · ORD-1042', 'عميل · ORD-1042')"
      :typing="v === 'typing'"
      :quick-replies="v === 'quick-replies' ? [tr('On its way', 'في الطريق'), tr('Thanks!', 'شكرًا ليك!'), tr('Call me', 'كلّمني')] : []" />
  </div>

  <GuiCard v-else-if="id === 'command-palette'" class="grid max-w-4xl gap-3 p-5 sm:p-6 xl:p-7">
    <p class="text-sm gui-muted">{{ v === 'navigation' ? tr("Navigation commands only. Press Ctrl/⌘+K or use the search box.", "أوامر تنقّل بس. دوس Ctrl/⌘+K أو استخدم خانة البحث.") : v === 'actions' ? tr("Action commands only. Press Ctrl/⌘+K or use the search box.", "أوامر إجراءات بس. دوس Ctrl/⌘+K أو استخدم خانة البحث.") : tr("All commands, grouped. Press Ctrl/⌘+K anywhere on this site, or use the search box.", "كل الأوامر مجمعة. دوس Ctrl/⌘+K في أي مكان في الموقع، أو استخدم خانة البحث.") }}</p>
    <CommandPalette v-model:open="paletteOpen" :lang="lang" :commands="commands" />
  </GuiCard>

  <Pricing v-else-if="id === 'pricing'" :lang="lang" @choose="(p) => notify(p.name)"
    :plans="v === 'two-plans' ? pricingPlans.slice(0, 2) : pricingPlans" />

  <div v-else-if="id === 'extras-empty-state'" class="grid max-w-xl gap-4 [&>*]:min-w-0">
    <GuiCard class="p-2">
      <ExtrasEmptyState :lang="lang" :variant="extrasEmptyVariant">
        <template v-if="v === 'search'" #action>
          <GuiButton size="sm" variant="soft">{{ tr("Clear filters", "امسح الفلاتر") }}</GuiButton>
        </template>
      </ExtrasEmptyState>
    </GuiCard>
  </div>

  <GuiCard v-else-if="id === 'skeleton'" class="grid max-w-2xl gap-3 p-4 sm:p-5">
    <p class="gui-eyebrow" dir="ltr">{{ v }}</p>
    <Skeleton :lang="lang" :variant="skeletonVariant" :rows="3" />
  </GuiCard>

  <GuiCard v-else class="p-5 text-sm gui-muted">
    {{ tr("No live preview for this component yet.", "لسه مفيش معاينة حية للمكوّن دا.") }}
  </GuiCard>
  </div>
</template>
