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
  <div class="grid gap-10">
    <!-- hero -->
    <section class="grid gap-5 pt-4 sm:pt-8">
      <p class="gui-eyebrow">{{ tr("GridUI for Vue 3", "مكتبة مكوّنات Vue 3") }}</p>
      <h2 class="max-w-3xl text-[30px] font-extrabold leading-tight sm:text-[42px]">
        {{ tr("Connected back-office blocks — Arabic RTL built in.",
              "بلوكات لوحات تحكم مترابطة — والعربي RTL من الأساس.") }}
      </h2>
      <p class="max-w-2xl text-[16px] leading-relaxed gui-muted">
        {{ tr(`${COMPONENTS.length} free component pages: 17 core blocks (including six specialised table pages), ${byCategory("primitives").length} primitives and 15 extras. Every block ships Arabic and English, logical CSS, ar-EG formatting and loading / empty / error states.`,
              `${COMPONENTS.length} صفحة مكوّن مجانية: ١٧ بلوك أساسي (منهم ست صفحات جداول متخصصة) و${byCategory("primitives").length} أساسيات و١٥ إضافة. كل بلوك بالعربي والإنجليزي، وCSS منطقي، وتنسيق ar-EG، وحالات تحميل وفراغ وخطأ.`) }}
      </p>
      <div class="flex flex-wrap gap-2.5">
        <a :href="href.catalog()" class="gui-btn gui-btn-primary gui-btn-lg">
          {{ tr("Browse the catalog", "تصفّح الكتالوج") }}
          <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="17" aria-hidden="true" />
        </a>
        <a :href="href.docs" class="gui-btn gui-btn-ghost gui-btn-lg">{{ tr("Read the docs", "اقرأ التوثيق") }}</a>
        <a :href="href.themes" class="gui-btn gui-btn-soft gui-btn-lg">
          <Palette :size="17" aria-hidden="true" />{{ tr("Themes", "الثيمات") }}
        </a>
      </div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard :lang="lang" variant="gradient" :icon="Banknote"
          :label="tr('Sales today', 'مبيعات النهارده')" :value="tr('EGP 48.5k', '٤٨٫٥ ألف ج.م')" :delta="12"
          :spark="[12, 18, 15, 22, 26, 24, 31]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
        <StatCard :lang="lang" :icon="ShoppingBag" :label="tr('Orders', 'الطلبات')" :value="tr('128', '١٢٨')" :delta="8"
          :spark="[40, 52, 48, 61, 58, 70, 76]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
        <StatCard class="hidden sm:block" :lang="lang" :icon="PackageCheck" :label="tr('Delivered', 'تم توصيلها')" :value="tr('96', '٩٦')" :delta="-3"
          :spark="[30, 28, 34, 31, 29, 27, 26]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
        <StatCard class="hidden sm:block" :lang="lang" variant="compact" :icon="Users" :label="tr('New customers', 'عملاء جداد')" :value="tr('23', '٢٣')" :delta="20"
          :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
      </div>
      <p class="text-[13px] gui-muted">
        {{ tr("Live components above — fictional demo data. The whole site switches theme and language from the header.",
              "المكوّنات اللي فوق حية — بيانات تجريبية. الموقع كله بيبدّل الثيم واللغة من فوق.") }}
      </p>
    </section>

    <!-- categories -->
    <section class="grid gap-4">
      <div class="flex flex-wrap items-end gap-2">
        <h3 class="text-[20px] font-bold">{{ tr("Three shelves", "ثلاثة رفوف") }}</h3>
        <a :href="href.catalog()" class="ms-auto text-sm font-semibold" style="color: var(--primary)">
          {{ tr("All components", "كل المكوّنات") }}
        </a>
      </div>
      <div class="grid gap-3 md:grid-cols-3 [&>*]:min-w-0">
        <a v-for="cat in CATEGORIES" :key="cat.id" :href="href.catalog(cat.id)"
          class="grid content-start gap-2 border p-5 transition-transform hover:-translate-y-0.5"
          style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
          <Blocks :size="20" aria-hidden="true" style="color: var(--primary)" />
          <span class="text-[16px] font-bold">
            {{ tr(cat.en, cat.ar) }}
            <span class="gui-tag ms-1">{{ byCategory(cat.id).length }}</span>
          </span>
          <span class="text-sm leading-relaxed gui-muted">{{ tr(cat.descEn, cat.descAr) }}</span>
        </a>
      </div>
    </section>

    <!-- featured -->
    <section class="grid gap-4">
      <h3 class="text-[20px] font-bold">{{ tr("Start with these", "ابدأ بدول") }}</h3>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
        <ComponentCard v-for="item in featured" :key="item.id" :item="item" :lang="lang" />
      </div>
    </section>

    <!-- pro teaser -->
    <section class="grid gap-3 border border-dashed p-5 sm:p-6"
      style="border-color: var(--line); border-radius: var(--radius-lg)">
      <p class="gui-eyebrow">Pro</p>
      <h3 class="text-[18px] font-bold">{{ tr("Pro: open for local React testing; Vue port pending", "Pro: مفتوحة للاختبار المحلي في React؛ نسخة Vue لسه") }}</h3>
      <p class="max-w-2xl text-sm leading-relaxed gui-muted">
        {{ tr("Everything on this Vue site is free. Pro blocks/pages are open free for local testing in the React demo only; they are not ported to Vue yet, not published on public GitHub, and no price is announced.",
              "كل اللي في موقع Vue دا مجاني. بلوكات وصفحات Pro مفتوحة مجانًا للاختبار المحلي في عرض React بس؛ لسه ما اتنقلتش لـVue، ومش منشورة على GitHub العام، ومفيش سعر معلن.") }}
      </p>
      <div>
        <a :href="href.pricing"><GuiButton variant="soft">{{ tr("See pricing", "شوف التسعير") }}</GuiButton></a>
      </div>
    </section>
  </div>
</template>
