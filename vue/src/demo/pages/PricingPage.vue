<script setup lang="ts">
import { Check, Clock } from "lucide-vue-next";
import { Accordion, GuiCard, type Lang } from "../../index";
import { COMPONENTS, ADVANCED_BLOCKS, PAGE_NAMES_AR, PAGE_NAMES_EN, byCategory } from "../catalog";
import { href } from "../router";

const props = defineProps<{ lang: Lang }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);
</script>

<template>
  <div class="grid gap-7">
    <header class="grid gap-2 pt-2">
      <h2 class="text-[26px] font-extrabold leading-tight sm:text-[32px]">{{ tr("Pricing", "التسعير") }}</h2>
      <p class="max-w-2xl text-[15px] leading-relaxed gui-muted">
        {{ tr("Simple on purpose: everything is free MIT — advanced blocks and complete pages included. No purchase, no subscription.",
              "بسيط عن قصد: الكل مجاني MIT — البلوكات المتقدمة والصفحات الكاملة كمان. مفيش شراء ولا اشتراك.") }}
      </p>
    </header>

    <div class="grid min-w-0 items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
      <!-- Free -->
      <GuiCard class="grid content-start gap-4 p-5 sm:p-6"
        style="box-shadow: 0 0 0 2px var(--primary)">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-[18px] font-extrabold">{{ tr("Free", "مجاني") }}</h3>
          <span class="gui-tag">{{ tr("Available now", "متاح دلوقتي") }}</span>
        </div>
        <p class="text-[30px] font-extrabold leading-none">
          {{ tr("EGP 0", "٠ ج.م") }}
          <span class="text-sm font-semibold gui-muted">{{ tr("— forever · MIT", "— مجاني للأبد") }}</span>
        </p>
        <ul class="grid gap-2 text-[14.5px]">
          <li v-for="line in [
            tr(`${COMPONENTS.length} component pages (17 core blocks across ${byCategory('core').length} core pages, ${byCategory('primitives').length} primitives, ${byCategory('extras').length} extras)`,
               `${COMPONENTS.length} صفحة مكوّن (١٧ بلوك أساسي في ${byCategory('core').length} صفحة أساسية و${byCategory('primitives').length} أساسيات و${byCategory('extras').length} إضافة)`),
            tr('Arabic RTL + English in every block', 'عربي RTL وإنجليزي في كل بلوك'),
            tr('All 7 themes, including Figma Kit modes', 'الثيمات السبعة كلها، ومنها أوضاع Figma Kit'),
            tr('Copy into your project — you own the code', 'انسخه في مشروعك — الكود بتاعك'),
          ]" :key="line" class="flex items-start gap-2">
            <Check :size="16" aria-hidden="true" class="mt-0.5 flex-none" style="color: var(--primary)" />
            <span>{{ line }}</span>
          </li>
        </ul>
        <div class="flex flex-wrap gap-2">
          <a :href="href.catalog()" class="gui-btn gui-btn-primary">{{ tr("Browse components", "تصفّح المكوّنات") }}</a>
          <a :href="href.docs" class="gui-btn gui-btn-ghost">{{ tr("Get started", "ابدأ") }}</a>
        </div>
      </GuiCard>

      <!-- Advanced + pages -->
      <GuiCard class="grid content-start gap-4 p-5 sm:p-6">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-[18px] font-extrabold">Advanced + pages</h3>
          <span class="gui-tag inline-flex items-center gap-1">
            <Clock :size="12" aria-hidden="true" />{{ tr("Free MIT in React · Vue pending", "مجاني MIT في React · Vue لسه") }}
          </span>
        </div>
        <p class="text-[22px] font-extrabold leading-tight">
          {{ tr("Free — MIT", "مجاني — MIT") }}
        </p>
        <p class="text-[14.5px] leading-relaxed gui-muted">
          {{ tr("Open now in React with full source on public GitHub. Copy them into your project at no cost; the Vue port is still pending.",
                "مفتوحة دلوقتي في React بمصدرها الكامل على GitHub العام. انسخها في مشروعك ببلاش؛ نسخة Vue لسه جاية.") }}
        </p>
        <div class="grid gap-2">
          <p class="gui-eyebrow">{{ tr("Advanced blocks (React)", "البلوكات المتقدمة (React)") }}</p>
          <div class="flex flex-wrap gap-1.5">
            <code v-for="name in ADVANCED_BLOCKS" :key="name" dir="ltr" class="gui-tag">{{ name }}</code>
          </div>
        </div>
        <div class="grid gap-2">
          <p class="gui-eyebrow">{{ tr("Complete pages (React)", "الصفحات الكاملة (React)") }}</p>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="name in (lang === 'ar' ? PAGE_NAMES_AR : PAGE_NAMES_EN)" :key="name" class="gui-tag">{{ name }}</span>
          </div>
        </div>
        <p class="text-[13px] gui-muted">
          {{ tr("Advanced/page source is free MIT in the React package on public GitHub; the Vue port is still pending.",
                "كود المتقدم والصفحات مجاني MIT في باكدج React على GitHub العام؛ نسخة Vue لسه جاية.") }}
        </p>
      </GuiCard>
    </div>

    <section class="grid max-w-3xl gap-3">
      <h3 class="text-[18px] font-bold">{{ tr("Questions", "أسئلة") }}</h3>
      <Accordion :lang="lang" :items="[
        { title: tr('Is the free tier really free?', 'المجاني مجاني فعلًا؟'),
          body: tr('Yes — MIT licensed, copy the components into your project and ship. The package is not on npm yet, so today you consume it from source or a local build.',
                   'أيوه — برخصة MIT، انسخ المكوّنات في مشروعك وانشر. الباكدج لسه مش على npm، فالنهارده بتستخدمها من المصدر أو بناء محلي.') },
        { title: tr('What do advanced blocks/pages cost?', 'المتقدم والصفحات بكام؟'),
          body: tr('Nothing. They are free under MIT, like everything else in GridUI.',
                   'ولا حاجة. مجانية بترخيص MIT زي كل حاجة في GridUI.') },
        { title: tr('The pricing cards in the catalog show EGP 299–1,199 — is that GridUI pricing?',
                   'بطاقات الأسعار في الكتالوج فيها ٢٩٩–١١٩٩ ج.م — دي أسعار GridUI؟'),
          body: tr('No. That is the Pricing component demo with fictional store plans, showing what the component renders. GridUI itself is entirely free MIT.',
                   'لأ. دا عرض مكوّن Pricing بخطط متجر تجريبية، بيوريك المكوّن بيرسم إيه. GridUI نفسها مجانية بالكامل MIT.') },
      ]" />
      <p class="text-sm gui-muted">
        {{ tr("See the Pricing component itself:", "شوف مكوّن الأسعار نفسه:") }}
        <a :href="href.component('pricing')" class="font-semibold hover:underline" style="color: var(--primary)">
          {{ tr("Pricing cards demo", "عرض بطاقات الأسعار") }}
        </a>
      </p>
    </section>
  </div>
</template>
