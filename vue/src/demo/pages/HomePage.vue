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
  ["table-orders", "table-products", "resource-table", "approval-card", "money-field", "kanban"]
    .map((id) => byId(id)!).filter(Boolean));
</script>

<template>
  <div class="grid gap-12 xl:gap-16">
    <!-- hero -->
    <section class="grid gap-6 pt-5 sm:pt-10 xl:pt-14">
      <p class="gui-eyebrow">{{ tr("GridUI for Vue 3", "مكتبة مكوّنات Vue 3") }}</p>
      <h2 class="max-w-5xl text-[34px] font-extrabold leading-tight sm:text-[48px] xl:text-[60px] 2xl:text-[68px]">
        {{ tr("Connected back-office blocks — Arabic RTL built in.",
              "بلوكات لوحات تحكم مترابطة — والعربي RTL من الأساس.") }}
      </h2>
      <p class="max-w-4xl text-[17px] leading-relaxed gui-muted xl:text-lg">
        {{ tr(`${COMPONENTS.length} component pages: 17 core blocks (including six specialised table pages), ${byCategory("primitives").length} primitives and 15 extras. Every block ships Arabic and English, logical CSS, ar-EG formatting and loading / empty / error states.`,
              `${COMPONENTS.length} صفحة مكوّن: ١٧ بلوك أساسي (منهم ست صفحات جداول متخصصة) و${byCategory("primitives").length} أساسيات و١٥ إضافة. كل بلوك بالعربي والإنجليزي، وCSS منطقي، وتنسيق ar-EG، وحالات تحميل وفراغ وخطأ.`) }}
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
