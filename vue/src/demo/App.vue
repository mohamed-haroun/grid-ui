<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  Banknote, Bell, LayoutGrid, PackageCheck, Plus, Search, Settings, ShoppingBag, Users,
} from "lucide-vue-next";
import {
  Accordion, ActivityTimeline, ApprovalCard, AsyncSelect, AvatarStack,
  BulkActions, Calendar, Chart, Chat, CommandPalette, ConfirmAction,
  DateRangeSummary, ErrorSummaryDemo, ExportMenu, ExtrasEmptyState,
  FilterBar, GuiButton, GuiCard, Kanban, MoneyField, PhoneField, Pricing,
  ProgressBar, ProgressRing, ResourceForm, ResourceTable, RowDrawer,
  SavedViews, SegmentedControl, Skeleton, StatCard, StatusBadgeShowcase, Stepper, Tabs,
  EmptyState, ErrorState, GuiAvatar, GuiCheckbox, GuiDropdown, GuiField, GuiIconButton,
  GuiInput, GuiMenuItem, GuiModal, GuiProgressBar, GuiSelect, GuiSpinner, GuiSwitch,
  GuiTextarea, LoadingState,
  ToastViewport, useToast,
  DEMO_ORDERS,
  type ChatMessage, type FilterState, type KanbanColumn, type Lang,
  type OrderRow, type SavedView,
} from "../index";

const params = new URLSearchParams(window.location.search);
const stored = (key: string, allowed: string[], fallback: string) => {
  const fromUrl = params.get(key.replace("gridui-", "").replace("kit-", ""));
  if (fromUrl && allowed.includes(fromUrl)) return fromUrl;
  try {
    const v = window.localStorage.getItem(key);
    return v && allowed.includes(v) ? v : fallback;
  } catch { return fallback; }
};
const lang = ref<Lang>(stored("gridui-locale", ["ar", "en"], "ar") as Lang);
const THEMES = [
  { id: "figma-kit", ar: "Figma Kit — Husnul", en: "Figma Kit — Husnul" },
  { id: "figma-karoon", ar: "Karoon — RTL", en: "Karoon — RTL" },
  { id: "figma-counter", ar: "Counter — هادي", en: "Counter — calm" },
  { id: "warm", ar: "دافئ", en: "Warm" },
  { id: "violet", ar: "بنفسجي", en: "Violet" },
  { id: "ocean", ar: "محيط", en: "Ocean" },
  { id: "dark", ar: "داكن", en: "Dark" },
];
const theme = ref(stored("gridui-theme", THEMES.map((t) => t.id), "figma-kit"));
/* figma-kit's signature modes: 7 brand colours x 3 corner shapes. */
const KIT_BRANDS = [
  { id: "blue", color: "#2563eb", ar: "أزرق", en: "Blue" },
  { id: "indigo", color: "#4f46e5", ar: "نيلي", en: "Indigo" },
  { id: "violet", color: "#7c3aed", ar: "بنفسجي", en: "Violet" },
  { id: "green", color: "#15803d", ar: "أخضر", en: "Green" },
  { id: "teal", color: "#0f766e", ar: "فيروزي", en: "Teal" },
  { id: "orange", color: "#c2410c", ar: "برتقالي", en: "Orange" },
  { id: "rose", color: "#be123c", ar: "وردي", en: "Rose" },
];
const KIT_SHAPES = [
  { id: "rounded", ar: "مدوّر", en: "Rounded" },
  { id: "sharp", ar: "حاد", en: "Sharp" },
  { id: "pill", ar: "كبسولة", en: "Pill" },
];
const kitBrand = ref(stored("gridui-kit-brand", KIT_BRANDS.map((b) => b.id), "blue"));
const kitShape = ref(stored("gridui-kit-shape", KIT_SHAPES.map((s) => s.id), "rounded"));
watch([lang, theme, kitBrand, kitShape], () => {
  document.documentElement.lang = lang.value;
  document.documentElement.dir = lang.value === "ar" ? "rtl" : "ltr";
  document.documentElement.dataset.theme = theme.value;
  document.documentElement.dataset.brand = kitBrand.value;
  document.documentElement.dataset.shape = kitShape.value;
  try {
    window.localStorage.setItem("gridui-locale", lang.value);
    window.localStorage.setItem("gridui-theme", theme.value);
    window.localStorage.setItem("gridui-kit-brand", kitBrand.value);
    window.localStorage.setItem("gridui-kit-shape", kitShape.value);
  } catch { /* private mode */ }
}, { immediate: true });
const tr = (en: string, ar: string) => (lang.value === "ar" ? ar : en);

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
const primName = ref("");
const { toasts, push, dismiss } = useToast();
const notify = (title: string) => push({ kind: "success", title });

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
watch(lang, () => { kanban.value = kanbanSeed(); chat.value = chatSeed(); });
const commands = computed(() => [
  { id: "orders", label: tr("Go to orders", "روح للطلبات"), group: tr("Navigate", "تنقّل"), icon: ShoppingBag, run: () => notify(tr("Orders", "الطلبات")) },
  { id: "customers", label: tr("Go to customers", "روح للعملاء"), group: tr("Navigate", "تنقّل"), icon: Users, run: () => notify(tr("Customers", "العملاء")) },
  { id: "new", label: tr("New order", "طلب جديد"), group: tr("Actions", "إجراءات"), hint: "N", run: () => notify(tr("New order", "طلب جديد")) },
  { id: "export", label: tr("Export CSV", "صدّر CSV"), group: tr("Actions", "إجراءات"), run: () => notify("CSV") },
]);
const sections = computed(() => [
  { id: "primitives", ar: "الأساسيات", en: "Primitives" },
  { id: "data", ar: "البيانات", en: "Data" },
  { id: "forms", ar: "النماذج", en: "Forms" },
  { id: "workflow", ar: "سير العمل", en: "Workflow" },
  { id: "extras", ar: "إضافات", en: "Extras" },
]);
function onViewSelect(v: SavedView) {
  if (v.filters) filters.value = { ...filters.value, ...v.filters };
  notify(v.name);
}
</script>
<template>
  <a href="#data" class="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[130] gui-btn gui-btn-primary">
    {{ tr("Skip to components", "تخطَّ للمكوّنات") }}
  </a>
  <div class="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
    <header class="gui-hero gui-hero-preview mb-6 border p-5 sm:p-7"
      style="background: var(--surface); border-color: var(--line); border-radius: var(--radius-xl)">
      <div class="flex flex-wrap items-center gap-4">
        <span class="grid size-12 flex-none place-items-center text-white"
          style="background: var(--primary); border-radius: var(--radius-lg)">
          <LayoutGrid :size="24" aria-hidden="true" />
        </span>
        <div class="min-w-0 flex-1 basis-56">
          <h1 class="text-2xl font-extrabold leading-tight">GridUI <span style="color: var(--primary)">Vue</span></h1>
          <p class="text-sm" style="color: var(--muted)">
            {{ tr("16 free core blocks + primitives + 15 extras, Arabic RTL built in.",
                  "١٦ بلوك أساسي مجاني + primitives + ١٥ إضافة، والعربي RTL من الأساس.") }}
          </p>
        </div>
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2 basis-72 sm:justify-end">
          <div class="flex overflow-hidden border" role="group" :aria-label="tr('Language', 'اللغة')"
            style="border-color: var(--line); border-radius: var(--chip-radius,999px)">
            <button type="button" class="min-h-11 px-4 text-sm font-bold" :aria-pressed="lang === 'ar'"
              :style="lang === 'ar' ? { background: 'var(--primary)', color: 'var(--primary-ink)' } : { color: 'var(--muted)' }"
              @click="lang = 'ar'">العربي</button>
            <button type="button" class="min-h-11 px-4 text-sm font-bold" :aria-pressed="lang === 'en'"
              :style="lang === 'en' ? { background: 'var(--primary)', color: 'var(--primary-ink)' } : { color: 'var(--muted)' }"
              @click="lang = 'en'">English</button>
          </div>
          <select v-model="theme" class="gui-input w-auto min-w-40 flex-1 sm:flex-none" :aria-label="tr('Theme', 'الثيم')">
            <option v-for="t in THEMES" :key="t.id" :value="t.id">{{ tr(t.en, t.ar) }}</option>
          </select>
          <div class="min-w-0 flex-1 basis-52 sm:max-w-64">
            <CommandPalette v-model:open="paletteOpen" :lang="lang" :commands="commands" />
          </div>
        </div>
      </div>
      <nav class="gui-nav-scroll mt-5 flex items-center gap-2 pb-0.5" :aria-label="tr('Sections', 'الأقسام')">
        <a v-for="sec in sections" :key="sec.id" :href="`#${sec.id}`" class="gui-chip flex-none">{{ tr(sec.en, sec.ar) }}</a>
        <span class="gui-tag gui-hero-badge ms-auto flex-none">{{ tr("Pro blocks & pages: coming soon", "بلوكات وصفحات Pro: قريبًا") }}</span>
      </nav>
    </header>

    <div v-if="theme === 'figma-kit'" class="gui-kit-bar mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border px-4 py-2"
      style="border-color: var(--line)" role="group" :aria-label="tr('Figma Kit modes', 'أوضاع Figma Kit')">
      <span class="text-[13px] font-extrabold">{{ tr("Figma Kit modes", "أوضاع Figma Kit") }}</span>
      <div class="flex items-center gap-1.5" role="group" :aria-label="tr('Brand colour', 'لون البراند')">
        <span class="me-1 text-[13px] font-semibold" style="color: var(--muted)">{{ tr("Brand", "البراند") }}</span>
        <button v-for="b in KIT_BRANDS" :key="b.id" type="button"
          class="grid h-11 w-9 place-items-center rounded-full transition-transform hover:scale-110"
          :style="kitBrand === b.id ? 'box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--primary)' : ''"
          :title="tr(b.en, b.ar)" :aria-label="`${tr('Brand colour', 'لون البراند')}: ${tr(b.en, b.ar)}`"
          :aria-pressed="kitBrand === b.id" @click="kitBrand = b.id">
          <span aria-hidden="true" class="grid place-items-center rounded-full border text-white"
            :style="{ background: b.color, width: '22px', height: '22px', borderColor: 'var(--line)' }">
            <span v-if="kitBrand === b.id" class="text-[11px] font-extrabold">✓</span>
          </span>
        </button>
      </div>
      <div class="ms-auto flex items-center gap-1" role="group" :aria-label="tr('Corner shape', 'شكل الزوايا')">
        <button v-for="s in KIT_SHAPES" :key="s.id" type="button" class="gui-chip min-h-11"
          :data-active="kitShape === s.id" :aria-pressed="kitShape === s.id" @click="kitShape = s.id">
          {{ tr(s.en, s.ar) }}
        </button>
      </div>
    </div>

    <section class="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard :lang="lang" variant="gradient" :icon="Banknote"
        :label="tr('Sales today', 'مبيعات النهارده')" :value="tr('EGP 48.5k', '٤٨٫٥ ألف ج.م')" :delta="12"
        :spark="[12, 18, 15, 22, 26, 24, 31]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
      <StatCard :lang="lang" :icon="ShoppingBag" :label="tr('Orders', 'الطلبات')" :value="tr('128', '١٢٨')" :delta="8"
        :spark="[40, 52, 48, 61, 58, 70, 76]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
      <StatCard :lang="lang" :icon="PackageCheck" :label="tr('Delivered', 'تم توصيلها')" :value="tr('96', '٩٦')" :delta="-3"
        :spark="[30, 28, 34, 31, 29, 27, 26]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
      <StatCard :lang="lang" variant="compact" :icon="Users" :label="tr('New customers', 'عملاء جداد')" :value="tr('23', '٢٣')" :delta="20"
        :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
    </section>


    <section id="primitives" class="gui-section mb-10 grid gap-5">
      <div><h2 class="text-xl font-extrabold">{{ tr("Primitives", "الأساسيات") }}</h2>
      <p class="text-sm" style="color: var(--muted)">{{ tr("Buttons, fields, toggles, menus, modal and states — every theme, both directions.", "أزرار وحقول ومفاتيح وقوائم ومودال وحالات — في كل ثيم واتجاه.") }}</p></div>
      <div class="grid min-w-0 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <GuiCard class="grid content-start gap-5 p-5">
          <div class="grid gap-2">
            <p class="gui-eyebrow">{{ tr("Buttons", "الأزرار") }}</p>
            <div class="flex flex-wrap items-center gap-2">
              <GuiButton>{{ tr("Primary", "أساسي") }}</GuiButton>
              <GuiButton variant="accent">{{ tr("Accent", "مميّز") }}</GuiButton>
              <GuiButton variant="soft">{{ tr("Soft", "خفيف") }}</GuiButton>
              <GuiButton variant="ghost">{{ tr("Ghost", "شفاف") }}</GuiButton>
              <GuiButton variant="danger-soft">{{ tr("Danger", "خطر") }}</GuiButton>
              <GuiButton variant="quiet">{{ tr("Quiet", "هادي") }}</GuiButton>
              <GuiButton loading>{{ tr("Saving…", "بيتحفظ…") }}</GuiButton>
              <GuiButton disabled>{{ tr("Disabled", "معطّل") }}</GuiButton>
              <GuiIconButton :label="tr('Notifications', 'الإشعارات')"><Bell :size="18" aria-hidden="true" /></GuiIconButton>
              <GuiIconButton :label="tr('Settings', 'الإعدادات')"><Settings :size="18" aria-hidden="true" /></GuiIconButton>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <GuiButton size="sm"><Plus :size="15" aria-hidden="true" />{{ tr("Small", "صغير") }}</GuiButton>
              <GuiButton size="lg">{{ tr("Large", "كبير") }}</GuiButton>
              <GuiDropdown align="start" :label="tr('Menu', 'القائمة')">
                <template #trigger><GuiButton variant="ghost">{{ tr("Menu", "القائمة") }}</GuiButton></template>
                <template #default="{ close }">
                  <GuiMenuItem @click="close(); notify(tr('Edit', 'تعديل'))">{{ tr("Edit", "تعديل") }}</GuiMenuItem>
                  <GuiMenuItem checked @click="close()">{{ tr("Pinned", "مثبّت") }}</GuiMenuItem>
                  <GuiMenuItem disabled>{{ tr("Unavailable", "مش متاح") }}</GuiMenuItem>
                  <GuiMenuItem danger @click="close()">{{ tr("Delete", "حذف") }}</GuiMenuItem>
                </template>
              </GuiDropdown>
              <GuiButton variant="soft" @click="primModal = true">{{ tr("Open modal", "افتح المودال") }}</GuiButton>
            </div>
          </div>
          <div class="grid gap-2">
            <p class="gui-eyebrow">{{ tr("Toggles & segmented", "مفاتيح واختيار") }}</p>
            <GuiSwitch v-model="primSwitch" :label="tr('WhatsApp notifications', 'إشعارات واتساب')"
              :hint="tr('Order updates go to the customer', 'تحديثات الطلب بتروح للعميل')" />
            <GuiCheckbox v-model="primCheck" :label="tr('Email me the daily report', 'ابعتلي التقرير اليومي بالإيميل')" />
            <div class="justify-self-start"><SegmentedControl v-model="primSeg" :label="tr('Period', 'الفترة')" :options="[
              { value: 'day', label: tr('Day', 'يوم') },
              { value: 'week', label: tr('Week', 'أسبوع') },
              { value: 'month', label: tr('Month', 'شهر') },
            ]" /></div>
          </div>
          <div class="grid gap-2">
            <p class="gui-eyebrow">{{ tr("Avatar & progress", "أفاتار وتقدم") }}</p>
            <div class="flex flex-wrap items-center gap-4">
              <GuiAvatar name="سارة محمود" :size="44" />
              <GuiAvatar name="Ahmed Samy" :size="36" />
              <span class="inline-flex items-center gap-2 text-sm gui-muted">
                <GuiSpinner :size="18" />{{ tr("Loading…", "جاري التحميل…") }}
              </span>
            </div>
            <GuiProgressBar :value="64" :label="tr('Upload progress', 'تقدم الرفع')" />
          </div>
        </GuiCard>
        <GuiCard class="grid content-start gap-5 p-5">
          <GuiField :label="tr('Store name', 'اسم المتجر')" required html-for="prim-name"
            :hint="tr('Shown on invoices and WhatsApp messages.', 'بيظهر في الفواتير ورسائل واتساب.')">
            <GuiInput id="prim-name" v-model="primName" :placeholder="tr('e.g. Noor Store', 'مثال: متجر النور')" />
          </GuiField>
          <GuiField :label="tr('City', 'المدينة')" html-for="prim-city"
            :error="primName === 'x' ? tr('Pick a city', 'اختر مدينة') : undefined">
            <GuiSelect id="prim-city" model-value="cairo">
              <option value="cairo">{{ tr("Cairo", "القاهرة") }}</option>
              <option value="giza">{{ tr("Giza", "الجيزة") }}</option>
              <option value="alex">{{ tr("Alexandria", "الإسكندرية") }}</option>
            </GuiSelect>
          </GuiField>
          <GuiField :label="tr('Notes', 'ملحوظات')" html-for="prim-notes">
            <GuiTextarea id="prim-notes" rows="2" :placeholder="tr('Anything the team should know…', 'أي حاجة الفريق لازم يعرفها…')" />
          </GuiField>
          <div class="grid gap-2">
            <p class="gui-eyebrow">{{ tr("States", "الحالات") }}</p>
            <div class="grid gap-3 sm:grid-cols-3">
              <div class="gui-inset"><LoadingState :lang="lang" :rows="2" /></div>
              <div class="gui-inset"><EmptyState :lang="lang" compact /></div>
              <div class="gui-inset"><ErrorState :lang="lang" compact retryable @retry="notify(tr('Retrying…', 'بنحاول تاني…'))" /></div>
            </div>
          </div>
        </GuiCard>
      </div>
      <GuiModal :open="primModal" :lang="lang"
        :title="tr('Modal example', 'مثال على المودال')"
        :description="tr('Focus is trapped, Escape closes, focus returns to the button.', 'التركيز محبوس جوه، وEsc بيقفل، والتركيز بيرجع للزرار.')"
        @close="primModal = false">
        <p class="text-sm gui-muted">{{ tr("Try Tab and Shift+Tab — you stay inside until you close.", "جرّب Tab وShift+Tab — هتفضل جوه لحد ما تقفل.") }}</p>
        <template #footer>
          <GuiButton variant="ghost" @click="primModal = false">{{ tr("Cancel", "إلغاء") }}</GuiButton>
          <GuiButton @click="primModal = false; notify(tr('Saved', 'اتحفظ'))">{{ tr("Save", "احفظ") }}</GuiButton>
        </template>
      </GuiModal>
    </section>

    <section id="data" class="gui-section mb-10 grid gap-5">
      <div><h2 class="text-xl font-extrabold">{{ tr("Data", "البيانات") }}</h2>
      <p class="text-sm" style="color: var(--muted)">{{ tr("Saved views, filters, tables in three variants, bulk actions and export.", "عروض محفوظة وفلاتر وجداول بثلاثة أشكال وإجراءات جماعية وتصدير.") }}</p></div>
      <GuiCard class="grid gap-5 p-5">
        <SavedViews :lang="lang" dirty @select="onViewSelect" />
        <FilterBar v-model="filters" :lang="lang" :result-count="23" />
      </GuiCard>
      <div class="flex flex-wrap gap-2">
        <button v-for="s in (['ready', 'loading', 'empty', 'error'] as const)" :key="s" type="button"
          class="gui-chip" :data-active="tableState === s" @click="tableState = s">
          {{ { ready: tr("Ready", "جاهز"), loading: tr("Loading", "تحميل"), empty: tr("Empty", "فاضي"), error: tr("Error", "خطأ") }[s] }}
        </button>
        <ExportMenu :lang="lang" class="ms-auto" />
      </div>
      <ResourceTable v-model:selected="selected" :lang="lang" :state="tableState"
        @row-click="(r) => { drawerRow = r as OrderRow; drawerOpen = true; }"
        @retry="tableState = 'ready'" />
      <BulkActions :lang="lang" variant="inline" :count="selected.length"
        @clear="selected = []" />
      <RowDrawer v-model:open="drawerOpen" :lang="lang" :row="drawerRow">
        <template #trigger><span /></template>
      </RowDrawer>
      <div class="grid min-w-0 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <FilterBar v-model="filters" :lang="lang" variant="sidebar" />
        <div class="grid content-start gap-5">
          <FilterBar v-model="filters" :lang="lang" variant="chips" />
          <ExportMenu :lang="lang" variant="panel" />
        </div>
      </div>
      <ResourceTable :lang="lang" variant="cards" :page-size="3" />
      <ResourceTable :lang="lang" variant="compact" :page-size="4" />
    </section>

    <section id="forms" class="gui-section mb-10 grid gap-5">
      <div><h2 class="text-xl font-extrabold">{{ tr("Forms", "النماذج") }}</h2>
      <p class="text-sm" style="color: var(--muted)">{{ tr("Async select, Egyptian phone, money with amount-in-words, date ranges and error summaries.", "اختيار بحثي وموبايل مصري وفلوس بالمبلغ مكتوب ونطاقات تاريخ وملخص أخطاء.") }}</p></div>
      <ResourceForm :lang="lang" variant="steps" />
      <div class="grid min-w-0 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <GuiCard class="grid content-start gap-5 p-5">
          <AsyncSelect v-model="customer" :lang="lang" multiple allow-create
            :label="tr('Customers (async, multi)', 'العملاء (بحثي، متعدد)')"
            :hint="tr('Type خطأ to see the error state.', 'اكتب «خطأ» عشان تشوف حالة الخطأ.')" />
          <MoneyField v-model="money" :lang="lang" :label="tr('Amount', 'المبلغ')" />
          <PhoneField v-model="phone" :lang="lang" :label="tr('Mobile', 'رقم الموبايل')" />
          <DateRangeSummary :lang="lang" />
        </GuiCard>
        <GuiCard class="p-5"><ErrorSummaryDemo :lang="lang" /></GuiCard>
      </div>
      <ResourceForm :lang="lang" variant="two-column" />
    </section>

    <section id="workflow" class="gui-section mb-10 grid gap-5">
      <div><h2 class="text-xl font-extrabold">{{ tr("Workflow & feedback", "سير العمل والتنبيهات") }}</h2>
      <p class="text-sm" style="color: var(--muted)">{{ tr("Approvals with impact, activity timeline, status badges and guarded confirmations.", "موافقات بالتأثير وسجل نشاط وشارات حالة وتأكيدات محروسة.") }}</p></div>
      <div class="grid min-w-0 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <ApprovalCard :lang="lang" />
        <ActivityTimeline :lang="lang" />
      </div>
      <GuiCard class="grid gap-5 p-5">
        <StatusBadgeShowcase :lang="lang" />
        <div class="grid min-w-0 gap-4 [&>*]:min-w-0">
          <ConfirmAction :lang="lang" type-to-confirm="ORD-1042" require-reason />
          <ConfirmAction :lang="lang" variant="inline" tone="warning"
            :title="tr('Archive this customer?', 'تأرشف العميل دا؟')"
            :confirm-label="tr('Yes, archive', 'أيوه، أرشفه')" />
        </div>
      </GuiCard>
    </section>

    <section id="extras" class="gui-section mb-10 grid gap-5">
      <div><h2 class="text-xl font-extrabold">{{ tr("Extras", "إضافات مجانية") }}</h2>
      <p class="text-sm" style="color: var(--muted)">{{ tr("Charts, calendar, kanban, chat, pricing and the small pieces every back office needs.", "رسوم وتقويم وكانبان وشات وأسعار والحاجات الصغيرة اللي كل لوحة تحكم محتاجاها.") }}</p></div>
      <div class="grid min-w-0 gap-5 lg:grid-cols-3 [&>*]:min-w-0">
        <GuiCard class="grid content-start gap-3 p-5">
          <h3 class="font-extrabold">{{ tr("Orders by day", "الطلبات حسب اليوم") }}</h3>
          <Chart :lang="lang" type="bar" :data="[
            { label: tr('Sat', 'السبت'), value: 42 }, { label: tr('Sun', 'الأحد'), value: 58 },
            { label: tr('Mon', 'الاثنين'), value: 51 }, { label: tr('Tue', 'الثلاثاء'), value: 73 },
            { label: tr('Wed', 'الأربعاء'), value: 66 }, { label: tr('Thu', 'الخميس'), value: 89 },
          ]" />
        </GuiCard>
        <GuiCard class="grid content-start gap-3 p-5">
          <h3 class="font-extrabold">{{ tr("Revenue trend", "اتجاه الإيرادات") }}</h3>
          <Chart :lang="lang" type="line" :data="[
            { label: tr('Jan', 'يناير'), value: 30 }, { label: tr('Feb', 'فبراير'), value: 44 },
            { label: tr('Mar', 'مارس'), value: 39 }, { label: tr('Apr', 'أبريل'), value: 57 },
            { label: tr('May', 'مايو'), value: 71 },
          ]" />
        </GuiCard>
        <GuiCard class="grid content-start gap-3 p-5">
          <h3 class="font-extrabold">{{ tr("Orders by channel", "الطلبات حسب القناة") }}</h3>
          <Chart :lang="lang" type="donut" :height="150" :data="[
            { label: tr('Store', 'المتجر'), value: 52 }, { label: tr('WhatsApp', 'واتساب'), value: 31 },
            { label: tr('Instagram', 'انستجرام'), value: 17 },
          ]" />
        </GuiCard>
      </div>
      <div class="grid min-w-0 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <Calendar v-model="calDay" :lang="lang"
          :events="{ [calDay]: 3 }" />
        <GuiCard class="grid content-start gap-5 p-5">
          <Tabs :lang="lang" variant="pills" :tabs="[
            { id: 'a', label: tr('Overview', 'نظرة عامة') },
            { id: 'b', label: tr('Orders', 'الطلبات'), badge: 12 },
            { id: 'c', label: tr('Settings', 'الإعدادات') },
          ]">
            <template #tab-a><p class="text-sm gui-muted">{{ tr("Overview content.", "محتوى النظرة العامة.") }}</p></template>
            <template #tab-b><p class="text-sm gui-muted">{{ tr("12 orders waiting.", "١٢ طلب مستنيين.") }}</p></template>
            <template #tab-c><p class="text-sm gui-muted">{{ tr("Settings content.", "محتوى الإعدادات.") }}</p></template>
          </Tabs>
          <Accordion :lang="lang" :items="[
            { title: tr('How does shipping work?', 'الشحن بيشتغل إزاي؟'), body: tr('Orders ship within 24 hours.', 'الطلبات بتتشحن خلال ٢٤ ساعة.') },
            { title: tr('Can I pay on delivery?', 'ينفع أدفع عند الاستلام؟'), body: tr('Yes, cash or card.', 'أيوه، كاش أو كارت.') },
          ]" />
          <Stepper v-model="step" :lang="lang" :steps="[
            { label: tr('Cart', 'السلة') }, { label: tr('Delivery', 'التوصيل') },
            { label: tr('Payment', 'الدفع') }, { label: tr('Done', 'تم') },
          ]" />
          <div class="flex flex-wrap items-center gap-6">
            <ProgressRing :lang="lang" :value="72" :label="tr('Goal', 'الهدف')" />
            <div class="grid min-w-52 flex-1 gap-3">
              <ProgressBar :lang="lang" :value="72" :label="tr('Monthly goal', 'هدف الشهر')" />
              <AvatarStack :lang="lang" :names="['سارة محمود', 'كريم سامي', 'نورهان خالد', 'عمر فاروق', 'ريم أشرف', 'منى حسان']" />
            </div>
          </div>
        </GuiCard>
      </div>
      <Kanban v-model="kanban" :lang="lang" />
      <div class="grid min-w-0 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <Chat v-model="chat" :lang="lang" title="أحمد الشاذلي"
          :subtitle="tr('Customer · ORD-1042', 'عميل · ORD-1042')"
          :quick-replies="[tr('On its way', 'في الطريق'), tr('Thanks!', 'شكرًا ليك!'), tr('Call me', 'كلّمني')]" />
        <div class="grid content-start gap-5">
          <GuiCard class="p-2"><ExtrasEmptyState :lang="lang" variant="search" compact>
            <template #action><GuiButton size="sm" variant="soft">{{ tr("Clear filters", "امسح الفلاتر") }}</GuiButton></template>
          </ExtrasEmptyState></GuiCard>
          <GuiCard class="grid gap-4 p-5">
            <Skeleton :lang="lang" variant="table" :rows="3" />
            <Skeleton :lang="lang" variant="lines" :rows="3" />
          </GuiCard>
        </div>
      </div>
      <Pricing :lang="lang" @choose="(p) => notify(p.name)" :plans="[
        { name: tr('Starter', 'البداية'), blurb: tr('For small stores', 'للمتاجر الصغيرة'), monthly: 299, yearly: 2990,
          cta: tr('Start free', 'ابدأ مجانًا'),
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
    </section>

    <footer class="grid gap-1 pb-8 text-center text-sm" style="color: var(--muted)">
      <p>GridUI Vue — {{ tr("free blocks only; Pro is coming soon.", "البلوكات المجانية بس؛ Pro قريبًا.") }}</p>
      <p class="text-xs">
        {{ tr("Design discipline adapted from the free Figma kits by Husnul Fajri Suhadi (Design System), interfacelogic Studio (Karoon RTL) and DjectStudio (Counter), CC BY 4.0 — reconstructed values, no assets copied.",
              "انضباط التصميم مقتبس من كيتات Figma المجانية: Husnul Fajri Suhadi (Design System) وinterfacelogic Studio (Karoon RTL) وDjectStudio (Counter)، برخصة CC BY 4.0 — قيم مُعاد بناؤها، من غير نسخ أصول.") }}
      </p>
    </footer>
    <ToastViewport :lang="lang" :toasts="toasts" @dismiss="dismiss" />
  </div>
</template>
