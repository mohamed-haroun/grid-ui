<script setup lang="ts">
import { computed } from "vue";
import { ArrowLeft, ArrowRight, Banknote, Blocks, Palette, PackageCheck, ShoppingBag, Users } from "lucide-vue-next";
import { GuiButton, StatCard, type Lang } from "../../index";
import { CATEGORIES, COMPONENTS, byCategory, byId } from "../catalog";
import { href } from "../router";
import ComponentCard from "../ComponentCard.vue";

const props = defineProps<{ lang: Lang }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);
const featured = computed(() =>
  ["table-orders", "gui-input-otp", "resource-table", "approval-card", "money-field", "gui-carousel"]
    .map((id) => byId(id)!).filter(Boolean));
const counts = computed(() => ({
  total: COMPONENTS.length,
  primitives: byCategory("primitives").length,
  core: byCategory("core").length,
  extras: byCategory("extras").length,
}));
</script>

<template>
  <div class="grid gap-12 xl:gap-16">
    <!-- hero -->
    <section class="grid gap-6 pt-5 sm:pt-10 xl:pt-14">
      <p class="gui-eyebrow">{{ tr("GridUI for Vue 3", "مكتبة مكوّنات Vue 3") }}</p>
      <h2 class="max-w-5xl text-[34px] font-extrabold leading-tight sm:text-[48px] xl:text-[60px] 2xl:text-[68px]">
        {{ tr("Everything you'd reach for shadcn for — plus connected blocks on top, Arabic RTL built in.",
              "كل اللي هتدور عليه في shadcn — وفوقه بلوكات مترابطة جاهزة، والعربي RTL من الأساس.") }}
      </h2>
      <p class="max-w-4xl text-[17px] leading-relaxed gui-muted xl:text-lg">
        {{ tr(`${counts.total} component pages: ${counts.primitives} primitives (badge to carousel to OTP), ${counts.core} connected block pages and ${counts.extras} extras. Start with a primitive, compose a block, ship a page — Arabic and English, logical CSS, ar-EG formatting and loading / empty / error states throughout. MIT licensed, source included.`,
              `${counts.total} صفحة مكوّن: ${counts.primitives} أساسيات (من الشارة للكاروسيل لكود التحقق) و${counts.core} صفحة بلوكات مترابطة و${counts.extras} إضافة. ابدأ بأساس، ركّب بلوك، واطلع بصفحة — بالعربي والإنجليزي، وCSS منطقي، وتنسيق ar-EG، وحالات تحميل وفراغ وخطأ في كل حتة. مرخّصة MIT والمصدر معاها.`) }}
      </p>
      <div class="flex flex-wrap gap-2.5 max-sm:[&>*]:flex-1">
        <a :href="href.catalog()" class="gui-btn gui-btn-primary gui-btn-lg">
          {{ tr("Browse the catalog", "تصفّح الكتالوج") }}
          <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="17" aria-hidden="true" />
        </a>
        <a :href="href.docs" class="gui-btn gui-btn-ghost gui-btn-lg">{{ tr("Read the docs", "اقرأ التوثيق") }}</a>
        <a :href="href.themes" class="gui-btn gui-btn-soft gui-btn-lg">
          <Palette :size="17" aria-hidden="true" />{{ tr("Themes", "الثيمات") }}
        </a>
      </div>
      <div class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 xl:gap-5 [&>*]:min-w-0">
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
      <p class="text-sm gui-muted">
        {{ tr("Live components above — fictional demo data. The whole site switches theme and language from the header.",
              "المكوّنات اللي فوق حية — بيانات تجريبية. الموقع كله بيبدّل الثيم واللغة من فوق.") }}
      </p>
    </section>

    <!-- primitives -> blocks -> pages -->
    <section class="grid gap-5">
      <h3 class="text-[22px] font-bold xl:text-2xl">{{ tr("Primitives → blocks → pages", "أساسيات ← بلوكات ← صفحات") }}</h3>
      <div class="grid gap-4 md:grid-cols-3 xl:gap-5 [&>*]:min-w-0">
        <a :href="href.catalog('primitives')" class="grid content-start gap-2.5 border p-6 transition-transform hover:-translate-y-0.5 xl:p-7"
          style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
          <span class="gui-eyebrow">1 · {{ tr("Primitives", "الأساسيات") }} · {{ counts.primitives }}</span>
          <span class="text-[17px] font-bold">{{ tr("The shadcn shelf, Arabic-first", "رف shadcn، بالعربي أولًا") }}</span>
          <span class="text-[15px] leading-relaxed gui-muted">{{ tr("Button, badge, alert, radio, slider, toggle, breadcrumb, pagination, tooltip, popover, collapsible, table, aspect ratio, scroll area, OTP and carousel — keyboard, focus and aria done, RTL and LTR both.", "زرار وشارة وتنبيه وراديو ومنزلق وتبديل ومسار تنقل وترقيم وتلميح وبوب أوفر وطي وجدول ونسبة أبعاد وتمرير وكود تحقق وكاروسيل — كيبورد وتركيز وaria جاهزين، عربي وإنجليزي.") }}</span>
        </a>
        <a :href="href.catalog('core')" class="grid content-start gap-2.5 border p-6 transition-transform hover:-translate-y-0.5 xl:p-7"
          style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
          <span class="gui-eyebrow">2 · {{ tr("Blocks", "البلوكات") }} · {{ counts.core }}</span>
          <span class="text-[17px] font-bold">{{ tr("Connected, not just styled", "مترابطة، مش مجرد شكل") }}</span>
          <span class="text-[15px] leading-relaxed gui-muted">{{ tr("Resource table with drawer and bulk actions, specialised tables, forms with money/phone/OTP logic, filters, approvals with SLA, export that downloads real files.", "جدول موارد بدرج وإجراءات جماعية، وجداول متخصصة، ونماذج بمنطق فلوس وموبايل وكود تحقق، وفلاتر، وموافقات بـSLA، وتصدير بينزّل ملفات حقيقية.") }}</span>
        </a>
        <a :href="href.license" class="grid content-start gap-2.5 border p-6 transition-transform hover:-translate-y-0.5 xl:p-7"
          style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
          <span class="gui-eyebrow">3 · {{ tr("Pages", "الصفحات") }}</span>
          <span class="text-[17px] font-bold">{{ tr("Whole screens, honestly labelled", "شاشات كاملة، بمسمّيات صريحة") }}</span>
          <span class="text-[15px] leading-relaxed gui-muted">{{ tr("Dashboard, orders, invoice, login, settings and approvals pages are MIT with full source in the React package; the Vue port of those pages is still pending — the blocks above already compose them.", "صفحات الداشبورد والطلبات والفاتورة والدخول والإعدادات والموافقات مرخّصة MIT بمصدرها الكامل في باكدج React؛ ونسخة Vue من الصفحات دي لسه جاية — والبلوكات اللي فوق بتركّبها من دلوقتي.") }}</span>
        </a>
      </div>
    </section>

    <!-- why not shadcn alone -->
    <section class="grid gap-5 border p-6 sm:p-7 xl:p-8"
      style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <div class="grid gap-2">
        <p class="gui-eyebrow">{{ tr("Why you don't need shadcn next to it", "ليه مش محتاج shadcn جنبها") }}</p>
        <h3 class="text-[22px] font-bold xl:text-2xl">{{ tr("One shelf instead of two", "رف واحد بدل رفين") }}</h3>
      </div>
      <div class="grid gap-4 md:grid-cols-3 xl:gap-6 [&>*]:min-w-0">
        <div class="grid content-start gap-1.5">
          <span class="font-bold">{{ tr("The primitives are here", "الأساسيات موجودة هنا") }}</span>
          <span class="text-[15px] leading-relaxed gui-muted">{{ tr("The everyday set — badge, alert, label, separator, radio group, slider, toggle and toggle group, breadcrumb, pagination, tooltip, popover, collapsible, table, aspect ratio, scroll area, input OTP, carousel, plus Dialog / Sheet / DropdownMenu aliases — so a second component library has nothing left to add.", "المجموعة اليومية — شارة وتنبيه وتسمية وفاصل ومجموعة راديو ومنزلق وتبديل ومجموعته ومسار تنقل وترقيم وتلميح وبوب أوفر وطي وجدول ونسبة أبعاد ومنطقة تمرير وكود تحقق وكاروسيل، وفوقهم أسماء Dialog وSheet وDropdownMenu — فمفيش حاجة تانية مكتبة مكوّنات تانية هتضيفها.") }}</span>
        </div>
        <div class="grid content-start gap-1.5">
          <span class="font-bold">{{ tr("Arabic is the default, not a patch", "العربي هو الافتراضي، مش ترقيع") }}</span>
          <span class="text-[15px] leading-relaxed gui-muted">{{ tr("RTL layout, ar-EG numbers and money, Egyptian phone detection, amount-in-words, bidi-safe codes — decided once, in every component, instead of fixed screen by screen.", "تخطيط RTL وأرقام وفلوس ar-EG وكشف شبكة الموبايل المصري والمبلغ مكتوب بالعربي وأكواد آمنة الاتجاه — محسومة مرة واحدة في كل مكوّن، بدل ما تتصلح شاشة شاشة.") }}</span>
        </div>
        <div class="grid content-start gap-1.5">
          <span class="font-bold">{{ tr("Blocks carry the business logic", "البلوكات شايلة منطق الشغل") }}</span>
          <span class="text-[15px] leading-relaxed gui-muted">{{ tr("Primitives alone still leave you wiring tables, drawers, filters, approvals and export. Here they arrive connected, with loading / empty / error states and demo data you can swap for your API.", "الأساسيات لوحدها بتسيبك توصّل الجداول والأدراج والفلاتر والموافقات والتصدير بنفسك. هنا بيوصلوا مترابطين، بحالات تحميل وفراغ وخطأ وبيانات تجريبية تبدّلها بالـAPI بتاعك.") }}</span>
        </div>
      </div>
      <p class="text-sm gui-muted">
        {{ tr("Coming from shadcn? The docs carry a name-by-name migration map and copy-ready recipes.",
              "جاي من shadcn؟ التوثيق فيه خريطة نقل اسم باسم ووصفات جاهزة للنسخ.") }}
        <a :href="href.docs" class="font-semibold hover:underline" style="color: var(--primary)">{{ tr("Open the docs", "افتح التوثيق") }}</a>
      </p>
    </section>

    <!-- recipes -->
    <section class="grid gap-5">
      <h3 class="text-[22px] font-bold xl:text-2xl">{{ tr("Recipes people actually ship", "وصفات بتطلع للناس فعلًا") }}</h3>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5 [&>*]:min-w-0">
        <a :href="href.component('gui-input-otp')" class="grid content-start gap-2 border p-5 transition-transform hover:-translate-y-0.5 xl:p-6"
          style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
          <span class="font-bold">{{ tr("OTP login", "دخول بكود تحقق") }}</span>
          <span class="text-sm leading-relaxed gui-muted">GuiInputOtp + GuiAlert + GuiButton — {{ tr("paste the code, get the complete event, verify.", "الصق الكود، خد حدث الاكتمال، وتحقّق.") }}</span>
        </a>
        <a :href="href.component('resource-table')" class="grid content-start gap-2 border p-5 transition-transform hover:-translate-y-0.5 xl:p-6"
          style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
          <span class="font-bold">{{ tr("Orders back office", "لوحة طلبات") }}</span>
          <span class="text-sm leading-relaxed gui-muted">ResourceTable + RowDrawer + BulkActions + ExportMenu</span>
        </a>
        <a :href="href.component('form-settings')" class="grid content-start gap-2 border p-5 transition-transform hover:-translate-y-0.5 xl:p-6"
          style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
          <span class="font-bold">{{ tr("Store settings", "إعدادات متجر") }}</span>
          <span class="text-sm leading-relaxed gui-muted">GuiLabel + GuiRadioGroup + GuiSlider + GuiToggleGroup + GuiSwitch</span>
        </a>
        <a :href="href.component('gui-carousel')" class="grid content-start gap-2 border p-5 transition-transform hover:-translate-y-0.5 xl:p-6"
          style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
          <span class="font-bold">{{ tr("Product gallery", "معرض منتج") }}</span>
          <span class="text-sm leading-relaxed gui-muted">GuiCarousel + GuiAspectRatio + GuiBadge + GuiBreadcrumb</span>
        </a>
      </div>
    </section>

    <!-- categories -->
    <section class="grid gap-5">
      <div class="flex flex-wrap items-end gap-2">
        <h3 class="text-[22px] font-bold xl:text-2xl">{{ tr("Three shelves", "ثلاثة رفوف") }}</h3>
        <a :href="href.catalog()" class="ms-auto text-sm font-semibold" style="color: var(--primary)">
          {{ tr("All components", "كل المكوّنات") }}
        </a>
      </div>
      <div class="grid gap-4 md:grid-cols-3 xl:gap-5 [&>*]:min-w-0">
        <a v-for="cat in CATEGORIES" :key="cat.id" :href="href.catalog(cat.id)"
          class="grid content-start gap-2.5 border p-6 transition-transform hover:-translate-y-0.5 xl:p-7"
          style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
          <Blocks :size="20" aria-hidden="true" style="color: var(--primary)" />
          <span class="text-[17px] font-bold xl:text-lg">
            {{ tr(cat.en, cat.ar) }}
            <span class="gui-tag ms-1">{{ byCategory(cat.id).length }}</span>
          </span>
          <span class="text-[15px] leading-relaxed gui-muted">{{ tr(cat.descEn, cat.descAr) }}</span>
        </a>
      </div>
    </section>

    <!-- featured -->
    <section class="grid gap-5">
      <h3 class="text-[22px] font-bold xl:text-2xl">{{ tr("Start with these", "ابدأ بدول") }}</h3>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5 2xl:grid-cols-6 [&>*]:min-w-0">
        <ComponentCard v-for="item in featured" :key="item.id" :item="item" :lang="lang" />
      </div>
    </section>

    <!-- advanced teaser -->
    <section class="grid gap-3 border border-dashed p-6 sm:p-7 xl:p-8"
      style="border-color: var(--line); border-radius: var(--radius-lg)">
      <p class="gui-eyebrow">Advanced + pages</p>
      <h3 class="text-[19px] font-bold xl:text-xl">{{ tr("Advanced + pages: MIT in React; Vue port pending", "المتقدم والصفحات: MIT في React؛ نسخة Vue لسه") }}</h3>
      <p class="max-w-4xl text-[15px] leading-relaxed gui-muted">
        {{ tr("GridUI is MIT licensed. Advanced blocks/pages are open in the React demo and published with full source on public GitHub; they are not ported to Vue yet.",
              "GridUI مرخّصة MIT. البلوكات المتقدمة والصفحات مفتوحة في عرض React ومنشورة بمصدرها الكامل على GitHub العام؛ لسه ما اتنقلتش لـVue.") }}
      </p>
      <div>
        <a :href="href.license"><GuiButton variant="soft">{{ tr("See the license", "شوف الترخيص") }}</GuiButton></a>
      </div>
    </section>
  </div>
</template>
