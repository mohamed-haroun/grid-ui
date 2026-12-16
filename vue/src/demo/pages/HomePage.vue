<script setup lang="ts">
import { computed, ref } from "vue";
import { ArrowLeft, ArrowRight, Banknote, Check, Copy, PackageCheck, ShoppingBag, Users } from "lucide-vue-next";
import { GuiButton, StatCard, type Lang } from "../../index";
import { COMPONENTS, TOTAL_VARIANTS, byCategory, byId } from "../catalog";
import { href } from "../router";
import ComponentCard from "../ComponentCard.vue";

const props = defineProps<{ lang: Lang }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);
const featured = computed(() =>
  ["table-orders", "gui-input-otp", "resource-table", "approval-card", "money-field", "gui-carousel"]
    .map((id) => byId(id)!).filter(Boolean));
const counts = computed(() => ({
  total: COMPONENTS.length,
  variants: TOTAL_VARIANTS,
  primitives: byCategory("primitives").length,
  core: byCategory("core").length,
  extras: byCategory("extras").length,
}));
/* Honest route today: no Vue CLI/registry yet (see Docs). */
const installCommand = "npm install file:../grid-ui-v2/vue";
const installCopied = ref(false);
async function copyInstall() {
  try {
    await navigator.clipboard.writeText(installCommand);
    installCopied.value = true;
    setTimeout(() => (installCopied.value = false), 1600);
  } catch { /* clipboard unavailable */ }
}
const shelves = computed(() => [
  {
    n: "1", to: href.catalog("primitives"), count: counts.value.primitives,
    label: tr("Primitives", "الأساسيات"),
    title: tr("Everyday primitives, Arabic-first", "الأساسيات اليومية، بالعربي أولًا"),
    body: tr("Button, badge, alert, radio, slider, toggle, breadcrumb, pagination, tooltip, popover, collapsible, table, aspect ratio, scroll area, OTP and carousel — keyboard, focus and aria done, RTL and LTR both.", "زرار وشارة وتنبيه وراديو ومنزلق وتبديل ومسار تنقل وترقيم وتلميح وبوب أوفر وطي وجدول ونسبة أبعاد وتمرير وكود تحقق وكاروسيل — كيبورد وتركيز وaria جاهزين، عربي وإنجليزي."),
  },
  {
    n: "2", to: href.catalog("core"), count: counts.value.core,
    label: tr("Blocks", "البلوكات"),
    title: tr("Connected, not just styled", "مترابطة، مش مجرد شكل"),
    body: tr("Resource table with drawer and bulk actions, specialised tables, forms with money/phone/OTP logic, filters, approvals with SLA, export that downloads real files.", "جدول موارد بدرج وإجراءات جماعية، وجداول متخصصة، ونماذج بمنطق فلوس وموبايل وكود تحقق، وفلاتر، وموافقات بـSLA، وتصدير بينزّل ملفات حقيقية."),
  },
  {
    n: "3", to: href.license, count: undefined as number | undefined,
    label: tr("Pages", "الصفحات"),
    title: tr("Whole screens, honestly labelled", "شاشات كاملة، بمسمّيات صريحة"),
    body: tr("Dashboard, orders, invoice, login, settings and approvals pages are MIT with full source in the React package; the Vue port of those pages is still pending — the blocks above already compose them.", "صفحات الداشبورد والطلبات والفاتورة والدخول والإعدادات والموافقات مرخّصة MIT بمصدرها الكامل في باكدج React؛ ونسخة Vue من الصفحات دي لسه جاية — والبلوكات اللي فوق بتركّبها من دلوقتي."),
  },
]);
const recipes = computed(() => [
  { to: href.component("gui-input-otp"), title: tr("OTP login", "دخول بكود تحقق"),
    body: `GuiInputOtp + GuiAlert + GuiButton — ${tr("paste the code, get the complete event, verify.", "الصق الكود، خد حدث الاكتمال، وتحقّق.")}` },
  { to: href.component("resource-table"), title: tr("Orders back office", "لوحة طلبات"),
    body: "ResourceTable + RowDrawer + BulkActions + ExportMenu" },
  { to: href.component("form-settings"), title: tr("Store settings", "إعدادات متجر"),
    body: "GuiLabel + GuiRadioGroup + GuiSlider + GuiToggleGroup + GuiSwitch" },
  { to: href.component("gui-carousel"), title: tr("Product gallery", "معرض منتج"),
    body: "GuiCarousel + GuiAspectRatio + GuiBadge + GuiBreadcrumb" },
]);
</script>

<template>
  <div class="grid gap-16 lg:gap-20">
    <!-- hero: centred, kicker pill, one gradient word, install pill,
         stats, then the live panel — no side navigation on home -->
    <section class="gui-hero grid justify-items-center gap-0 px-2 pt-10 text-center sm:pt-14 lg:pt-[72px]">
      <p class="gui-kicker">{{ tr("Arabic-first UI library · Vue 3", "مكتبة واجهات عربية أولًا · Vue 3") }}</p>
      <h1 class="gui-hero-title mt-7">
        <template v-if="lang === 'ar'">من زرار لصفحة كاملة،<br />في <em class="gui-hero-accent">نظام واحد</em> متكامل</template>
        <template v-else>From a button to a whole page,<br />in <em class="gui-hero-accent">one system</em></template>
      </h1>
      <p class="gui-hero-sub mt-6">
        {{ tr(`Everything you need to build work screens — ${counts.total} component pages and ${counts.variants} variants: primitives plus connected blocks you copy into your project and make your own. Arabic RTL and English from the first line, MIT licensed with source.`,
              `كل اللي تحتاجه لبناء شاشات شغل — ${counts.total} صفحة مكوّن و${counts.variants} نسخة: عناصر جاهزة وبلوكات مترابطة تنسخها في مشروعك وتعدّلها براحتك. عربي RTL وإنجليزي من أول سطر، ومرخّصة MIT بالمصدر.`) }}
      </p>
      <div class="mt-9 flex flex-wrap items-center justify-center gap-3.5">
        <a :href="href.catalog()" class="gui-btn gui-btn-accent gui-btn-lg">
          {{ tr("Browse the catalog", "تصفّح الكتالوج") }}
          <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="18" aria-hidden="true" />
        </a>
        <a :href="href.docs" class="gui-btn gui-btn-ghost gui-btn-lg">{{ tr("Read the docs", "اقرأ التوثيق") }}</a>
      </div>
      <button type="button" class="gui-install mt-8" dir="ltr" @click="copyInstall"
        :aria-label="tr('Copy install command', 'انسخ أمر التثبيت')">
        <span>$ {{ installCommand }}</span>
        <span class="gui-install-copy">
          <Check v-if="installCopied" :size="16" aria-hidden="true" />
          <Copy v-else :size="16" aria-hidden="true" />
        </span>
        <span class="sr-only" role="status">{{ installCopied ? tr("Copied", "اتنسخ") : "" }}</span>
      </button>
      <div class="gui-hero-stats mt-11">
        <div><b>{{ counts.total }}</b><small>{{ tr("components", "عنصرًا") }}</small></div>
        <div><b>{{ counts.variants }}</b><small>{{ tr("variants", "نسخة جاهزة") }}</small></div>
        <div><b>{{ counts.primitives }}</b><small>{{ tr("primitives", "أساسيات") }}</small></div>
        <div><b>MIT</b><small>{{ tr("licensed, source included", "مرخّصة والمصدر معاها") }}</small></div>
      </div>

      <div class="gui-hero-preview mt-12 grid w-full gap-5 p-5 text-start sm:p-7">
        <div class="flex flex-wrap items-center gap-3">
          <div>
            <h2 class="text-[22px] font-extrabold leading-snug">{{ tr("Orders", "الطلبات") }}</h2>
            <p class="text-sm gui-muted">{{ tr("Live components — fictional demo data", "مكوّنات حية — بيانات تجريبية") }}</p>
          </div>
          <span class="ms-auto inline-flex items-center gap-2 text-sm font-bold" style="color: var(--primary)">
            <span aria-hidden="true" class="gui-dot gui-dot-pulse" style="background: var(--primary); color: var(--primary)"></span>
            {{ tr("Live", "مباشر") }}
          </span>
          <a :href="href.catalog()" class="text-sm font-bold hover:underline" style="color: var(--primary)">
            {{ tr("Open the catalog", "افتح الكتالوج") }}
          </a>
        </div>
        <div class="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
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
      </div>
    </section>

    <!-- primitives -> blocks -> pages -->
    <section class="grid gap-6">
      <div class="gui-section-head">
        <p class="gui-eyebrow">{{ tr("How it is organised", "متقسمة إزاي") }}</p>
        <h2 class="gui-section-title">{{ tr("Primitives → blocks → pages", "أساسيات ← بلوكات ← صفحات") }}</h2>
      </div>
      <div class="grid gap-5 md:grid-cols-3 [&>*]:min-w-0">
        <a v-for="shelf in shelves" :key="shelf.n" :href="shelf.to"
          class="gui-panel grid content-start gap-3 p-6 sm:p-7">
          <span class="gui-eyebrow">
            {{ shelf.n }} · {{ shelf.label }}<template v-if="shelf.count"> · {{ shelf.count }}</template>
          </span>
          <span class="text-[18px] font-extrabold">{{ shelf.title }}</span>
          <span class="text-[15.5px] leading-loose gui-muted">{{ shelf.body }}</span>
        </a>
      </div>
    </section>

    <!-- why GridUI -->
    <section class="gui-panel grid gap-8 p-6 sm:p-10">
      <div class="gui-section-head">
        <p class="gui-eyebrow">{{ tr("Why GridUI", "ليه GridUI؟") }}</p>
        <h2 class="gui-section-title">{{ tr("One complete system", "نظام واحد متكامل") }}</h2>
      </div>
      <div class="grid gap-8 md:grid-cols-3 [&>*]:min-w-0">
        <div class="grid content-start gap-2">
          <span class="text-[16.5px] font-extrabold">{{ tr("The primitives are here", "الأساسيات موجودة هنا") }}</span>
          <span class="text-[15.5px] leading-loose gui-muted">{{ tr("The everyday set — badge, alert, label, separator, radio group, slider, toggle and toggle group, breadcrumb, pagination, tooltip, popover, collapsible, table, aspect ratio, scroll area, input OTP, carousel, plus Dialog / Sheet / DropdownMenu aliases — so the everyday set is complete in one place.", "المجموعة اليومية — شارة وتنبيه وتسمية وفاصل ومجموعة راديو ومنزلق وتبديل ومجموعته ومسار تنقل وترقيم وتلميح وبوب أوفر وطي وجدول ونسبة أبعاد ومنطقة تمرير وكود تحقق وكاروسيل، وفوقهم أسماء Dialog وSheet وDropdownMenu — فالمجموعة اليومية كاملة في مكان واحد.") }}</span>
        </div>
        <div class="grid content-start gap-2">
          <span class="text-[16.5px] font-extrabold">{{ tr("Arabic is the default, not a patch", "العربي هو الافتراضي، مش ترقيع") }}</span>
          <span class="text-[15.5px] leading-loose gui-muted">{{ tr("RTL layout, ar-EG numbers and money, Egyptian phone detection, amount-in-words, bidi-safe codes — decided once, in every component, instead of fixed screen by screen.", "تخطيط RTL وأرقام وفلوس ar-EG وكشف شبكة الموبايل المصري والمبلغ مكتوب بالعربي وأكواد آمنة الاتجاه — محسومة مرة واحدة في كل مكوّن، بدل ما تتصلح شاشة شاشة.") }}</span>
        </div>
        <div class="grid content-start gap-2">
          <span class="text-[16.5px] font-extrabold">{{ tr("Blocks carry the business logic", "البلوكات شايلة منطق الشغل") }}</span>
          <span class="text-[15.5px] leading-loose gui-muted">{{ tr("Primitives alone still leave you wiring tables, drawers, filters, approvals and export. Here they arrive connected, with loading / empty / error states and demo data you can swap for your API.", "الأساسيات لوحدها بتسيبك توصّل الجداول والأدراج والفلاتر والموافقات والتصدير بنفسك. هنا بيوصلوا مترابطين، بحالات تحميل وفراغ وخطأ وبيانات تجريبية تبدّلها بالـAPI بتاعك.") }}</span>
        </div>
      </div>
      <p class="text-[15px] gui-muted">
        {{ tr("The docs carry a name-by-name index and copy-ready recipes.",
              "التوثيق فيه فهرس أسماء العناصر ووصفات جاهزة للنسخ.") }}
        <a :href="href.docs" class="font-bold hover:underline" style="color: var(--primary)">{{ tr("Open the docs", "افتح التوثيق") }}</a>
      </p>
    </section>

    <!-- recipes -->
    <section class="grid gap-6">
      <div class="gui-section-head">
        <p class="gui-eyebrow">{{ tr("Recipes", "وصفات") }}</p>
        <h2 class="gui-section-title">{{ tr("Recipes people actually ship", "وصفات بتطلع للناس فعلًا") }}</h2>
      </div>
      <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
        <a v-for="recipe in recipes" :key="recipe.to" :href="recipe.to"
          class="gui-panel grid content-start gap-2 p-6">
          <span class="text-[16.5px] font-extrabold">{{ recipe.title }}</span>
          <span class="text-[15px] leading-loose gui-muted">{{ recipe.body }}</span>
        </a>
      </div>
    </section>

    <!-- featured -->
    <section class="grid gap-6">
      <div class="flex flex-wrap items-end gap-3">
        <div class="gui-section-head">
          <p class="gui-eyebrow">{{ tr("Featured", "مختارات") }}</p>
          <h2 class="gui-section-title">{{ tr("Start with these", "ابدأ بدول") }}</h2>
        </div>
        <a :href="href.catalog()" class="ms-auto inline-flex items-center gap-1.5 text-[15px] font-bold hover:underline"
          style="color: var(--primary)">
          {{ tr("All components", "كل المكوّنات") }}
          <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="16" aria-hidden="true" />
        </a>
      </div>
      <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
        <ComponentCard v-for="item in featured" :key="item.id" :item="item" :lang="lang" />
      </div>
    </section>

    <!-- advanced teaser -->
    <section class="grid gap-3 border-t pt-10" style="border-color: var(--line)">
      <p class="gui-eyebrow">Advanced + pages</p>
      <h2 class="text-[20px] font-extrabold">{{ tr("Advanced + pages: MIT in React; Vue port pending", "المتقدم والصفحات: MIT في React؛ نسخة Vue لسه") }}</h2>
      <p class="max-w-4xl text-[15.5px] leading-loose gui-muted">
        {{ tr("GridUI is MIT licensed. Advanced blocks/pages are open in the React demo and published with full source on public GitHub; they are not ported to Vue yet.",
              "GridUI مرخّصة MIT. البلوكات المتقدمة والصفحات مفتوحة في عرض React ومنشورة بمصدرها الكامل على GitHub العام؛ لسه ما اتنقلتش لـVue.") }}
      </p>
      <div class="pt-1">
        <a :href="href.license"><GuiButton variant="soft">{{ tr("See the license", "شوف الترخيص") }}</GuiButton></a>
      </div>
    </section>
  </div>
</template>
