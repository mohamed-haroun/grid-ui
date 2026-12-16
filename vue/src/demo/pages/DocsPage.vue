<script setup lang="ts">
import type { Lang } from "../../index";
import { COMPONENTS, byCategory } from "../catalog";
import { href } from "../router";
import CodeBlock from "../CodeBlock.vue";

const props = defineProps<{ lang: Lang }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);

const mainCode = [
  "// main.ts",
  'import { createApp } from "vue";',
  'import App from "./App.vue";',
  'import "@gridui/vue/styles.css"; // theme tokens + component classes (Tailwind 4)',
  "",
  'createApp(App).mount("#app");',
].join("\n");
const appCode = [
  '<script setup lang="ts">',
  'import { ref } from "vue";',
  'import { ResourceTable, PhoneField } from "@gridui/vue";',
  "",
  'const phone = ref("01001234567");',
  "const selected = ref<Array<string | number>>([]);",
  "</" + "script>",
  "",
  "<template>",
  '  <!-- Arabic RTL is the default; pass lang="en" for English LTR -->',
  "  <ResourceTable v-model:selected=\"selected\" />",
  '  <PhoneField v-model="phone" label="رقم الموبايل" />',
  '  <ResourceTable lang="en" variant="cards" />',
  "</template>",
].join("\n");
const pluginCode = [
  'import GridUiVue from "@gridui/vue";',
  "",
  "// optional: registers the main blocks globally",
  "app.use(GridUiVue);",
].join("\n");
const standaloneCode = [
  "# Option A — local package (today's honest route, no npm release yet)",
  "cd grid-ui-v2/vue && npm install && npm run build:lib",
  "# then in your app:",
  "npm install file:../grid-ui-v2/vue",
  "",
  "# Option B — copy the source you need (MIT, keep the license notice)",
  "#   src/components/primitives/Gui*.vue  +  src/lib/utils.ts  +  src/styles.css",
  "# Adjust the relative imports, keep Tailwind 4, done.",
].join("\n");
const recipeOtpCode = [
  '<script setup lang="ts">',
  'import { ref } from "vue";',
  'import { GuiAlert, GuiButton, GuiInputOtp } from "@gridui/vue";',
  "",
  'const code = ref("");',
  'const error = ref("");',
  "async function verify(c: string) {",
  "  const ok = await api.verifyOtp(c); // your server decides",
  '  if (!ok) error.value = "الكود غلط، جرّب تاني";',
  "}",
  "</" + "script>",
  "",
  "<template>",
  '  <GuiAlert v-if="error" variant="destructive" :title="error" />',
  '  <GuiInputOtp v-model="code" :length="6" label="كود التحقق" @complete="verify" />',
  '  <GuiButton :disabled="code.length < 6" @click="verify(code)">تأكيد</GuiButton>',
  "</template>",
].join("\n");
const recipeOrdersCode = [
  '<script setup lang="ts">',
  'import { ref } from "vue";',
  'import { BulkActions, ExportMenu, GuiBreadcrumb, ResourceTable, RowDrawer } from "@gridui/vue";',
  "",
  "const selected = ref<Array<string | number>>([]);",
  "const row = ref(null);",
  "const drawerOpen = ref(false);",
  "</" + "script>",
  "",
  "<template>",
  '  <GuiBreadcrumb :items="[{ label: \'الرئيسية\', href: \'#/\' }, { label: \'الطلبات\' }]" />',
  '  <ExportMenu />',
  '  <ResourceTable v-model:selected="selected"',
  '    @row-click="(r) => { row = r; drawerOpen = true; }" />',
  '  <BulkActions variant="inline" :count="selected.length" @clear="selected = []" />',
  '  <RowDrawer v-model:open="drawerOpen" :row="row"><template #trigger><span /></template></RowDrawer>',
  "</template>",
].join("\n");
const migration = [
  ["Button", "GuiButton", "variant / size / loading"],
  ["Badge", "GuiBadge", "variant + dot"],
  ["Alert", "GuiAlert", "title + slot + #action, dismissible"],
  ["Label", "GuiLabel", "html-for + required"],
  ["Separator", "GuiSeparator", "orientation, decorative"],
  ["Checkbox / Switch", "GuiCheckbox / GuiSwitch", "v-model + label + hint"],
  ["RadioGroup", "GuiRadioGroup", ":options + v-model (native radios)"],
  ["Slider", "GuiSlider", "single value v-model, show-value"],
  ["Toggle / ToggleGroup", "GuiToggle / GuiToggleGroup", "v-model, type single|multiple"],
  ["Breadcrumb", "GuiBreadcrumb", ":items array"],
  ["Pagination", "GuiPagination", "v-model page + :total-pages"],
  ["Tooltip", "GuiTooltip", "text prop or #content slot"],
  ["Popover", "GuiPopover", "v-model:open + #trigger slot"],
  ["Collapsible", "GuiCollapsible", "v-model:open + title"],
  ["Table", "GuiTable + GuiTableHeader/Body/Row/Head/Cell/Caption/Footer", "semantic parts, scroll region"],
  ["AspectRatio", "GuiAspectRatio", 'ratio="16/9" or number'],
  ["ScrollArea", "GuiScrollArea", "orientation + max-height"],
  ["InputOTP", "GuiInputOtp", "v-model + @complete, paste fills all"],
  ["Carousel", "GuiCarousel", ":items + scoped slot, v-model index"],
  ["Dialog", "Dialog (= GuiModal)", ":open + @close, #footer — not compound parts"],
  ["Sheet", "Sheet (= GuiDrawer)", ":open + @close — not compound parts"],
  ["DropdownMenu", "DropdownMenu (= GuiDropdown)", "#trigger slot + GuiMenuItem — not compound parts"],
  ["Input / Textarea / Select", "GuiInput / GuiTextarea / GuiSelect", "v-model; Select is a styled native select"],
  ["Avatar / Progress / Skeleton", "GuiAvatar / GuiProgressBar / Skeleton", ""],
  ["Tabs / Accordion / Calendar", "Tabs / Accordion / Calendar", "extras shelf"],
  ["Toast (Sonner)", "useToasts + ToastStack", "or useToast + ToastViewport (extras)"],
  ["Command", "CommandPalette", "Ctrl/⌘+K, grouped commands"],
  ["Card", "GuiCard", "surface only; padding is yours"],
];
const devCode = [
  "cd vue",
  "npm install",
  "npm run dev        # this demo site",
  "npm test           # vitest + @vue/test-utils (jsdom)",
  "npm run build      # typecheck + demo production build (dist/)",
  "npm run build:lib  # library build + .d.ts (dist-lib/)",
].join("\n");
</script>

<template>
  <div class="grid gap-6 xl:gap-8">
    <header class="grid gap-3 pt-2">
      <h2 class="text-[30px] font-extrabold leading-tight sm:text-[38px] xl:text-[44px]">{{ tr("Documentation", "التوثيق") }}</h2>
      <p class="max-w-5xl text-base leading-relaxed gui-muted xl:text-[17px]">
        {{ tr(`GridUI for Vue 3: ${COMPONENTS.length} component pages — ${byCategory("primitives").length} primitives, ${byCategory("core").length} connected block pages, ${byCategory("extras").length} extras — Arabic RTL built in, MIT licensed with source. Requirements: Vue 3.5+, Tailwind CSS 4, lucide-vue-next icons.`,
              `GridUI لـ Vue 3: ${COMPONENTS.length} صفحة مكوّن — ${byCategory("primitives").length} أساسيات و${byCategory("core").length} صفحة بلوكات مترابطة و${byCategory("extras").length} إضافة — والعربي RTL من الأساس، ومرخّصة MIT بالمصدر. المتطلبات: Vue 3.5+ وTailwind CSS 4 وأيقونات lucide-vue-next.`) }}
      </p>
      <p class="max-w-5xl border border-dashed px-4 py-3 text-[15px] leading-relaxed"
        style="border-color: var(--line); border-radius: var(--radius-lg)">
        {{ tr("Honest status: not published to npm yet. The package lives in the repo at grid-ui-v2/vue/ and is consumed from source or a local build; @gridui/vue is a placeholder name until publishing is decided.",
              "الحالة بصراحة: لسه مش منشور على npm. الباكدج موجودة في الريبو عند grid-ui-v2/vue/ وبتتستخدم من المصدر أو بناء محلي؛ واسم @gridui/vue مؤقت لحد ما يتقرر النشر.") }}
      </p>
    </header>
    <div class="grid gap-5 xl:block xl:columns-2 xl:gap-6">

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("1 · Wire it up", "١ · وصّله") }}</h3>
      <CodeBlock :code="mainCode" :lang="lang" title="main.ts" />
      <CodeBlock :code="appCode" :lang="lang" title="App.vue" />
      <CodeBlock :code="pluginCode" :lang="lang" :title="tr('Optional plugin', 'بلجن اختياري')" />
    </section>

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("2 · Language & direction", "٢ · اللغة والاتجاه") }}</h3>
      <ul class="grid list-disc gap-1.5 ps-5 text-[15.5px] leading-relaxed gui-muted">
        <li>{{ tr("lang=\"ar\" is the default everywhere; locale is accepted as an alias, and dir can override direction.", "‏lang=\"ar\" هو الافتراضي في كل حتة؛ وlocale مقبول كاسم بديل، وdir يقدر يغيّر الاتجاه.") }}</li>
        <li>{{ tr("Logical CSS properties throughout, so RTL/LTR flips layout without extra code.", "خصائص CSS منطقية في كل حتة، فالاتجاه بيقلب التخطيط من غير كود إضافي.") }}</li>
        <li>{{ tr("Numbers and money use Intl with ar-EG; phone numbers stay bidi-safe.", "الأرقام والفلوس بـIntl وar-EG؛ وأرقام الموبايل آمنة الاتجاه.") }}</li>
      </ul>
    </section>

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("3 · Themes", "٣ · الثيمات") }}</h3>
      <p class="text-[15.5px] leading-relaxed gui-muted">
        {{ tr("Figma Kit is the default. Set data-theme on <html> to switch, or override the CSS variables to rebrand.",
              "Figma Kit هو الافتراضي. حط data-theme على <html> للتبديل، أو عدّل متغيرات CSS لتغيير الهوية.") }}
        <a :href="href.themes" class="font-semibold hover:underline" style="color: var(--primary)">
          {{ tr("Try all seven themes", "جرّب الثيمات السبعة") }}
        </a>
      </p>
    </section>

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("4 · Vue API notes", "٤ · ملحوظات Vue API") }}</h3>
      <ul class="grid list-disc gap-1.5 ps-5 text-[15.5px] leading-relaxed gui-muted">
        <li>{{ tr("Controlled values use v-model (v-model:selected, v-model:open, v-model:decision…) and emit update:* plus semantic events (@row-click, @decide, @choose…).",
                  "القيم المتحكم فيها بـv-model ‏(v-model:selected وv-model:open وv-model:decision…) وبتطلع update:* وأحداث معنوية (@row-click و@decide و@choose…).") }}</li>
        <li>{{ tr("Render props become slots (#trigger, #tab-<id>, #cell-<key>, #footer).",
                  "الـrender props بقت slots ‏(#trigger و#tab-<id> و#cell-<key> و#footer).") }}</li>
        <li>{{ tr("Toasts: useToasts() + ToastStack for core blocks; useToast() + ToastViewport for extras.",
                  "التنبيهات: useToasts() مع ToastStack للبلوكات الأساسية؛ وuseToast() مع ToastViewport للإضافات.") }}</li>
        <li>{{ tr("Every block renders realistic demo data with zero props and accepts controlled props to wire a real API.",
                  "كل بلوك بيعرض بيانات تجريبية واقعية من غير أي props، وبيقبل props للربط بـAPI حقيقي.") }}</li>
      </ul>
      <p class="text-[15.5px] leading-relaxed gui-muted">
        {{ tr("Each component page shows its import and usage line:",
              "صفحة كل مكوّن فيها سطر الاستيراد والاستخدام:") }}
        <a :href="href.catalog()" class="font-semibold hover:underline" style="color: var(--primary)">
          {{ tr("open the catalog", "افتح الكتالوج") }}
        </a>
      </p>
    </section>

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("5 · Primitives → blocks → pages", "٥ · أساسيات ← بلوكات ← صفحات") }}</h3>
      <ol class="grid list-decimal gap-2 ps-5 text-[15.5px] leading-relaxed gui-muted">
        <li><strong style="color: var(--ink)">{{ tr("Primitives", "الأساسيات") }}</strong> —
          {{ tr("the everyday shelf: badge, alert, label, separator, radio group, slider, toggle, breadcrumb, pagination, tooltip, popover, collapsible, table, aspect ratio, scroll area, input OTP, carousel and the Dialog / Sheet / DropdownMenu aliases. Keyboard, focus, aria, RTL/LTR and reduced motion are handled inside each one.",
                "الرف اليومي: شارة وتنبيه وتسمية وفاصل ومجموعة راديو ومنزلق وتبديل ومسار تنقل وترقيم وتلميح وبوب أوفر وطي وجدول ونسبة أبعاد ومنطقة تمرير وكود تحقق وكاروسيل وأسماء Dialog وSheet وDropdownMenu. الكيبورد والتركيز وaria والعربي/الإنجليزي وتقليل الحركة محسومين جوه كل واحد.") }}</li>
        <li><strong style="color: var(--ink)">{{ tr("Blocks", "البلوكات") }}</strong> —
          {{ tr("primitives composed with business logic: tables that search/sort/select/export, forms that know Egyptian phones and money, approvals with SLA countdowns. Swap the demo data for your API.",
                "أساسيات متركبة بمنطق شغل: جداول بتبحث وتفرز وتحدد وتصدّر، ونماذج فاهمة الموبايل المصري والفلوس، وموافقات بعدّاد SLA. بدّل البيانات التجريبية بالـAPI بتاعك.") }}</li>
        <li><strong style="color: var(--ink)">{{ tr("Pages", "الصفحات") }}</strong> —
          {{ tr("whole screens (dashboard, orders, invoice, login, settings, approvals) are MIT with full source in the React package today; their Vue port is still pending, and the blocks above already compose equivalent screens.",
                "الشاشات الكاملة (داشبورد وطلبات وفاتورة ودخول وإعدادات وموافقات) مرخّصة MIT بمصدرها الكامل في باكدج React النهارده؛ ونسخة Vue منها لسه جاية، والبلوكات اللي فوق بتركّب شاشات مكافئة من دلوقتي.") }}</li>
      </ol>
      <p class="text-[15.5px] leading-relaxed gui-muted">
        {{ tr("Why this replaces a second library: the primitives cover the everyday set, Arabic/RTL and ar-EG formatting are defaults rather than patches, and the blocks carry logic primitives alone never will. What is honestly not here yet is listed under limits below.",
              "ليه دي بتغني عن مكتبة تانية: الأساسيات مغطية المجموعة اليومية، والعربي/RTL وتنسيق ar-EG افتراضيين مش ترقيع، والبلوكات شايلة منطق الأساسيات لوحدها عمرها ما هتشيله. واللي مش موجود لسه بصراحة مكتوب في الحدود تحت.") }}
      </p>
    </section>

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("6 · Recipes", "٦ · وصفات") }}</h3>
      <p class="text-[15.5px] leading-relaxed gui-muted">{{ tr("OTP login — paste fills every box, the complete event fires once:", "دخول بكود تحقق — اللصق بيملأ كل الخانات، وحدث الاكتمال بيطلع مرة:") }}</p>
      <CodeBlock :code="recipeOtpCode" :lang="lang" title="OtpLogin.vue" />
      <p class="text-[15.5px] leading-relaxed gui-muted">{{ tr("Orders back office — breadcrumb, table, bulk actions, drawer, export:", "لوحة طلبات — مسار تنقل وجدول وإجراءات جماعية ودرج وتصدير:") }}</p>
      <CodeBlock :code="recipeOrdersCode" :lang="lang" title="OrdersPage.vue" />
      <ul class="grid list-disc gap-1.5 ps-5 text-[15.5px] leading-relaxed gui-muted">
        <li>{{ tr("Store settings: GuiLabel + GuiRadioGroup (payment) + GuiSlider (budget) + GuiToggleGroup (working days) + GuiSwitch (notifications) + GuiAlert (saved).",
                  "إعدادات متجر: GuiLabel وGuiRadioGroup للدفع وGuiSlider للميزانية وGuiToggleGroup لأيام الشغل وGuiSwitch للإشعارات وGuiAlert لرسالة الحفظ.") }}</li>
        <li>{{ tr("Product gallery: GuiBreadcrumb + GuiCarousel with GuiAspectRatio slides + GuiBadge for stock state + GuiPagination for the listing below.",
                  "معرض منتج: GuiBreadcrumb وGuiCarousel بشرائح GuiAspectRatio وGuiBadge لحالة المخزون وGuiPagination للقائمة اللي تحت.") }}</li>
        <li>{{ tr("Long detail panel: GuiCollapsible sections inside GuiScrollArea, with GuiSeparator between groups and GuiTooltip on icon buttons.",
                  "لوحة تفاصيل طويلة: أقسام GuiCollapsible جوه GuiScrollArea، وGuiSeparator بين المجموعات، وGuiTooltip على أزرار الأيقونات.") }}</li>
      </ul>
    </section>

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("7 · Coming from shadcn — migration map", "٧ · جاي من shadcn — خريطة النقل") }}</h3>
      <p class="text-[15.5px] leading-relaxed gui-muted">
        {{ tr("Names map one-to-one for the everyday set. Two honest differences: GridUI components take data props and slots instead of compound sub-components (Dialog is :open + @close, not DialogTrigger/DialogContent), and controlled values are v-model. Arabic RTL is the default; pass lang=\"en\" for English.",
              "الأسماء بتقابل بعض واحد لواحد في المجموعة اليومية. وفرقين بصراحة: مكوّنات GridUI بتاخد props بيانات وslots بدل مكوّنات compound فرعية (Dialog بـ:open و@close، مش DialogTrigger وDialogContent)، والقيم المتحكم فيها بـv-model. والعربي RTL هو الافتراضي؛ مرّر lang=\"en\" للإنجليزي.") }}
      </p>
      <div class="gui-table-wrap" tabindex="0" role="region" :aria-label="tr('Migration map', 'خريطة النقل')">
        <table class="gui-table gui-table-simple">
          <thead><tr>
            <th scope="col">shadcn</th><th scope="col">GridUI Vue</th>
            <th scope="col">{{ tr("Notes", "ملحوظات") }}</th>
          </tr></thead>
          <tbody>
            <tr v-for="row in migration" :key="row[0]">
              <td><code dir="ltr" class="text-[13px] font-semibold">{{ row[0] }}</code></td>
              <td><code dir="ltr" class="text-[13px] font-semibold">{{ row[1] }}</code></td>
              <td class="text-sm gui-muted">{{ row[2] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="text-[15.5px] leading-relaxed gui-muted">
        {{ tr("Not here yet as standalone primitives: hover card, menubar, navigation menu, resizable panels and a ready-made sidebar. If your screen needs one of those today, that is the gap — everything else on the everyday shelf is covered above.",
              "لسه مش موجودة كأساسيات مستقلة: hover card وmenubar وnavigation menu ولوحات قابلة لتغيير الحجم وسايدبار جاهز. لو شاشتك محتاجة واحدة من دول النهارده، دي الفجوة — وباقي الرف اليومي متغطي فوق.") }}
      </p>
    </section>

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("8 · Install it standalone", "٨ · ركّبها لوحدها") }}</h3>
      <p class="text-[15.5px] leading-relaxed gui-muted">
        {{ tr("Everything is MIT licensed with source. Until an npm release is decided, consume it as a local package or copy the primitives you need — no registry, no CLI, no account.",
              "كل حاجة مرخّصة MIT وبالمصدر. ولحد ما يتقرر إصدار npm، استخدمها كباكدج محلية أو انسخ الأساسيات اللي محتاجها — من غير registry ولا CLI ولا حساب.") }}
      </p>
      <CodeBlock :code="standaloneCode" :lang="lang" title="bash" />
    </section>

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("9 · Develop in this repo", "٩ · التطوير في الريبو") }}</h3>
      <CodeBlock :code="devCode" :lang="lang" title="bash" />
    </section>

    <section class="grid content-start gap-3.5 border p-5 sm:p-6 xl:mb-6 xl:break-inside-avoid xl:p-7" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("Honest limits", "حدود بصراحة") }}</h3>
      <ul class="grid list-disc gap-1.5 ps-5 text-[15.5px] leading-relaxed gui-muted">
        <li>{{ tr("No npm release and no CLI/registry for Vue yet — copy from src/ or build the library locally.",
                  "مفيش إصدار npm ولا CLI/registry لـVue لسه — انسخ من src/ أو ابني المكتبة محليًا.") }}</li>
        <li>{{ tr("Charts are pure SVG, not a charting library.",
                  "الرسوم SVG خفيفة من غير مكتبات، مش مكتبة رسوم.") }}</li>
        <li>{{ tr("Demo data is fictional. Approval-style UI renders decisions; always enforce authorization and money movement on your server.",
                  "البيانات تجريبية. واجهات الموافقة بتعرض القرارات؛ والصلاحيات وحركة الفلوس لازم تتنفذ على السيرفر بتاعك.") }}</li>
        <li>{{ tr("Advanced blocks/pages are not in this Vue package yet; they are MIT licensed with full source in React — see the license page.",
                  "البلوكات المتقدمة والصفحات مش في باكدج Vue دي لسه؛ هي مرخّصة MIT بمصدرها الكامل في React — شوف صفحة الترخيص.") }}</li>
        <li>{{ tr("GuiSelect is a styled native select (great on mobile, no custom listbox); GuiSlider is single-value; GuiCarousel takes an items array plus a scoped slot rather than arbitrary slide children.",
                  "‏GuiSelect قائمة أصلية بشكل الثيم (ممتازة على الموبايل، من غير listbox مخصصة)؛ وGuiSlider قيمة واحدة؛ وGuiCarousel بياخد مصفوفة items وscoped slot بدل شرائح أطفال حرة.") }}</li>
        <li>{{ tr("Hover card, menubar, navigation menu, resizable panels and a ready-made sidebar are not standalone primitives yet.",
                  "‏hover card وmenubar وnavigation menu واللوحات القابلة لتغيير الحجم والسايدبار الجاهز لسه مش أساسيات مستقلة.") }}</li>
      </ul>
    </section>
    </div>
  </div>
</template>
