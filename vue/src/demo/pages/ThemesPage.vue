<script setup lang="ts">
import { Bell, ShoppingBag } from "lucide-vue-next";
import {
  GuiButton, GuiCard, GuiField, GuiIconButton, GuiInput, StatCard, StatusBadge,
  type Lang,
} from "../../index";
import { KIT_BRANDS, KIT_SHAPES, THEMES } from "../catalog";
import CodeBlock from "../CodeBlock.vue";

const props = defineProps<{ lang: Lang; theme: string; kitBrand: string; kitShape: string }>();
const emit = defineEmits<{
  "update:theme": [id: string];
  "update:kitBrand": [id: string];
  "update:kitShape": [id: string];
}>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);
/** Paper / primary / action swatches per theme, for the picker cards. */
const SWATCHES: Record<string, [string, string, string]> = {
  pure: ["#FFFFFF", "#5B4BDB", "#D64BA0"],
  warm: ["#FAF7F0", "#0B6B4F", "#E86A17"],
  "figma-kit": ["#F8FAFC", "#2563EB", "#0F172A"],
  "figma-karoon": ["#EAF1FB", "#1E40AF", "#92400E"],
  "figma-counter": ["#F6F2EA", "#1C1917", "#C2410C"],
  violet: ["#F7F4FF", "#6D28D9", "#C2410C"],
  ocean: ["#EFF6F6", "#0E7490", "#C2410C"],
  dark: ["#0D1411", "#2FBF9B", "#C2410C"],
};
</script>

<template>
  <div class="gui-page">
    <header class="gui-page-head">
      <p class="gui-eyebrow">{{ tr("Themes", "الثيمات") }}</p>
      <h2 class="gui-page-title">{{ tr("Themes", "الثيمات") }}</h2>
      <p class="gui-page-desc">
        {{ tr("Eight themes, switched with one attribute on <html>. Pure white is the GridUI identity and the default; three others apply Figma designs as structurally different looks — geometry, density, borders and type, not a colour swap. Pick one and the whole site changes instantly.",
              "ثمانية ثيمات بتتبدل بخاصية واحدة على <html>. الأبيض النقي هو هوية GridUI والافتراضي؛ وثلاثة غيره بيطبقوا تصاميم Figma بأشكال مختلفة بنيويًا — هندسة وكثافة وحدود وخط، مش تبديل ألوان. اختر واحد والموقع كله بيتغير فورًا.") }}
      </p>
    </header>

    <section class="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 [&>*]:min-w-0"
      :aria-label="tr('Theme picker', 'اختيار الثيم')">
      <button v-for="entry in THEMES" :key="entry.id" type="button"
        class="gui-panel grid h-full content-start gap-3 p-5 text-start sm:p-6"
        :style="theme === entry.id
          ? { borderColor: 'var(--primary)', boxShadow: '0 0 0 2px var(--primary)' }
          : undefined"
        :aria-pressed="theme === entry.id" @click="emit('update:theme', entry.id)">
        <span class="gui-swatch" aria-hidden="true">
          <span v-for="color in SWATCHES[entry.id]" :key="color" :style="{ background: color }" />
        </span>
        <span class="flex items-center gap-2">
          <span class="text-base font-bold xl:text-[17px]">{{ tr(entry.en, entry.ar) }}</span>
          <span v-if="theme === entry.id" class="gui-tag ms-auto">{{ tr("Active", "مفعّل") }}</span>
          <span v-else-if="entry.id === 'pure'" class="gui-tag ms-auto">{{ tr("Default", "الافتراضي") }}</span>
        </span>
        <code dir="ltr" class="justify-self-start text-start text-[12px] gui-muted">data-theme="{{ entry.id }}"</code>
        <span class="text-sm leading-relaxed gui-muted xl:text-[15px]">{{ tr(entry.descEn, entry.descAr) }}</span>
        <span v-if="entry.credit" class="text-[12px] gui-muted">{{ entry.credit }}</span>
      </button>
    </section>

    <section v-if="theme === 'figma-kit'" class="gui-panel grid gap-5 p-6 xl:grid-cols-[auto_1fr_1fr] xl:items-center xl:gap-8"
      :aria-label="tr('Figma Kit modes', 'أوضاع Figma Kit')">
      <h3 class="text-[15px] font-extrabold">{{ tr("Figma Kit modes — 7 brands × 3 shapes", "أوضاع Figma Kit — ٧ براندات × ٣ أشكال") }}</h3>
      <div class="flex flex-wrap items-center gap-1.5" role="group" :aria-label="tr('Brand colour', 'لون البراند')">
        <span class="me-1 text-sm font-semibold gui-muted">{{ tr("Brand", "البراند") }}</span>
        <button v-for="brand in KIT_BRANDS" :key="brand.id" type="button"
          class="grid h-10 w-9 place-items-center rounded-full transition-transform hover:scale-110"
          :style="kitBrand === brand.id ? 'box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--primary)' : ''"
          :title="tr(brand.en, brand.ar)"
          :aria-label="`${tr('Brand colour', 'لون البراند')}: ${tr(brand.en, brand.ar)}`"
          :aria-pressed="kitBrand === brand.id" @click="emit('update:kitBrand', brand.id)">
          <span aria-hidden="true" class="grid place-items-center rounded-full border text-white"
            :style="{ background: brand.color, width: '20px', height: '20px', borderColor: 'var(--line)' }">
            <span v-if="kitBrand === brand.id" class="text-[11px] font-extrabold">✓</span>
          </span>
        </button>
      </div>
      <div class="flex flex-wrap items-center gap-1.5" role="group" :aria-label="tr('Corner shape', 'شكل الزوايا')">
        <span class="me-1 text-sm font-semibold gui-muted">{{ tr("Shape", "الشكل") }}</span>
        <button v-for="shape in KIT_SHAPES" :key="shape.id" type="button" class="gui-chip min-h-9"
          :data-active="kitShape === shape.id" :aria-pressed="kitShape === shape.id"
          @click="emit('update:kitShape', shape.id)">
          {{ tr(shape.en, shape.ar) }}
        </button>
      </div>
    </section>

    <section class="grid gap-4">
      <h3 class="text-[16px] font-extrabold">{{ tr("Live preview in the active theme", "معاينة حية بالثيم المفعّل") }}</h3>
      <div class="grid min-w-0 items-start gap-4 xl:grid-cols-2 [&>*]:min-w-0">
        <GuiCard class="grid content-start gap-5 p-5 sm:p-6 xl:p-7">
          <div class="flex flex-wrap items-center gap-2">
            <GuiButton>{{ tr("Primary", "أساسي") }}</GuiButton>
            <GuiButton variant="accent">{{ tr("Accent", "مميّز") }}</GuiButton>
            <GuiButton variant="soft">{{ tr("Soft", "خفيف") }}</GuiButton>
            <GuiButton variant="ghost">{{ tr("Ghost", "شفاف") }}</GuiButton>
            <GuiIconButton :label="tr('Notifications', 'الإشعارات')"><Bell :size="18" aria-hidden="true" /></GuiIconButton>
          </div>
          <GuiField :label="tr('Store name', 'اسم المتجر')" html-for="theme-store">
            <GuiInput id="theme-store" :placeholder="tr('e.g. Noor Store', 'مثال: متجر النور')" />
          </GuiField>
          <div class="flex flex-wrap gap-2">
            <StatusBadge status="pending" :lang="lang" />
            <StatusBadge status="shipped" :lang="lang" />
            <StatusBadge status="paid" :lang="lang" />
          </div>
        </GuiCard>
        <StatCard :lang="lang" variant="gradient" :icon="ShoppingBag"
          :label="tr('Orders today', 'طلبات النهارده')" :value="tr('128', '١٢٨')" :delta="8"
          :spark="[40, 52, 48, 61, 58, 70, 76]" :hint="tr('vs yesterday', 'مقارنة بامبارح')" />
      </div>
    </section>

    <section class="grid gap-4">
      <h3 class="text-[16px] font-extrabold">{{ tr("Use it in your app", "استخدمه في تطبيقك") }}</h3>
      <CodeBlock :lang="lang" :title="tr('Theme attribute', 'خاصية الثيم')" :code="`<html lang=&quot;ar&quot; dir=&quot;rtl&quot; data-theme=&quot;${theme}&quot;${theme === 'figma-kit' ? ` data-brand=&quot;${kitBrand}&quot; data-shape=&quot;${kitShape}&quot;` : ''}>`" />
      <p class="max-w-5xl text-[15.5px] leading-loose gui-muted">
        {{ tr("Or override the CSS variables (--paper, --surface, --ink, --primary, --action, --gold and the --gui-* tokens) to rebrand without touching component code. Figma token values are not public — these are faithful reconstructions, not extracted tokens, and no design assets are copied.",
              "أو عدّل متغيرات CSS ‏(--paper و--surface و--ink و--primary و--action و--gold ومتغيرات --gui-*) عشان تغيّر الهوية من غير ما تلمس كود المكوّنات. قيم Figma مش منشورة — دي إعادة بناء أمينة مش استخراج قيم، ومفيش أصول منسوخة.") }}
      </p>
    </section>
  </div>
</template>
