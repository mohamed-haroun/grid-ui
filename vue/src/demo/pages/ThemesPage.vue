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
</script>

<template>
  <div class="grid gap-8 xl:gap-10">
    <header class="grid gap-2 pt-2">
      <h2 class="text-[30px] font-extrabold leading-tight sm:text-[38px] xl:text-[44px]">{{ tr("Themes", "الثيمات") }}</h2>
      <p class="max-w-4xl text-base leading-relaxed gui-muted xl:text-[17px]">
        {{ tr("Seven themes, switched with one attribute on <html>. The first three apply Figma designs as structurally different looks — geometry, density, borders and type, not a colour swap. Pick one and the whole site changes instantly.",
              "سبعة ثيمات بتتبدل بخاصية واحدة على <html>. أول ثلاثة بيطبقوا تصاميم Figma بأشكال مختلفة بنيويًا — هندسة وكثافة وحدود وخط، مش تبديل ألوان. اختر واحد والموقع كله بيتغير فورًا.") }}
      </p>
    </header>

    <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5 [&>*]:min-w-0"
      :aria-label="tr('Theme picker', 'اختيار الثيم')">
      <button v-for="entry in THEMES" :key="entry.id" type="button"
        class="grid h-full content-start gap-2.5 border p-5 text-start transition-transform hover:-translate-y-0.5 xl:p-6 xl:last:col-span-2"
        :style="{
          borderColor: theme === entry.id ? 'var(--primary)' : 'var(--line)',
          borderRadius: 'var(--radius-lg)', background: 'var(--surface)',
          boxShadow: theme === entry.id ? '0 0 0 2px var(--primary)' : undefined,
        }"
        :aria-pressed="theme === entry.id" @click="emit('update:theme', entry.id)">
        <span class="flex items-center gap-2">
          <span class="text-base font-bold xl:text-[17px]">{{ tr(entry.en, entry.ar) }}</span>
          <span v-if="theme === entry.id" class="gui-tag ms-auto">{{ tr("Active", "مفعّل") }}</span>
          <span v-else-if="entry.id === 'figma-kit'" class="gui-tag ms-auto">{{ tr("Default", "الافتراضي") }}</span>
        </span>
        <code dir="ltr" class="justify-self-start text-start text-[12px] gui-muted">data-theme="{{ entry.id }}"</code>
        <span class="text-sm leading-relaxed gui-muted xl:text-[15px]">{{ tr(entry.descEn, entry.descAr) }}</span>
        <span v-if="entry.credit" class="text-[12px] gui-muted">{{ entry.credit }}</span>
      </button>
    </section>

    <section v-if="theme === 'figma-kit'" class="gui-kit-bar grid gap-4 border px-5 py-5 xl:grid-cols-[auto_1fr_1fr] xl:items-center xl:gap-6"
      style="border-radius: var(--radius-lg); background: var(--surface); border-color: var(--line)"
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

    <section class="grid gap-3">
      <h3 class="gui-eyebrow">{{ tr("Live preview in the active theme", "معاينة حية بالثيم المفعّل") }}</h3>
      <div class="grid min-w-0 items-start gap-4 lg:grid-cols-2 xl:gap-6 [&>*]:min-w-0">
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

    <section class="grid gap-3">
      <h3 class="gui-eyebrow">{{ tr("Use it in your app", "استخدمه في تطبيقك") }}</h3>
      <CodeBlock :lang="lang" :title="tr('Theme attribute', 'خاصية الثيم')" :code="`<html lang=&quot;ar&quot; dir=&quot;rtl&quot; data-theme=&quot;${theme}&quot;${theme === 'figma-kit' ? ` data-brand=&quot;${kitBrand}&quot; data-shape=&quot;${kitShape}&quot;` : ''}>`" />
      <p class="max-w-5xl text-[15px] leading-relaxed gui-muted">
        {{ tr("Or override the CSS variables (--paper, --surface, --ink, --primary, --action, --gold and the --gui-* tokens) to rebrand without touching component code. Figma token values are not public — these are faithful reconstructions, not extracted tokens, and no design assets are copied.",
              "أو عدّل متغيرات CSS ‏(--paper و--surface و--ink و--primary و--action و--gold ومتغيرات --gui-*) عشان تغيّر الهوية من غير ما تلمس كود المكوّنات. قيم Figma مش منشورة — دي إعادة بناء أمينة مش استخراج قيم، ومفيش أصول منسوخة.") }}
      </p>
    </section>
  </div>
</template>
