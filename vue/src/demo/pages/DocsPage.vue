<script setup lang="ts">
import type { Lang } from "../../index";
import { COMPONENTS } from "../catalog";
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
        {{ tr(`GridUI for Vue 3: ${COMPONENTS.length} components, Arabic RTL built in. Requirements: Vue 3.5+, Tailwind CSS 4, lucide-vue-next icons.`,
              `GridUI لـ Vue 3: ${COMPONENTS.length} مكوّن، والعربي RTL من الأساس. المتطلبات: Vue 3.5+ وTailwind CSS 4 وأيقونات lucide-vue-next.`) }}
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
      <h3 class="text-[20px] font-bold xl:text-[22px]">{{ tr("5 · Develop in this repo", "٥ · التطوير في الريبو") }}</h3>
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
      </ul>
    </section>
    </div>
  </div>
</template>
