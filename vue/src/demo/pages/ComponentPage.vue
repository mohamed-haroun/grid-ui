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
</script>

<template>
  <div v-if="item" class="grid gap-7">
    <header class="grid gap-2.5">
      <div class="flex flex-wrap items-center gap-2">
        <span class="gui-tag">{{ tr(category?.en ?? "", category?.ar ?? "") }}</span>
        <code dir="ltr" class="text-[12.5px] gui-muted">#/components/{{ item.id }}/{{ selected?.id }}</code>
      </div>
      <h2 class="text-[28px] font-extrabold leading-tight sm:text-[34px]">{{ tr(item.en, item.ar) }}</h2>
      <code dir="ltr" class="justify-self-start text-start text-[15px] font-semibold" style="color: var(--primary)">{{ item.name }}</code>
      <p class="max-w-3xl text-[15.5px] leading-relaxed gui-muted">{{ tr(item.descEn, item.descAr) }}</p>
      <p v-if="variantUnknown" class="text-[14px] font-semibold" role="status" style="color: var(--danger, #b91c1c)">
        {{ tr(`Variant “${props.variant}” does not exist — showing the first variant instead.`,
              `النسخة «${props.variant}» مش موجودة — بنعرض أول نسخة بدلها.`) }}
      </p>
    </header>

    <!-- every variant of this component, each one a shareable link -->
    <section class="grid min-w-0 gap-3" :aria-label="tr('Variants', 'النسخ')">
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 class="gui-eyebrow">
          {{ tr("Variants", "النسخ") }} · {{ item.variants.length }}
        </h3>
        <p class="text-[13.5px] gui-muted" role="status">
          {{ tr("Now showing:", "المعروضة دلوقتي:") }}
          <strong style="color: var(--ink)">{{ selected ? tr(selected.en, selected.ar) : "" }}</strong>
          <code dir="ltr" class="ms-1 text-[12px]">{{ selected?.id }}</code>
        </p>
      </div>
      <nav class="flex flex-wrap gap-2"
        :aria-label="tr(`${item.en} variants`, `نسخ ${item.ar}`)">
        <a v-for="entry in item.variants" :key="entry.id"
          :href="href.component(item.id, entry.id)"
          class="gui-chip" :data-active="entry.id === selected?.id"
          :data-variant-link="entry.id"
          :aria-current="entry.id === selected?.id ? 'page' : undefined">
          {{ tr(entry.en, entry.ar) }}
        </a>
      </nav>
    </section>

    <section class="grid min-w-0 gap-3.5" :aria-label="tr('Live preview', 'معاينة حية')">
      <h3 class="gui-eyebrow">
        {{ tr("Live preview — try it", "معاينة حية — جرّبها") }}
        <span v-if="selected">· {{ tr(selected.en, selected.ar) }}</span>
      </h3>
      <ComponentPreview :id="item.id" :lang="lang" :variant="selected?.id"
        @notify="(title, kind) => emit('notify', title, kind)" />
    </section>

    <section class="grid min-w-0 gap-3.5">
      <h3 class="gui-eyebrow">{{ tr("Usage", "الاستخدام") }}</h3>
      <CodeBlock :code="usageCode" :lang="lang" :title="tr('Vue usage', 'استخدام Vue')" />
      <p class="max-w-5xl text-[15px] leading-relaxed gui-muted">
        {{ tr("Arabic RTL is the default; pass lang=\"en\" for English LTR. Controlled values use v-model, render props become slots.",
              "العربي RTL هو الافتراضي؛ مرّر lang=\"en\" للإنجليزي LTR. القيم المتحكم فيها بـv-model، والـrender props بقت slots.") }}
        <a :href="href.docs" class="font-semibold hover:underline" style="color: var(--primary)">
          {{ tr("Full docs", "التوثيق الكامل") }}
        </a>
      </p>
    </section>

    <nav class="grid gap-4 border-t pt-6 sm:grid-cols-2" style="border-color: var(--line)"
      :aria-label="tr('Previous and next component', 'المكوّن السابق والتالي')">
      <a v-if="prev" :href="href.component(prev.id)"
        class="grid gap-1.5 border p-5 xl:p-6" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
        <span class="inline-flex items-center gap-1.5 text-[12.5px] font-bold gui-muted">
          <component :is="lang === 'ar' ? ArrowRight : ArrowLeft" :size="14" aria-hidden="true" />
          {{ tr("Previous", "السابق") }}
        </span>
        <span class="font-bold">{{ tr(prev.en, prev.ar) }}</span>
      </a>
      <span v-else />
      <a v-if="next" :href="href.component(next.id)"
        class="grid gap-1.5 border p-5 text-end xl:p-6" style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
        <span class="inline-flex items-center justify-end gap-1.5 text-[12.5px] font-bold gui-muted">
          {{ tr("Next", "التالي") }}
          <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="14" aria-hidden="true" />
        </span>
        <span class="font-bold">{{ tr(next.en, next.ar) }}</span>
      </a>
    </nav>

    <section v-if="related.length" class="grid gap-4">
      <h3 class="text-[18px] font-bold">{{ tr("More from this shelf", "من نفس الرف") }}</h3>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
        <ComponentCard v-for="entry in related" :key="entry.id" :item="entry" :lang="lang" />
      </div>
    </section>
  </div>

  <div v-else class="grid justify-items-start gap-3 py-10">
    <p class="gui-eyebrow">404</p>
    <h2 class="text-[26px] font-extrabold">{{ tr("Component not found", "المكوّن مش موجود") }}</h2>
    <p class="text-[15px] gui-muted">
      <code dir="ltr">#/components/{{ id }}</code> —
      {{ tr("check the name, or browse the catalog.", "راجع الاسم، أو تصفّح الكتالوج.") }}
    </p>
    <a :href="href.catalog()" class="gui-btn gui-btn-primary">{{ tr("Browse the catalog", "تصفّح الكتالوج") }}</a>
  </div>
</template>
