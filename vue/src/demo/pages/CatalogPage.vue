<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Search } from "lucide-vue-next";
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
  <div class="grid gap-6">
    <header class="grid gap-1.5">
      <h2 class="text-[26px] font-extrabold leading-tight sm:text-[32px]">
        {{ tr("Component catalog", "كتالوج المكوّنات") }}
      </h2>
      <p class="max-w-3xl text-[15px] leading-relaxed gui-muted">
        {{ tr(`${COMPONENTS.length} components and ${TOTAL_VARIANTS} variants — every component in more than one version, each variant with its own link and live preview. Search components or variants, in Arabic or English.`,
              `${COMPONENTS.length} مكوّن و${TOTAL_VARIANTS} نسخة — كل مكوّن منه أكثر من نسخة، وكل نسخة لها رابطها ومعاينتها الحية. ابحث بالمكوّن أو النسخة، بالعربي أو الإنجليزي.`) }}
      </p>
    </header>

    <label class="flex h-12 w-full items-center gap-2.5 border px-4 sm:max-w-xl"
      style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
      <Search :size="17" aria-hidden="true" style="color: var(--muted); flex: none" />
      <input v-model="query" type="search" class="w-full min-w-0 bg-transparent text-base outline-none"
        :placeholder="tr('Search: table, cards, جدول، بطاقات، kanban…', 'ابحث: جدول، بطاقات، موبايل، table، kanban…')"
        :aria-label="tr('Search components or variants', 'ابحث في المكوّنات أو النسخ')" />
      <button v-if="query" type="button" class="flex-none text-sm font-semibold"
        style="color: var(--primary)" @click="query = ''">
        {{ tr("Clear", "مسح") }}
      </button>
    </label>

    <nav class="flex flex-wrap items-center gap-2 pb-0.5" :aria-label="tr('Categories', 'التصنيفات')">
      <a :href="href.catalog('all', query.trim())" class="gui-chip flex-none"
        :data-active="cat === 'all'" :aria-current="cat === 'all' ? 'page' : undefined">
        {{ tr("All", "الكل") }} · {{ COMPONENTS.length }}
      </a>
      <a v-for="entry in CATEGORIES" :key="entry.id"
        :href="href.catalog(entry.id, query.trim())" class="gui-chip flex-none"
        :data-active="cat === entry.id" :aria-current="cat === entry.id ? 'page' : undefined">
        {{ tr(entry.en, entry.ar) }} · {{ byCategory(entry.id).length }}
      </a>
      <span class="ms-auto flex-none text-sm gui-muted" role="status">
        {{ results.length }} {{ tr("shown", "ظاهر") }}
      </span>
    </nav>

    <p v-if="results.length === 0" class="px-4 py-12 text-center text-sm"
      style="border-radius: var(--radius-lg); background: var(--surface-2); color: var(--muted)">
      {{ tr("No component matches — try another word.", "لا مكوّن مطابق — جرّب كلمة أخرى.") }}
      <button type="button" class="ms-2 font-semibold" style="color: var(--primary)" @click="query = ''">
        {{ tr("Clear search", "امسح البحث") }}
      </button>
    </p>

    <section v-for="group in grouped" :key="group.cat.id" class="grid gap-4 border-t pt-6" style="border-color: var(--line)">
      <div>
        <h3 class="text-[18px] font-bold">{{ tr(group.cat.en, group.cat.ar) }} <span class="text-[13px] font-bold gui-muted">· {{ group.items.length }}</span></h3>
        <p class="text-[15px] gui-muted">{{ tr(group.cat.descEn, group.cat.descAr) }}</p>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 [&>*]:min-w-0">
        <ComponentCard v-for="item in group.items" :key="item.id" :item="item" :lang="lang" />
      </div>
    </section>
  </div>
</template>
