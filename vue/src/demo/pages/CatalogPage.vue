<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Search, X } from "lucide-vue-next";
import type { Lang } from "../../index";
import { CATEGORIES, COMPONENTS, TOTAL_VARIANTS, byCategory, searchComponents, type CategoryId } from "../catalog";
import { href } from "../router";
import ComponentCard from "../ComponentCard.vue";

const props = defineProps<{ lang: Lang; cat: CategoryId | "all"; q: string }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);

const query = ref(props.q);
watch(() => props.q, (value) => { query.value = value; });

/* Keep the hash shareable without spamming history on every keystroke. */
let timer: ReturnType<typeof setTimeout> | undefined;
watch(query, (value) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const next = href.catalog(props.cat, value.trim());
    if (window.location.hash !== next) {
      window.history.replaceState(null, "", next);
    }
  }, 300);
});

const results = computed(() => searchComponents(query.value, props.cat));
const grouped = computed(() =>
  CATEGORIES
    .map((cat) => ({ cat, items: results.value.filter((item) => item.category === cat.id) }))
    .filter((group) => group.items.length > 0));
</script>

<template>
  <div class="gui-page">
    <header class="gui-page-head">
      <p class="gui-eyebrow">{{ tr("Catalog", "الكتالوج") }}</p>
      <h2 class="gui-page-title">{{ tr("Component catalog", "كتالوج المكوّنات") }}</h2>
      <p class="gui-page-desc">
        {{ tr(`${COMPONENTS.length} components and ${TOTAL_VARIANTS} variants — every component in more than one version, each variant with its own link and live preview. Search components or variants, in Arabic or English.`,
              `${COMPONENTS.length} مكوّن و${TOTAL_VARIANTS} نسخة — كل مكوّن منه أكثر من نسخة، وكل نسخة لها رابطها ومعاينتها الحية. ابحث بالمكوّن أو النسخة، بالعربي أو الإنجليزي.`) }}
      </p>
    </header>

    <div class="grid gap-5">
      <label class="gui-search w-full sm:max-w-2xl">
        <Search :size="18" aria-hidden="true" style="color: var(--muted); flex: none" />
        <input id="catalog-search" v-model="query" type="search"
          :placeholder="tr('Search: table, cards, جدول، بطاقات، kanban…', 'ابحث: جدول، بطاقات، موبايل، table، kanban…')"
          :aria-label="tr('Search components or variants', 'ابحث في المكوّنات أو النسخ')" />
        <button v-if="query" type="button" class="gui-icon-btn flex-none"
          style="width:2.25rem;height:2.25rem"
          :aria-label="tr('Clear search', 'امسح البحث')" @click="query = ''">
          <X :size="16" aria-hidden="true" />
        </button>
      </label>

      <nav class="gui-tabs" :aria-label="tr('Categories', 'التصنيفات')">
        <a :href="href.catalog('all', query.trim())"
          :data-active="cat === 'all'" :aria-current="cat === 'all' ? 'page' : undefined">
          {{ tr("All", "الكل") }} <span class="gui-tab-count">{{ COMPONENTS.length }}</span>
        </a>
        <a v-for="entry in CATEGORIES" :key="entry.id"
          :href="href.catalog(entry.id, query.trim())"
          :data-active="cat === entry.id" :aria-current="cat === entry.id ? 'page' : undefined">
          {{ tr(entry.en, entry.ar) }} <span class="gui-tab-count">{{ byCategory(entry.id).length }}</span>
        </a>
        <span class="ms-auto pb-2.5 text-[14.5px] font-semibold gui-muted" role="status">
          {{ results.length }} {{ tr("shown", "ظاهر") }}
        </span>
      </nav>
    </div>

    <p v-if="results.length === 0" class="gui-panel px-6 py-14 text-center text-[15.5px] gui-muted">
      {{ tr("No component matches — try another word.", "لا مكوّن مطابق — جرّب كلمة أخرى.") }}
      <button type="button" class="ms-2 font-bold hover:underline" style="color: var(--primary)" @click="query = ''">
        {{ tr("Clear search", "امسح البحث") }}
      </button>
    </p>

    <section v-for="group in grouped" :key="group.cat.id" class="grid gap-6">
      <div class="gui-section-head">
        <h3 class="gui-section-title">
          {{ tr(group.cat.en, group.cat.ar) }}
          <span class="text-[15px] font-bold gui-muted">· {{ group.items.length }}</span>
        </h3>
        <p class="gui-section-desc">{{ tr(group.cat.descEn, group.cat.descAr) }}</p>
      </div>
      <div class="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 [&>*]:min-w-0">
        <ComponentCard v-for="item in group.items" :key="item.id" :item="item" :lang="lang" />
      </div>
    </section>
  </div>
</template>
