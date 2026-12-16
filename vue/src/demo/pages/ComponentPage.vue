<script setup lang="ts">
import { computed } from "vue";
import { ArrowLeft, ArrowRight } from "lucide-vue-next";
import type { Lang, ToastKind } from "../../index";
import { CATEGORIES, COMPONENTS, byCategory, byId, variantOf } from "../catalog";
import { href } from "../router";
import ComponentCard from "../ComponentCard.vue";
import ComponentPreview from "../ComponentPreview.vue";
import CodeBlock from "../CodeBlock.vue";

const props = defineProps<{ lang: Lang; id: string; variant?: string }>();
const emit = defineEmits<{ notify: [title: string, kind?: ToastKind] }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);

const item = computed(() => byId(props.id));
/** Selected variant; an unknown variant id falls back to the first. */
const selected = computed(() =>
  item.value ? variantOf(item.value, props.variant) : undefined);
const variantUnknown = computed(() =>
  !!props.variant && !!item.value
  && !item.value.variants.some((entry) => entry.id === props.variant));
const category = computed(() => CATEGORIES.find((entry) => entry.id === item.value?.category));
const index = computed(() => COMPONENTS.findIndex((entry) => entry.id === props.id));
const prev = computed(() => (index.value > 0 ? COMPONENTS[index.value - 1] : undefined));
const next = computed(() =>
  index.value >= 0 && index.value < COMPONENTS.length - 1 ? COMPONENTS[index.value + 1] : undefined);
const related = computed(() =>
  item.value
    ? byCategory(item.value.category).filter((entry) => entry.id !== item.value!.id).slice(0, 3)
    : []);
const usageCode = computed(() => {
  if (!item.value) return "";
  const firstName = item.value.name.split(" / ")[0];
  const usage = item.value.usage ?? `<${firstName} :lang="lang" />`;
  return [
    `import { ${firstName} } from "@gridui/vue";`,
    `import "@gridui/vue/styles.css";`,
    "",
    usage,
  ].join("\n");
});
const installCode = [
  "# Not on npm yet — consume the local package (MIT, source included)",
  "cd grid-ui-v2/vue && npm install && npm run build:lib",
  "# then in your app:",
  "npm install file:../grid-ui-v2/vue",
].join("\n");
</script>

<template>
  <div v-if="item" class="gui-page">
    <header class="grid gap-3">
      <p class="gui-eyebrow">{{ tr(category?.en ?? "", category?.ar ?? "") }}</p>
      <h2 class="gui-page-title">{{ tr(item.en, item.ar) }}</h2>
      <p class="max-w-3xl text-[16.5px] leading-loose gui-muted">{{ tr(item.descEn, item.descAr) }}</p>
      <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14.5px] font-semibold gui-muted">
        <code dir="ltr" style="color: var(--primary)">{{ item.name }}</code>
        <span aria-hidden="true">·</span>
        <span>{{ item.variants.length }} {{ tr("variants", "نسخ") }}</span>
        <span aria-hidden="true">·</span>
        <code dir="ltr">#/components/{{ item.id }}/{{ selected?.id }}</code>
      </p>
      <p v-if="variantUnknown" class="text-[15px] font-semibold" role="status" style="color: var(--danger, #b91c1c)">
        {{ tr(`Variant “${props.variant}” does not exist — showing the first variant instead.`,
              `النسخة «${props.variant}» مش موجودة — بنعرض أول نسخة بدلها.`) }}
      </p>
    </header>

    <!-- every variant of this component, each one a shareable link -->
    <section class="grid min-w-0 gap-3.5" :aria-label="tr('Variants', 'النسخ')">
      <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h3 class="text-[16px] font-extrabold">
          {{ tr("Variants", "النسخ") }} <span class="gui-muted">· {{ item.variants.length }}</span>
        </h3>
        <p class="text-[14.5px] gui-muted" role="status">
          {{ tr("Now showing:", "المعروضة دلوقتي:") }}
          <strong style="color: var(--ink)">{{ selected ? tr(selected.en, selected.ar) : "" }}</strong>
          <code dir="ltr" class="ms-1.5 text-[12.5px]">{{ selected?.id }}</code>
        </p>
      </div>
      <nav class="gui-variant-row"
        :aria-label="tr(`${item.en} variants`, `نسخ ${item.ar}`)">
        <a v-for="entry in item.variants" :key="entry.id"
          :href="href.component(item.id, entry.id)"
          class="gui-variant-link" :data-active="entry.id === selected?.id"
          :data-variant-link="entry.id"
          :aria-current="entry.id === selected?.id ? 'page' : undefined">
          {{ tr(entry.en, entry.ar) }}
        </a>
      </nav>
    </section>

    <!-- live preview, proportionally framed -->
    <section class="grid min-w-0 gap-3.5" :aria-label="tr('Live preview', 'معاينة حية')">
      <h3 class="text-[16px] font-extrabold">
        {{ tr("Live preview — try it", "معاينة حية — جرّبها") }}
        <span v-if="selected" class="font-bold gui-muted">· {{ tr(selected.en, selected.ar) }}</span>
      </h3>
      <div class="gui-preview-frame">
        <div class="gui-preview-bar">
          <span>{{ tr(item.en, item.ar) }}</span>
          <code dir="ltr" class="font-semibold">{{ item.name }}</code>
          <span class="ms-auto">{{ selected ? tr(selected.en, selected.ar) : "" }}</span>
        </div>
        <div class="gui-preview-body">
          <ComponentPreview :id="item.id" :lang="lang" :variant="selected?.id"
            @notify="(title, kind) => emit('notify', title, kind)" />
        </div>
      </div>
    </section>

    <!-- install + usage code beside the facts -->
    <div class="grid min-w-0 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] [&>*]:min-w-0">
      <div class="grid min-w-0 gap-8">
        <section class="grid min-w-0 gap-3.5">
          <h3 class="text-[16px] font-extrabold">{{ tr("Install", "التثبيت") }}</h3>
          <CodeBlock :code="installCode" :lang="lang" title="bash" />
        </section>
        <section class="grid min-w-0 gap-3.5">
          <h3 class="text-[16px] font-extrabold">{{ tr("Usage", "الاستخدام") }}</h3>
          <CodeBlock :code="usageCode" :lang="lang" :title="tr('Vue usage', 'استخدام Vue')" />
          <p class="text-[15.5px] leading-loose gui-muted">
            {{ tr("Arabic RTL is the default; pass lang=\"en\" for English LTR. Controlled values use v-model, render props become slots.",
                  "العربي RTL هو الافتراضي؛ مرّر lang=\"en\" للإنجليزي LTR. القيم المتحكم فيها بـv-model، والـrender props بقت slots.") }}
            <a :href="href.docs" class="font-bold hover:underline" style="color: var(--primary)">
              {{ tr("Full docs", "التوثيق الكامل") }}
            </a>
          </p>
        </section>
      </div>

      <aside class="gui-panel grid gap-2 p-6 sm:p-7" :aria-label="tr('Properties', 'الخصائص')">
        <h3 class="text-[16px] font-extrabold">{{ tr("Properties", "الخصائص") }}</h3>
        <dl class="gui-facts">
          <div>
            <dt>{{ tr("Name", "الاسم") }}</dt>
            <dd><code dir="ltr" class="font-semibold">{{ item.name }}</code></dd>
          </div>
          <div>
            <dt>{{ tr("Shelf", "الرف") }}</dt>
            <dd>
              <a :href="href.catalog(item.category)" class="font-bold hover:underline" style="color: var(--primary)">
                {{ tr(category?.en ?? "", category?.ar ?? "") }}
              </a>
            </dd>
          </div>
          <div>
            <dt>{{ tr("Variants", "النسخ") }}</dt>
            <dd class="flex flex-wrap gap-x-3.5 gap-y-1">
              <a v-for="entry in item.variants" :key="entry.id"
                :href="href.component(item.id, entry.id)"
                class="font-bold hover:underline"
                :style="entry.id === selected?.id ? 'color: var(--action)' : 'color: var(--primary)'"
                :aria-current="entry.id === selected?.id ? 'page' : undefined">
                {{ tr(entry.en, entry.ar) }}
              </a>
            </dd>
          </div>
          <div>
            <dt>{{ tr("Language", "اللغة") }}</dt>
            <dd><code dir="ltr">lang="ar"</code> {{ tr("(default, RTL) ·", "(الافتراضي، RTL) ·") }} <code dir="ltr">lang="en"</code> {{ tr("(LTR)", "(LTR)") }}</dd>
          </div>
          <div>
            <dt>{{ tr("Direction", "الاتجاه") }}</dt>
            <dd>{{ tr("Logical CSS — flips with dir, no extra code.", "CSS منطقي — بيقلب مع dir من غير كود إضافي.") }}</dd>
          </div>
          <div>
            <dt>{{ tr("License", "الترخيص") }}</dt>
            <dd>MIT — <a :href="href.license" class="font-bold hover:underline" style="color: var(--primary)">{{ tr("details", "التفاصيل") }}</a></dd>
          </div>
        </dl>
      </aside>
    </div>

    <nav class="grid gap-5 border-t pt-8 sm:grid-cols-2" style="border-color: var(--line)"
      :aria-label="tr('Previous and next component', 'المكوّن السابق والتالي')">
      <a v-if="prev" :href="href.component(prev.id)" class="gui-panel grid gap-1.5 p-6">
        <span class="inline-flex items-center gap-1.5 text-[13.5px] font-bold gui-muted">
          <component :is="lang === 'ar' ? ArrowRight : ArrowLeft" :size="15" aria-hidden="true" />
          {{ tr("Previous", "السابق") }}
        </span>
        <span class="text-[16.5px] font-extrabold">{{ tr(prev.en, prev.ar) }}</span>
      </a>
      <span v-else />
      <a v-if="next" :href="href.component(next.id)" class="gui-panel grid gap-1.5 p-6 text-end">
        <span class="inline-flex items-center justify-end gap-1.5 text-[13.5px] font-bold gui-muted">
          {{ tr("Next", "التالي") }}
          <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="15" aria-hidden="true" />
        </span>
        <span class="text-[16.5px] font-extrabold">{{ tr(next.en, next.ar) }}</span>
      </a>
    </nav>

    <section v-if="related.length" class="grid gap-6">
      <h3 class="gui-section-title">{{ tr("More from this shelf", "من نفس الرف") }}</h3>
      <div class="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
        <ComponentCard v-for="entry in related" :key="entry.id" :item="entry" :lang="lang" />
      </div>
    </section>
  </div>

  <div v-else class="grid justify-items-start gap-3 py-12">
    <p class="gui-eyebrow">404</p>
    <h2 class="text-[26px] font-extrabold">{{ tr("Component not found", "المكوّن مش موجود") }}</h2>
    <p class="gui-muted">
      <code dir="ltr">#/components/{{ id }}</code> —
      {{ tr("check the name, or browse the catalog.", "راجع الاسم، أو تصفّح الكتالوج.") }}
    </p>
    <a :href="href.catalog()" class="gui-btn gui-btn-primary">{{ tr("Browse the catalog", "تصفّح الكتالوج") }}</a>
  </div>
</template>
