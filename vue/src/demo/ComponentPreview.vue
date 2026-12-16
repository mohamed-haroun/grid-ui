<script setup lang="ts">
/**
 * Live preview for one catalog component (#/components/<id>).
 * Every demo that used to live in the single-page App.vue lives here,
 * reorganised per component so each page shows the real thing working.
 */
import { computed, ref, watch } from "vue";
import {
  Banknote, Bell, PackageCheck, Plus, Settings, ShoppingBag, Users,
} from "lucide-vue-next";
import {
  Accordion, ActivityTimeline, ApprovalCard, AsyncBoundary, AsyncSelect,
  Avatar, AvatarStack, BulkActions, Calendar, Chart, Chat, CommandPalette,
  ConfirmAction, DateRange, DateRangeSummary, EmptyState, ErrorState,
  ErrorSummaryDemo, ExportMenu, ExtrasEmptyState, FilterBar, GuiAvatar,
  GuiAvatarStack, GuiButton, GuiCard, GuiCheckbox, GuiDrawer, GuiDropdown,
  GuiField, GuiIconButton, GuiInput, GuiMenuItem, GuiModal, GuiProgressBar,
  GuiRoot, GuiSelect, GuiSpinner, GuiSwitch, GuiTextarea, Kanban,
  LoadingState, MoneyField, PhoneField, Pricing, ProgressBar, ProgressRing,
  ResourceForm, ResourceTable, RowDrawer, SavedViews, SegmentedControl,
  Skeleton, StatCard, StatusBadge, StatusBadgeShowcase, StatusSelect,
  Stepper, TableSuite, AppSuite, Tabs, ToastStack,
  DEMO_ORDERS, useToasts,
  type ChatMessage, type FilterState, type KanbanColumn, type Lang,
  type OrderRow, type SavedView,
} from "../index";

const props = defineProps<{ id: string; lang: Lang }>();
const emit = defineEmits<{ notify: [title: string] }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);
const notify = (title: string) => emit("notify", title);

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
const phone = ref("01001234567");
const customer = ref<string | string[] | null>(null);
const step = ref(1);
const calDay = ref(new Date().toISOString().slice(0, 10));
const paletteOpen = ref(false);
const primSwitch = ref(true);
const primCheck = ref(true);
const primSeg = ref("week");
const primModal = ref(false);
const primDrawer = ref(false);
const primName = ref("");
const boundaryState = ref<"ready" | "loading" | "empty" | "error">("ready");
const statusValue = ref<"pending" | "processing" | "approved" | "rejected" | "archived">("pending");
const { toasts: stackToasts, push: pushStack, dismiss: dismissStack } = useToasts();

const kanbanSeed = (): KanbanColumn[] => [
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
const commands = computed(() => [
  { id: "orders", label: tr("Go to orders", "روح للطلبات"), group: tr("Navigate", "تنقّل"), icon: ShoppingBag, run: () => notify(tr("Orders", "الطلبات")) },
  { id: "customers", label: tr("Go to customers", "روح للعملاء"), group: tr("Navigate", "تنقّل"), icon: Users, run: () => notify(tr("Customers", "العملاء")) },
  { id: "new", label: tr("New order", "طلب جديد"), group: tr("Actions", "إجراءات"), hint: "N", run: () => notify(tr("New order", "طلب جديد")) },
  { id: "export", label: tr("Export CSV", "صدّر CSV"), group: tr("Actions", "إجراءات"), run: () => notify("CSV") },
]);
function onViewSelect(v: SavedView) {
  if (v.filters) filters.value = { ...filters.value, ...v.filters };
  notify(v.name);
}
const team = ["سارة محمود", "كريم سامي", "نورهان خالد", "عمر فاروق", "ريم أشرف", "منى حسان"];
</script>

<template>
  <!-- ================= primitives ================= -->
  <GuiCard v-if="id === 'gui-root'" class="grid gap-3 p-4 sm:p-5">
    <GuiRoot lang="ar"><p class="text-sm">جزء عربي RTL جوه الصفحة — <span class="gui-num">ORD-1042</span> · ٤٨٥٠ ج.م</p></GuiRoot>
    <GuiRoot lang="en"><p class="text-sm">An English LTR island inside the page — <span class="gui-num">ORD-1042</span> · EGP 4,850</p></GuiRoot>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-button'" class="grid gap-4 p-4 sm:p-5">
    <div class="flex flex-wrap items-center gap-2">
      <GuiButton>{{ tr("Primary", "أساسي") }}</GuiButton>
      <GuiButton variant="accent">{{ tr("Accent", "مميّز") }}</GuiButton>
      <GuiButton variant="soft">{{ tr("Soft", "خفيف") }}</GuiButton>
      <GuiButton variant="ghost">{{ tr("Ghost", "شفاف") }}</GuiButton>
      <GuiButton variant="danger-soft">{{ tr("Danger", "خطر") }}</GuiButton>
      <GuiButton variant="quiet">{{ tr("Quiet", "هادي") }}</GuiButton>
      <GuiButton loading>{{ tr("Saving…", "بيتحفظ…") }}</GuiButton>
      <GuiButton disabled>{{ tr("Disabled", "معطّل") }}</GuiButton>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <GuiButton size="sm"><Plus :size="15" aria-hidden="true" />{{ tr("Small", "صغير") }}</GuiButton>
      <GuiButton>{{ tr("Default size", "المقاس الافتراضي") }}</GuiButton>
      <GuiButton size="lg">{{ tr("Large", "كبير") }}</GuiButton>
    </div>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-icon-button'" class="flex flex-wrap items-center gap-2 p-4 sm:p-5">
    <GuiIconButton :label="tr('Notifications', 'الإشعارات')" @click="notify(tr('Notifications', 'الإشعارات'))"><Bell :size="18" aria-hidden="true" /></GuiIconButton>
    <GuiIconButton :label="tr('Settings', 'الإعدادات')" @click="notify(tr('Settings', 'الإعدادات'))"><Settings :size="18" aria-hidden="true" /></GuiIconButton>
    <GuiIconButton :label="tr('Add', 'إضافة')" @click="notify(tr('Add', 'إضافة'))"><Plus :size="18" aria-hidden="true" /></GuiIconButton>
  </GuiCard>

  <div v-else-if="id === 'gui-card'" class="grid gap-4 sm:grid-cols-2 xl:gap-6 [&>*]:min-w-0">
    <GuiCard class="grid content-start gap-2 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("Card", "بطاقة") }}</p>
      <p class="text-sm gui-muted">{{ tr("A plain surface. Padding and content are yours.", "سطح بسيط. الحشو والمحتوى عليك.") }}</p>
    </GuiCard>
    <GuiCard class="grid content-start gap-2 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("With actions", "مع إجراءات") }}</p>
      <p class="text-sm gui-muted">{{ tr("Borders and corners follow the active theme.", "الحدود والزوايا بتتبع الثيم الحالي.") }}</p>
      <div><GuiButton size="sm" variant="soft" @click="notify(tr('Done', 'تمام'))">{{ tr("Action", "إجراء") }}</GuiButton></div>
    </GuiCard>
  </div>

  <GuiCard v-else-if="id === 'gui-field'" class="grid gap-5 p-5 sm:p-6 xl:grid-cols-2 xl:p-7 [&>*]:min-w-0">
    <GuiField :label="tr('Store name', 'اسم المتجر')" required html-for="pv-field-name"
      :hint="tr('Shown on invoices and WhatsApp messages.', 'بيظهر في الفواتير ورسائل واتساب.')">
      <GuiInput id="pv-field-name" v-model="primName" :placeholder="tr('e.g. Noor Store', 'مثال: متجر النور')" />
    </GuiField>
    <GuiField :label="tr('City', 'المدينة')" html-for="pv-field-city"
      :error="primName === 'x' ? tr('Pick a city', 'اختر مدينة') : undefined"
      :hint="tr('Type x above to see the error state.', 'اكتب x فوق عشان تشوف حالة الخطأ.')">
      <GuiSelect id="pv-field-city" model-value="cairo">
        <option value="cairo">{{ tr("Cairo", "القاهرة") }}</option>
        <option value="giza">{{ tr("Giza", "الجيزة") }}</option>
        <option value="alex">{{ tr("Alexandria", "الإسكندرية") }}</option>
      </GuiSelect>
    </GuiField>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-input'" class="grid gap-5 p-5 sm:p-6 xl:grid-cols-2 xl:p-7 [&>*]:min-w-0">
    <GuiField :label="tr('Store name', 'اسم المتجر')" html-for="pv-input">
      <GuiInput id="pv-input" v-model="primName" :placeholder="tr('e.g. Noor Store', 'مثال: متجر النور')" />
    </GuiField>
    <GuiField :label="tr('Search', 'بحث')" html-for="pv-input-search">
      <GuiInput id="pv-input-search" type="search" :placeholder="tr('Order, customer, phone…', 'طلب، عميل، موبايل…')" />
    </GuiField>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-textarea'" class="grid max-w-4xl gap-4 p-5 sm:p-6 xl:p-7">
    <GuiField :label="tr('Notes', 'ملحوظات')" html-for="pv-notes"
      :hint="tr('Anything the team should know.', 'أي حاجة الفريق لازم يعرفها.')">
      <GuiTextarea id="pv-notes" rows="4" :placeholder="tr('Delivery notes, customer wishes…', 'ملحوظات توصيل، طلبات العميل…')" />
    </GuiField>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-select'" class="grid max-w-3xl gap-4 p-5 sm:p-6 xl:p-7">
    <GuiField :label="tr('City', 'المدينة')" html-for="pv-city">
      <GuiSelect id="pv-city" model-value="cairo">
        <option value="cairo">{{ tr("Cairo", "القاهرة") }}</option>
        <option value="giza">{{ tr("Giza", "الجيزة") }}</option>
        <option value="alex">{{ tr("Alexandria", "الإسكندرية") }}</option>
        <option value="mansoura">{{ tr("Mansoura", "المنصورة") }}</option>
      </GuiSelect>
    </GuiField>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-checkbox'" class="grid gap-4 p-5 sm:p-6 xl:grid-cols-2 xl:p-7 [&>*]:min-w-0">
    <GuiCheckbox v-model="primCheck" :label="tr('Email me the daily report', 'ابعتلي التقرير اليومي بالإيميل')" />
    <GuiCheckbox :model-value="false" :label="tr('Include cancelled orders', 'شمل الطلبات الملغية')"
      :hint="tr('Off by default in reports.', 'مقفول افتراضيًا في التقارير.')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-switch'" class="grid gap-4 p-5 sm:p-6 xl:grid-cols-2 xl:p-7 [&>*]:min-w-0">
    <GuiSwitch v-model="primSwitch" :label="tr('WhatsApp notifications', 'إشعارات واتساب')"
      :hint="tr('Order updates go to the customer', 'تحديثات الطلب بتروح للعميل')" />
    <GuiSwitch :model-value="false" :label="tr('Cash on delivery', 'الدفع عند الاستلام')"
      :hint="tr('Customers can pay the courier.', 'العملاء يقدروا يدفعوا للمندوب.')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-avatar'" class="flex flex-wrap items-center gap-4 p-4 sm:p-5">
    <GuiAvatar name="سارة محمود" :size="52" />
    <GuiAvatar name="Ahmed Samy" :size="44" />
    <GuiAvatar name="نورهان خالد" :size="36" />
    <GuiAvatar name="Omar Farouk" :size="28" />
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-avatar-stack'" class="grid gap-3 p-4 sm:p-5">
    <div class="flex items-center gap-3">
      <GuiAvatarStack :names="team" :max="4" />
      <span class="text-sm gui-muted">{{ tr("Order team", "فريق الطلبات") }}</span>
    </div>
    <div class="flex items-center gap-3">
      <GuiAvatarStack :names="team.slice(0, 3)" :max="5" :size="36" />
      <span class="text-sm gui-muted">{{ tr("Everyone shown", "الكل ظاهر") }}</span>
    </div>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-progress-bar'" class="grid gap-5 p-5 sm:p-6 xl:grid-cols-3 xl:p-7 [&>*]:min-w-0">
    <GuiProgressBar :value="64" :label="tr('Upload progress', 'تقدم الرفع')" />
    <GuiProgressBar :value="100" :label="tr('Import finished', 'الاستيراد خلص')" />
    <GuiProgressBar :value="18" :label="tr('Monthly goal', 'هدف الشهر')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-spinner'" class="flex flex-wrap items-center gap-6 p-4 sm:p-5">
    <span class="inline-flex items-center gap-2 text-sm gui-muted"><GuiSpinner :size="18" />{{ tr("Loading…", "جاري التحميل…") }}</span>
    <GuiButton loading>{{ tr("Saving…", "بيتحفظ…") }}</GuiButton>
  </GuiCard>

  <GuiCard v-else-if="id === 'loading-state'" class="p-4 sm:p-5">
    <LoadingState :lang="lang" :rows="4" />
  </GuiCard>

  <GuiCard v-else-if="id === 'empty-state'" class="p-2">
    <EmptyState :lang="lang" />
  </GuiCard>

  <GuiCard v-else-if="id === 'error-state'" class="p-2">
    <ErrorState :lang="lang" retryable @retry="notify(tr('Retrying…', 'بنحاول تاني…'))" />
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

  <GuiCard v-else-if="id === 'gui-dropdown' || id === 'gui-menu-item'" class="flex flex-wrap items-center gap-3 p-4 sm:p-5">
    <GuiDropdown align="start" :label="tr('Menu', 'القائمة')">
      <template #trigger><GuiButton variant="ghost">{{ tr("Menu", "القائمة") }}</GuiButton></template>
      <template #default="{ close }">
        <GuiMenuItem @click="close(); notify(tr('Edit', 'تعديل'))">{{ tr("Edit", "تعديل") }}</GuiMenuItem>
        <GuiMenuItem checked @click="close()">{{ tr("Pinned", "مثبّت") }}</GuiMenuItem>
        <GuiMenuItem disabled>{{ tr("Unavailable", "مش متاح") }}</GuiMenuItem>
        <GuiMenuItem danger @click="close(); notify(tr('Deleted', 'اتحذف'))">{{ tr("Delete", "حذف") }}</GuiMenuItem>
      </template>
    </GuiDropdown>
    <span class="text-sm gui-muted">{{ tr("Arrow keys + Enter, Escape closes.", "الأسهم وEnter، وEsc بيقفل.") }}</span>
  </GuiCard>

  <GuiCard v-else-if="id === 'gui-modal'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <p class="text-sm gui-muted">{{ tr("Focus is trapped, Escape closes, focus returns to the button.", "التركيز محبوس جوه، وEsc بيقفل، والتركيز بيرجع للزرار.") }}</p>
    <GuiButton variant="soft" @click="primModal = true">{{ tr("Open modal", "افتح المودال") }}</GuiButton>
    <GuiModal :open="primModal" :lang="lang"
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
    <p class="text-sm gui-muted">{{ tr("Slides from the inline-end edge — left in Arabic, right in English.", "بينزلق من حافة النهاية — شمال في العربي ويمين في الإنجليزي.") }}</p>
    <GuiButton variant="soft" @click="primDrawer = true">{{ tr("Open drawer", "افتح الدرج") }}</GuiButton>
    <GuiDrawer :open="primDrawer" :lang="lang" :label="tr('Drawer example', 'مثال على الدرج')" @close="primDrawer = false">
      <div class="grid gap-3 p-5">
        <h3 class="text-base font-bold">{{ tr("Drawer example", "مثال على الدرج") }}</h3>
        <p class="text-sm gui-muted">{{ tr("Details, forms and tabs live here. Escape or the backdrop closes it.", "التفاصيل والنماذج والتبويبات هنا. Esc أو الخلفية بيقفلوه.") }}</p>
        <div><GuiButton size="sm" @click="primDrawer = false">{{ tr("Close", "اقفل") }}</GuiButton></div>
      </div>
    </GuiDrawer>
  </GuiCard>

  <GuiCard v-else-if="id === 'toast-stack'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <p class="text-sm gui-muted">{{ tr("Core-block toasts, bottom-inline-start, with an optional action.", "تنبيهات البلوكات الأساسية تحت، مع إجراء اختياري.") }}</p>
    <GuiButton variant="soft" @click="pushStack({ title: tr('Order saved', 'الطلب اتحفظ'), hint: 'ORD-1042' })">
      {{ tr("Show toast", "اعرض تنبيه") }}
    </GuiButton>
    <ToastStack :lang="lang" :toasts="stackToasts" @dismiss="dismissStack" />
  </GuiCard>

  <GuiCard v-else-if="id === 'segmented-control'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <SegmentedControl v-model="primSeg" :label="tr('Period', 'الفترة')" :options="[
      { value: 'day', label: tr('Day', 'يوم') },
      { value: 'week', label: tr('Week', 'أسبوع') },
      { value: 'month', label: tr('Month', 'شهر') },
    ]" />
    <p class="text-sm gui-muted">{{ tr("Selected", "المحدد") }}: <span class="gui-num">{{ primSeg }}</span></p>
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
    <ResourceTable v-model:selected="selected" :lang="lang" :state="tableState"
      @row-click="(r) => { drawerRow = r as OrderRow; drawerOpen = true; }"
      @retry="tableState = 'ready'" />
    <BulkActions :lang="lang" variant="inline" :count="selected.length" @clear="selected = []" />
    <RowDrawer v-model:open="drawerOpen" :lang="lang" :row="drawerRow">
      <template #trigger><span /></template>
    </RowDrawer>
    <div class="grid gap-2">
      <p class="gui-eyebrow">{{ tr("Table — cards", "الجدول — بطاقات") }}</p>
      <ResourceTable :lang="lang" variant="cards" :page-size="3" />
    </div>
    <div class="grid gap-2">
      <p class="gui-eyebrow">{{ tr("Table — compact", "الجدول — مضغوط") }}</p>
      <ResourceTable :lang="lang" variant="compact" :page-size="4" />
    </div>
  </div>

  <AppSuite v-else-if="id === 'form-register'" kind="register" :lang="lang" />
  <AppSuite v-else-if="id === 'form-login'" kind="login" :lang="lang" />
  <AppSuite v-else-if="id === 'form-multi-step'" kind="multi-step" :lang="lang" />
  <AppSuite v-else-if="id === 'form-upload'" kind="upload" :lang="lang" />
  <AppSuite v-else-if="id === 'form-payment'" kind="payment" :lang="lang" />
  <AppSuite v-else-if="id === 'form-settings'" kind="settings-form" :lang="lang" />
  <AppSuite v-else-if="id === 'dashboard-overview'" kind="dashboard" :lang="lang" />
  <AppSuite v-else-if="id === 'reports-overview'" kind="reports" :lang="lang" />
  <AppSuite v-else-if="id === 'settings-overview'" kind="settings" :lang="lang" />
  <TableSuite v-else-if="id === 'table-orders'" kind="orders" :lang="lang" />
  <TableSuite v-else-if="id === 'table-employees'" kind="employees" :lang="lang" />
  <TableSuite v-else-if="id === 'table-products'" kind="products" :lang="lang" />
  <TableSuite v-else-if="id === 'table-finance'" kind="finance" :lang="lang" />
  <TableSuite v-else-if="id === 'table-editable'" kind="editable" :lang="lang" />
  <TableSuite v-else-if="id === 'table-tree'" kind="tree" :lang="lang" />

  <div v-else-if="id === 'filter-bar'" class="grid gap-4">
    <GuiCard class="grid gap-3 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("Filters — horizontal", "الفلاتر — أفقي") }}</p>
      <FilterBar v-model="filters" :lang="lang" :result-count="23" />
    </GuiCard>
    <div class="grid min-w-0 items-start gap-4 lg:grid-cols-2 xl:gap-6 [&>*]:min-w-0">
      <GuiCard class="grid content-start gap-3 p-5">
        <p class="gui-eyebrow">{{ tr("Filters — sidebar", "الفلاتر — جانبي") }}</p>
        <FilterBar v-model="filters" :lang="lang" variant="sidebar" />
      </GuiCard>
      <GuiCard class="grid content-start gap-3 p-4">
        <p class="gui-eyebrow">{{ tr("Filters — chips", "الفلاتر — شرائح") }}</p>
        <FilterBar v-model="filters" :lang="lang" variant="chips" />
      </GuiCard>
    </div>
  </div>

  <GuiCard v-else-if="id === 'saved-views'" class="grid gap-4 p-4 sm:p-5">
    <SavedViews :lang="lang" dirty @select="onViewSelect" />
    <p class="text-sm gui-muted">{{ tr("Create, rename, duplicate, pin, set default, delete with undo.", "إنشاء وتسمية ونسخ وتثبيت وافتراضي وحذف مع تراجع.") }}</p>
  </GuiCard>

  <div v-else-if="id === 'bulk-actions'" class="grid gap-4">
    <GuiCard class="grid gap-3 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("Inline", "داخلي") }}</p>
      <BulkActions :lang="lang" variant="inline" :count="4" />
    </GuiCard>
    <p class="text-sm gui-muted">{{ tr("The floating variant appears over the table when rows are selected — try it on the ResourceTable page.", "الشكل العائم بيظهر فوق الجدول لما تحدد صفوف — جرّبه في صفحة جدول الموارد.") }}</p>
  </div>

  <GuiCard v-else-if="id === 'row-drawer'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <p class="text-sm gui-muted">{{ tr("Status editing, payment collection, delivery info, line items and an activity tab.", "تعديل الحالة وتحصيل الدفع والتوصيل والبنود وتبويب نشاط.") }}</p>
    <GuiButton variant="soft" @click="drawerOpen = true">{{ tr("Open order ORD-1042", "افتح طلب ORD-1042") }}</GuiButton>
    <RowDrawer v-model:open="drawerOpen" :lang="lang" :row="drawerRow">
      <template #trigger><span /></template>
    </RowDrawer>
  </GuiCard>

  <div v-else-if="id === 'resource-form'" class="grid gap-5">
    <div class="grid gap-2">
      <p class="gui-eyebrow">{{ tr("Form — steps", "النموذج — خطوات") }}</p>
      <ResourceForm :lang="lang" variant="steps" />
    </div>
    <div class="grid gap-2">
      <p class="gui-eyebrow">{{ tr("Form — two columns", "النموذج — عمودان") }}</p>
      <ResourceForm :lang="lang" variant="two-column" />
    </div>
  </div>

  <GuiCard v-else-if="id === 'async-select'" class="grid max-w-4xl gap-3 p-5 sm:p-6 xl:p-7">
    <AsyncSelect v-model="customer" :lang="lang" multiple allow-create
      :label="tr('Customers (async, multi)', 'العملاء (بحثي، متعدد)')"
      :hint="tr('Type خطأ to see the error state.', 'اكتب «خطأ» عشان تشوف حالة الخطأ.')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'date-range'" class="grid items-start gap-5 p-5 sm:p-6 xl:grid-cols-2 xl:p-7 [&>*]:min-w-0">
    <DateRange :lang="lang" :label="tr('Order date', 'تاريخ الطلب')" />
    <DateRangeSummary :lang="lang" />
  </GuiCard>

  <GuiCard v-else-if="id === 'money-field'" class="grid max-w-4xl gap-3 p-5 sm:p-6 xl:p-7">
    <MoneyField v-model="money" :lang="lang" :label="tr('Amount', 'المبلغ')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'phone-field'" class="grid max-w-4xl gap-3 p-5 sm:p-6 xl:p-7">
    <PhoneField v-model="phone" :lang="lang" :label="tr('Mobile', 'رقم الموبايل')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'error-summary'" class="p-4 sm:p-5">
    <ErrorSummaryDemo :lang="lang" />
  </GuiCard>

  <GuiCard v-else-if="id === 'confirm-action'" class="grid items-start gap-5 p-5 sm:p-6 xl:grid-cols-2 xl:p-7 [&>*]:min-w-0">
    <ConfirmAction :lang="lang" type-to-confirm="ORD-1042" require-reason />
    <ConfirmAction :lang="lang" variant="inline" tone="warning"
      :title="tr('Archive this customer?', 'تأرشف العميل دا؟')"
      :confirm-label="tr('Yes, archive', 'أيوه، أرشفه')" />
  </GuiCard>

  <ApprovalCard v-else-if="id === 'approval-card'" :lang="lang" />

  <ActivityTimeline v-else-if="id === 'activity-timeline'" :lang="lang" />

  <GuiCard v-else-if="id === 'status-badge'" class="grid gap-5 p-4 sm:p-5">
    <div class="flex flex-wrap items-center gap-3">
      <span class="text-sm font-semibold">{{ tr("Click to change:", "دوس للتغيير:") }}</span>
      <StatusSelect v-model="statusValue" :lang="lang" />
      <StatusBadge status="shipped" :lang="lang" variant="dot" pulse />
      <StatusBadge status="paid" :lang="lang" variant="solid" />
    </div>
    <StatusBadgeShowcase :lang="lang" />
  </GuiCard>

  <div v-else-if="id === 'export-menu'" class="grid gap-4">
    <GuiCard class="flex flex-wrap items-center gap-3 p-4 sm:p-5">
      <span class="text-sm font-semibold">{{ tr("Menu:", "القائمة:") }}</span>
      <ExportMenu :lang="lang" />
      <span class="text-sm gui-muted">{{ tr("Downloads are real files.", "التنزيلات ملفات حقيقية.") }}</span>
    </GuiCard>
    <GuiCard class="grid gap-3 p-4 sm:p-5">
      <p class="gui-eyebrow">{{ tr("Export — panel", "التصدير — لوحة") }}</p>
      <ExportMenu :lang="lang" variant="panel" />
    </GuiCard>
  </div>

  <!-- ================= extras ================= -->
  <div v-else-if="id === 'stat-card'" class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 xl:gap-5 [&>*]:min-w-0">
    <StatCard :lang="lang" variant="gradient" :icon="Banknote"
      :label="tr('Sales today', 'مبيعات النهارده')" :value="tr('EGP 48.5k', '٤٨٫٥ ألف ج.م')" :delta="12"
      :spark="[12, 18, 15, 22, 26, 24, 31]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
    <StatCard :lang="lang" :icon="ShoppingBag" :label="tr('Orders', 'الطلبات')" :value="tr('128', '١٢٨')" :delta="8"
      :spark="[40, 52, 48, 61, 58, 70, 76]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
    <StatCard :lang="lang" :icon="PackageCheck" :label="tr('Delivered', 'تم توصيلها')" :value="tr('96', '٩٦')" :delta="-3"
      :spark="[30, 28, 34, 31, 29, 27, 26]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
    <StatCard :lang="lang" variant="compact" :icon="Users" :label="tr('New customers', 'عملاء جداد')" :value="tr('23', '٢٣')" :delta="20"
      :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
  </div>

  <div v-else-if="id === 'chart'" class="grid min-w-0 items-start gap-4 lg:grid-cols-3 xl:gap-6 [&>*]:min-w-0">
    <GuiCard class="grid content-start gap-3 p-4">
      <h3 class="text-[15px] font-semibold">{{ tr("Orders by day — bar", "الطلبات حسب اليوم — أعمدة") }}</h3>
      <Chart :lang="lang" type="bar" :data="[
        { label: tr('Sat', 'السبت'), value: 42 }, { label: tr('Sun', 'الأحد'), value: 58 },
        { label: tr('Mon', 'الاثنين'), value: 51 }, { label: tr('Tue', 'الثلاثاء'), value: 73 },
        { label: tr('Wed', 'الأربعاء'), value: 66 }, { label: tr('Thu', 'الخميس'), value: 89 },
      ]" />
    </GuiCard>
    <GuiCard class="grid content-start gap-3 p-4">
      <h3 class="text-[15px] font-semibold">{{ tr("Revenue trend — line", "اتجاه الإيرادات — خط") }}</h3>
      <Chart :lang="lang" type="line" :data="[
        { label: tr('Jan', 'يناير'), value: 30 }, { label: tr('Feb', 'فبراير'), value: 44 },
        { label: tr('Mar', 'مارس'), value: 39 }, { label: tr('Apr', 'أبريل'), value: 57 },
        { label: tr('May', 'مايو'), value: 71 },
      ]" />
    </GuiCard>
    <GuiCard class="grid content-start gap-3 p-4">
      <h3 class="text-[15px] font-semibold">{{ tr("Orders by channel — donut", "الطلبات حسب القناة — دونات") }}</h3>
      <Chart :lang="lang" type="donut" :height="150" :data="[
        { label: tr('Store', 'المتجر'), value: 52 }, { label: tr('WhatsApp', 'واتساب'), value: 31 },
        { label: tr('Instagram', 'انستجرام'), value: 17 },
      ]" />
    </GuiCard>
  </div>

  <div v-else-if="id === 'calendar'" class="max-w-xl">
    <Calendar v-model="calDay" :lang="lang" :events="{ [calDay]: 3 }" />
  </div>

  <GuiCard v-else-if="id === 'tabs'" class="grid gap-5 p-4 sm:p-5">
    <Tabs :lang="lang" variant="pills" :tabs="[
      { id: 'a', label: tr('Overview', 'نظرة عامة') },
      { id: 'b', label: tr('Orders', 'الطلبات'), badge: 12 },
      { id: 'c', label: tr('Settings', 'الإعدادات') },
    ]">
      <template #tab-a><p class="text-sm gui-muted">{{ tr("Overview content.", "محتوى النظرة العامة.") }}</p></template>
      <template #tab-b><p class="text-sm gui-muted">{{ tr("12 orders waiting.", "١٢ طلب مستنيين.") }}</p></template>
      <template #tab-c><p class="text-sm gui-muted">{{ tr("Settings content.", "محتوى الإعدادات.") }}</p></template>
    </Tabs>
    <Tabs :lang="lang" variant="underline" :tabs="[
      { id: 'a', label: tr('Details', 'التفاصيل') },
      { id: 'b', label: tr('Activity', 'النشاط') },
    ]">
      <template #tab-a><p class="text-sm gui-muted">{{ tr("Underline variant.", "الشكل المسطّر.") }}</p></template>
      <template #tab-b><p class="text-sm gui-muted">{{ tr("Arrow keys move between tabs.", "الأسهم بتتنقل بين التبويبات.") }}</p></template>
    </Tabs>
  </GuiCard>

  <GuiCard v-else-if="id === 'accordion'" class="max-w-5xl p-5 sm:p-6 xl:p-7">
    <Accordion :lang="lang" :items="[
      { title: tr('How does shipping work?', 'الشحن بيشتغل إزاي؟'), body: tr('Orders ship within 24 hours.', 'الطلبات بتتشحن خلال ٢٤ ساعة.') },
      { title: tr('Can I pay on delivery?', 'ينفع أدفع عند الاستلام؟'), body: tr('Yes, cash or card.', 'أيوه، كاش أو كارت.') },
      { title: tr('What about returns?', 'والمرتجعات؟'), body: tr('14 days, unused, with the invoice.', '١٤ يوم، غير مستخدم، مع الفاتورة.') },
    ]" />
  </GuiCard>

  <GuiCard v-else-if="id === 'avatar'" class="grid gap-4 p-4 sm:p-5">
    <div class="flex flex-wrap items-center gap-4">
      <Avatar name="سارة محمود" :size="52" />
      <Avatar name="Ahmed Samy" :size="44" />
      <Avatar name="نورهان خالد" :size="36" />
    </div>
    <div class="flex items-center gap-3">
      <AvatarStack :lang="lang" :names="team" />
      <span class="text-sm gui-muted">{{ tr("6 people on this order", "٦ أشخاص على الطلب دا") }}</span>
    </div>
  </GuiCard>

  <GuiCard v-else-if="id === 'progress'" class="grid max-w-4xl gap-6 p-5 sm:p-6 xl:p-7">
    <div class="flex flex-wrap items-center gap-6">
      <ProgressRing :lang="lang" :value="72" :label="tr('Goal', 'الهدف')" />
      <ProgressRing :lang="lang" :value="34" :label="tr('Stock', 'المخزون')" />
    </div>
    <ProgressBar :lang="lang" :value="72" :label="tr('Monthly goal', 'هدف الشهر')" />
    <ProgressBar :lang="lang" :value="45" :label="tr('Orders shipped', 'طلبات اتشحنت')" />
  </GuiCard>

  <GuiCard v-else-if="id === 'stepper'" class="grid gap-6 p-4 sm:p-5">
    <Stepper v-model="step" :lang="lang" :steps="[
      { label: tr('Cart', 'السلة') }, { label: tr('Delivery', 'التوصيل') },
      { label: tr('Payment', 'الدفع') }, { label: tr('Done', 'تم') },
    ]" />
    <div class="flex gap-2">
      <GuiButton size="sm" variant="ghost" :disabled="step === 0" @click="step--">{{ tr("Back", "رجوع") }}</GuiButton>
      <GuiButton size="sm" :disabled="step === 3" @click="step++">{{ tr("Next", "التالي") }}</GuiButton>
    </div>
  </GuiCard>

  <GuiCard v-else-if="id === 'toast'" class="grid justify-items-start gap-3 p-4 sm:p-5">
    <p class="text-sm gui-muted">{{ tr("The site-wide toasts (bottom corner) come from useToast + ToastViewport — this button uses them.", "تنبيهات الموقع كله (في الركن تحت) من useToast وToastViewport — الزرار دا بيستخدمهم.") }}</p>
    <GuiButton variant="soft" @click="notify(tr('Order saved', 'الطلب اتحفظ'))">{{ tr("Show toast", "اعرض تنبيه") }}</GuiButton>
  </GuiCard>

  <Kanban v-else-if="id === 'kanban'" v-model="kanban" :lang="lang" />

  <div v-else-if="id === 'chat'" class="max-w-3xl">
    <Chat v-model="chat" :lang="lang" title="أحمد الشاذلي"
      :subtitle="tr('Customer · ORD-1042', 'عميل · ORD-1042')"
      :quick-replies="[tr('On its way', 'في الطريق'), tr('Thanks!', 'شكرًا ليك!'), tr('Call me', 'كلّمني')]" />
  </div>

  <GuiCard v-else-if="id === 'command-palette'" class="grid max-w-4xl gap-3 p-5 sm:p-6 xl:p-7">
    <p class="text-sm gui-muted">{{ tr("Press Ctrl/⌘+K anywhere on this site, or use the search box.", "دوس Ctrl/⌘+K في أي مكان في الموقع، أو استخدم خانة البحث.") }}</p>
    <CommandPalette v-model:open="paletteOpen" :lang="lang" :commands="commands" />
  </GuiCard>

  <Pricing v-else-if="id === 'pricing'" :lang="lang" @choose="(p) => notify(p.name)" :plans="[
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
  ]" />

  <div v-else-if="id === 'extras-empty-state'" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5 [&>*]:min-w-0">
    <GuiCard class="p-2"><ExtrasEmptyState :lang="lang" variant="search" compact>
      <template #action><GuiButton size="sm" variant="soft">{{ tr("Clear filters", "امسح الفلاتر") }}</GuiButton></template>
    </ExtrasEmptyState></GuiCard>
    <GuiCard class="p-2"><ExtrasEmptyState :lang="lang" variant="inbox" compact /></GuiCard>
    <GuiCard class="p-2"><ExtrasEmptyState :lang="lang" variant="success" compact /></GuiCard>
    <GuiCard class="p-2"><ExtrasEmptyState :lang="lang" variant="error" compact /></GuiCard>
  </div>

  <GuiCard v-else-if="id === 'skeleton'" class="grid gap-5 p-4 sm:p-5">
    <div class="grid gap-2">
      <p class="gui-eyebrow">table</p>
      <Skeleton :lang="lang" variant="table" :rows="3" />
    </div>
    <div class="grid gap-2">
      <p class="gui-eyebrow">lines</p>
      <Skeleton :lang="lang" variant="lines" :rows="3" />
    </div>
    <div class="grid gap-2 sm:grid-cols-2 [&>*]:min-w-0">
      <div class="grid gap-2"><p class="gui-eyebrow">card</p><Skeleton :lang="lang" variant="card" /></div>
      <div class="grid gap-2"><p class="gui-eyebrow">stat</p><Skeleton :lang="lang" variant="stat" /></div>
    </div>
  </GuiCard>

  <GuiCard v-else class="p-5 text-sm gui-muted">
    {{ tr("No live preview for this component yet.", "لسه مفيش معاينة حية للمكوّن دا.") }}
  </GuiCard>
</template>
