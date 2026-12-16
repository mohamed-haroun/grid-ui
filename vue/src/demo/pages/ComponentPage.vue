<script setup lang="ts">
import { computed } from "vue";
import { ArrowLeft, ArrowRight } from "lucide-vue-next";
import type { Lang, ToastKind } from "../../index";
import { CATEGORIES, COMPONENTS, byCategory, byId, variantOf } from "../catalog";
import { href } from "../router";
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
  "cd grid-ui-v2/vue && npm install && npm run build:lib",
  "npm install file:../grid-ui-v2/vue",
].join("\n");
</script>

<template>
  <div v-if="item" class="grid min-w-0 gap-8">
    <!-- Compact header: category, title, one short line.
         The element itself is the hero right below. -->
    <header class="grid gap-2">
      <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] font-bold gui-muted">
        <span style="color: var(--primary)">{{ tr(category?.en ?? "", category?.ar ?? "") }}</span>
        <code dir="ltr" class="text-[13px] font-semibold">{{ item.name }}</code>
      </p>
      <h2 class="gui-page-title">{{ tr(item.en, item.ar) }}</h2>
      <p class="max-w-2xl text-[16px] leading-[1.75] gui-muted">{{ tr(item.descEn, item.descAr) }}</p>
      <p v-if="variantUnknown" class="text-[15px] font-semibold" role="status" style="color: var(--danger, #b91c1c)">
        {{ tr(`Variant “${props.variant}” does not exist — showing the first variant instead.`,
              `النسخة «${props.variant}» مش موجودة — بنعرض أول نسخة بدلها.`) }}
      </p>
    </header>

    <!-- Preview first and big; variant links sit in the frame bar -->
    <section class="grid min-w-0 gap-3" :aria-label="tr('Preview', 'المعاينة')">
      <div class="gui-preview-frame">
        <div class="gui-preview-bar">
          <span>{{ tr("Variants", "النسخ") }}</span>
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
          <code dir="ltr" class="ms-auto hidden font-semibold md:block">{{ item.name }}</code>
        </div>
        <div class="gui-preview-body gui-preview-body--hero"
          :class="{ 'gui-preview-body--center': item.category === 'primitives' }">
          <ComponentPreview :id="item.id" :lang="lang" :variant="selected?.id"
            @notify="(title, kind) => emit('notify', title, kind)" />
        </div>
      </div>
    </section>

    <!-- Install + usage, side by side on wide screens -->
    <div class="grid min-w-0 items-start gap-8 xl:grid-cols-2 [&>*]:min-w-0">
      <section class="grid min-w-0 gap-3">
        <h3 class="text-[16px] font-extrabold">{{ tr("Install", "التثبيت") }}</h3>
        <CodeBlock :code="installCode" :lang="lang" title="bash" />
        <p class="text-[14px] gui-muted">
          {{ tr("MIT licensed, source included.", "مرخّصة MIT والمصدر معاها.") }}
          <a :href="href.license" class="font-bold hover:underline" style="color: var(--primary)">
            {{ tr("License", "الترخيص") }}
          </a>
        </p>
      </section>
      <section class="grid min-w-0 gap-3">
        <h3 class="text-[16px] font-extrabold">{{ tr("Usage", "الاستخدام") }}</h3>
        <CodeBlock :code="usageCode" :lang="lang" :title="tr('Vue usage', 'استخدام Vue')" />
        <p class="text-[14px] gui-muted">
          {{ tr("Arabic RTL by default; lang=\"en\" for English.", "العربي RTL افتراضيًا؛ وlang=\"en\" للإنجليزي.") }}
          <a :href="href.docs" class="font-bold hover:underline" style="color: var(--primary)">
            {{ tr("Full docs", "التوثيق الكامل") }}
          </a>
        </p>
      </section>
    </div>

    <!-- Related: title-only links -->
    <section v-if="related.length" class="grid gap-3">
      <h3 class="text-[16px] font-extrabold">{{ tr("From the same category", "من نفس التصنيف") }}</h3>
      <div class="flex flex-wrap gap-2.5">
        <a v-for="entry in related" :key="entry.id" :href="href.component(entry.id)"
          class="gui-variant-link">
          {{ tr(entry.en, entry.ar) }}
        </a>
      </div>
    </section>

    <nav class="grid gap-3 border-t pt-5 sm:grid-cols-2" style="border-color: var(--line)"
      :aria-label="tr('Previous and next component', 'المكوّن السابق والتالي')">
      <a v-if="prev" :href="href.component(prev.id)" class="gui-panel grid gap-0.5 p-4">
        <span class="inline-flex items-center gap-1.5 text-[13px] font-bold gui-muted">
          <component :is="lang === 'ar' ? ArrowRight : ArrowLeft" :size="15" aria-hidden="true" />
          {{ tr("Previous", "السابق") }}
        </span>
        <span class="text-[16px] font-extrabold">{{ tr(prev.en, prev.ar) }}</span>
      </a>
      <span v-else />
      <a v-if="next" :href="href.component(next.id)" class="gui-panel grid gap-0.5 p-4 text-end">
        <span class="inline-flex items-center justify-end gap-1.5 text-[13px] font-bold gui-muted">
          {{ tr("Next", "التالي") }}
          <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="15" aria-hidden="true" />
        </span>
        <span class="text-[16px] font-extrabold">{{ tr(next.en, next.ar) }}</span>
      </a>
    </nav>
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
