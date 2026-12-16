<script setup lang="ts">
import { Check, Clock } from "lucide-vue-next";
import { Accordion, GuiCard, type Lang } from "../../index";
import { COMPONENTS, ADVANCED_BLOCKS, PAGE_NAMES_AR, PAGE_NAMES_EN, byCategory } from "../catalog";
import { href } from "../router";

const props = defineProps<{ lang: Lang }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);
</script>

<template>
  <div class="grid gap-8 xl:gap-10">
    <header class="grid gap-2 pt-2">
      <h2 class="text-[30px] font-extrabold leading-tight sm:text-[38px] xl:text-[44px]">{{ tr("License", "الترخيص") }}</h2>
      <p class="max-w-5xl text-base leading-relaxed gui-muted xl:text-[17px]">
        {{ tr("GridUI is MIT licensed — the Vue blocks on this site, and the advanced blocks and complete pages published in React. Copy the code into your project, modify it, and ship it, including in commercial work; keep the MIT copyright and permission notice with the copies you distribute.",
              "GridUI مرخّصة MIT — بلوكات Vue اللي في الموقع ده، والبلوكات المتقدمة والصفحات الكاملة المنشورة في React. انسخ الكود في مشروعك وعدّله وانشره، حتى في شغل تجاري؛ وسيب إشعار حقوق النشر والإذن بتاع MIT مع النسخ اللي بتوزّعها.") }}
      </p>
    </header>

    <div class="grid min-w-0 items-stretch gap-4 lg:grid-cols-2 xl:gap-6 [&>*]:min-w-0">
      <!-- Vue package -->
      <GuiCard class="grid h-full content-start gap-5 p-6 sm:p-7 xl:p-8"
        style="box-shadow: 0 0 0 2px var(--primary)">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-[20px] font-extrabold xl:text-[22px]">{{ tr("GridUI Vue", "GridUI Vue") }}</h3>
          <span class="gui-tag">{{ tr("MIT", "MIT") }}</span>
          <span class="gui-tag">{{ tr("Available now", "متاح دلوقتي") }}</span>
        </div>
        <ul class="grid gap-2.5 text-[15px] leading-relaxed">
          <li v-for="line in [
            tr(`${COMPONENTS.length} component pages (17 core blocks across ${byCategory('core').length} core pages, ${byCategory('primitives').length} primitives, ${byCategory('extras').length} extras)`,
               `${COMPONENTS.length} صفحة مكوّن (١٧ بلوك أساسي في ${byCategory('core').length} صفحة أساسية و${byCategory('primitives').length} أساسيات و${byCategory('extras').length} إضافة)`),
            tr('Arabic RTL + English in every block', 'عربي RTL وإنجليزي في كل بلوك'),
            tr('All 7 themes, including Figma Kit modes', 'الثيمات السبعة كلها، ومنها أوضاع Figma Kit'),
            tr('Copy into your project — you own your copy of the code', 'انسخه في مشروعك — نسختك من الكود بتاعتك'),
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
      <GuiCard class="grid h-full content-start gap-5 p-6 sm:p-7 xl:p-8">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-[20px] font-extrabold xl:text-[22px]">Advanced + pages</h3>
          <span class="gui-tag">MIT</span>
          <span class="gui-tag inline-flex items-center gap-1">
            <Clock :size="12" aria-hidden="true" />{{ tr("In React · Vue pending", "في React · Vue لسه") }}
          </span>
        </div>
        <p class="text-[15px] leading-relaxed gui-muted">
          {{ tr("Open now in React with full source on public GitHub, under the same MIT license. The Vue port is still pending.",
                "مفتوحة دلوقتي في React بمصدرها الكامل على GitHub العام، وبنفس ترخيص MIT. نسخة Vue لسه جاية.") }}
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
          {{ tr("Advanced/page source is MIT licensed in the React package on public GitHub; the Vue port is still pending.",
                "كود المتقدم والصفحات مرخّص MIT في باكدج React على GitHub العام؛ نسخة Vue لسه جاية.") }}
        </p>
      </GuiCard>
    </div>

    <section class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] xl:gap-10">
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("Questions", "أسئلة") }}</h3>
      <div class="grid min-w-0 gap-3">
      <Accordion :lang="lang" :items="[
        { title: tr('What does the MIT license let me do?', 'ترخيص MIT بيسمح لي بإيه؟'),
          body: tr('Use, copy, modify, merge, publish and distribute the code, including commercially, as long as the MIT copyright and permission notice stays with the copies. The code comes without warranty.',
                   'تستخدم الكود وتنسخه وتعدّله وتدمجه وتنشره وتوزّعه، حتى تجاريًا، طول ما إشعار حقوق النشر والإذن بتاع MIT موجود مع النسخ. والكود من غير ضمان.') },
        { title: tr('How do I get the Vue blocks today?', 'أجيب بلوكات Vue إزاي النهارده؟'),
          body: tr('The package is not on npm yet, so today you consume it from source or a local build — the MIT terms above apply either way.',
                   'الباكدج لسه مش على npm، فالنهارده بتستخدمها من المصدر أو بناء محلي — وشروط MIT اللي فوق ماشية في الحالتين.') },
        { title: tr('The cards in the catalog show EGP 299–1,199 — is that GridUI?', 'البطاقات في الكتالوج فيها ٢٩٩–١١٩٩ ج.م — دي GridUI؟'),
          body: tr('No. That is the Pricing component demo with fictional store plans, showing what the component renders. GridUI itself is MIT licensed, as described on this page.',
                   'لأ. دا عرض مكوّن Pricing بخطط متجر تجريبية، بيوريك المكوّن بيرسم إيه. GridUI نفسها مرخّصة MIT زي ما هو مكتوب في الصفحة دي.') },
      ]" />
      <p class="text-sm gui-muted">
        {{ tr("See the Pricing component itself:", "شوف مكوّن الأسعار نفسه:") }}
        <a :href="href.component('pricing')" class="font-semibold hover:underline" style="color: var(--primary)">
          {{ tr("Pricing cards demo", "عرض بطاقات الأسعار") }}
        </a>
      </p>
      </div>
    </section>
  </div>
</template>
