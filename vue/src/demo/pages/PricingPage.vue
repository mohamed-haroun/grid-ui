<script setup lang="ts">
import { Check, Clock } from "lucide-vue-next";
import { Accordion, GuiCard, type Lang } from "../../index";
import { COMPONENTS, PRO_BLOCKS, PRO_PAGES_AR, PRO_PAGES_EN, byCategory } from "../catalog";
import { href } from "../router";

const props = defineProps<{ lang: Lang }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);
</script>

<template>
  <div class="grid gap-7">
    <header class="grid gap-2 pt-2">
      <h2 class="text-[26px] font-extrabold leading-tight sm:text-[32px]">{{ tr("Pricing", "التسعير") }}</h2>
      <p class="max-w-2xl text-[15px] leading-relaxed gui-muted">
        {{ tr("Simple on purpose: everything you can use today is free. Pro is planned, not sold — no price is announced and there is no checkout yet.",
              "بسيط عن قصد: كل اللي تقدر تستخدمه النهارده مجاني. Pro مخطط لها ولسه مش بتتباع — مفيش سعر معلن ومفيش دفع لسه.") }}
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

      <!-- Pro -->
      <GuiCard class="grid content-start gap-4 p-5 sm:p-6">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-[18px] font-extrabold">Pro</h3>
          <span class="gui-tag inline-flex items-center gap-1">
            <Clock :size="12" aria-hidden="true" />{{ tr("React local test · Vue pending", "اختبار React محلي · Vue لسه") }}
          </span>
        </div>
        <p class="text-[22px] font-extrabold leading-tight">
          {{ tr("Price not announced yet", "السعر لسه مش معلن") }}
        </p>
        <p class="text-[14.5px] leading-relaxed gui-muted">
          {{ tr("Planned for a future paid tier. Nothing is sold yet, so there is no checkout, licence or download here — this page will carry the real price when it exists.",
                "مخطط لها كباقة مدفوعة مستقبلًا. لسه مفيش حاجة بتتباع، فمفيش دفع ولا ترخيص ولا تنزيل هنا — الصفحة دي هيبقى فيها السعر الحقيقي لما يوجد.") }}
        </p>
        <div class="grid gap-2">
          <p class="gui-eyebrow">{{ tr("Planned Pro blocks", "بلوكات Pro المخططة") }}</p>
          <div class="flex flex-wrap gap-1.5">
            <code v-for="name in PRO_BLOCKS" :key="name" dir="ltr" class="gui-tag">{{ name }}</code>
          </div>
        </div>
        <div class="grid gap-2">
          <p class="gui-eyebrow">{{ tr("Planned Pro pages", "صفحات Pro المخططة") }}</p>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="name in (lang === 'ar' ? PRO_PAGES_AR : PRO_PAGES_EN)" :key="name" class="gui-tag">{{ name }}</span>
          </div>
        </div>
        <p class="text-[13px] gui-muted">
          {{ tr("Pro source is not included in this Vue package; React Pro is open only for local testing and is not published on public GitHub.",
                "كود Pro مش موجود في باكدج Vue دي؛ وPro في React مفتوحة للاختبار المحلي بس ومش منشورة على GitHub العام.") }}
        </p>
      </GuiCard>
    </div>

    <section class="grid max-w-3xl gap-3">
      <h3 class="text-[18px] font-bold">{{ tr("Questions", "أسئلة") }}</h3>
      <Accordion :lang="lang" :items="[
        { title: tr('Is the free tier really free?', 'المجاني مجاني فعلًا؟'),
          body: tr('Yes — MIT licensed, copy the components into your project and ship. The package is not on npm yet, so today you consume it from source or a local build.',
                   'أيوه — برخصة MIT، انسخ المكوّنات في مشروعك وانشر. الباكدج لسه مش على npm، فالنهارده بتستخدمها من المصدر أو بناء محلي.') },
        { title: tr('What will Pro cost?', 'Pro هتكلف كام؟'),
          body: tr('Not decided yet, so we will not invent a number. When Pro exists, this page will show the real price and terms before any checkout.',
                   'لسه مش متقرر، فمش هنخترع رقم. لما Pro توجد، الصفحة دي هتعرض السعر والشروط الحقيقية قبل أي دفع.') },
        { title: tr('The pricing cards in the catalog show EGP 299–1,199 — is that GridUI pricing?',
                   'بطاقات الأسعار في الكتالوج فيها ٢٩٩–١١٩٩ ج.م — دي أسعار GridUI؟'),
          body: tr('No. That is the Pricing component demo with fictional store plans, showing what the component renders. GridUI itself is free today; Pro has no price yet.',
                   'لأ. دا عرض مكوّن Pricing بخطط متجر تجريبية، بيوريك المكوّن بيرسم إيه. GridUI نفسها مجانية النهارده؛ وPro لسه ملهاش سعر.') },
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
