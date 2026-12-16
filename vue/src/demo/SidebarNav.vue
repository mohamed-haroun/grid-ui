<script setup lang="ts">
/**
 * Detailed side navigation for the internal demo pages
 * (catalog / component / themes / docs / license — never the home page).
 * Three levels: collapsible category groups > component > its variants
 * as sub-links that open the component page on that variant. The
 * in-sidebar search matches components AND variant names; the current
 * component's group and variant list open themselves, and the active
 * variant link carries aria-current="page".
 */
import { computed, nextTick, ref, watch } from "vue";
import {
  Blocks, BookOpen, ChevronDown, Component, Home, LayoutGrid, Palette,
  Scale, Search, Sparkles, X,
} from "lucide-vue-next";
import type { Lang } from "../index";
import {
  CATEGORIES, COMPONENTS, TOTAL_VARIANTS, byCategory, byId, componentMatches,
  searchVariants, type CatalogItem, type CategoryId, type VariantDef,
} from "./catalog";
import { href, navigate, type Route } from "./router";

const props = defineProps<{ lang: Lang; route: Route }>();
const emit = defineEmits<{ close: []; navigate: [] }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);

const root = ref<HTMLElement | null>(null);
const query = ref("");
const searching = computed(() => query.value.trim().length > 0);

const START = computed(() => [
  { key: "home", to: href.home, icon: Home, label: tr("Home", "الرئيسية"), hint: "home الرئيسية" },
  { key: "docs", to: href.docs, icon: BookOpen, label: tr("Documentation", "التوثيق"), hint: "docs documentation توثيق شرح" },
  { key: "themes", to: href.themes, icon: Palette, label: tr("Themes", "الثيمات"), hint: "themes theme ثيمات ألوان" },
  { key: "license", to: href.license, icon: Scale, label: tr("License", "الترخيص"), hint: "license mit ترخيص" },
]);
const CATEGORY_ICONS: Record<CategoryId, typeof Blocks> = {
  primitives: Component,
  core: Blocks,
  extras: Sparkles,
};

const filteredStart = computed(() => {
  if (!searching.value) return START.value;
  const q = query.value.trim().toLowerCase();
  return START.value.filter((entry) =>
    `${entry.label} ${entry.hint}`.toLowerCase().includes(q));
});
interface SideItem {
  item: CatalogItem;
  /** Variants shown under the item (all, or only the search matches). */
  variants: VariantDef[];
}
const groups = computed(() =>
  CATEGORIES.map((cat) => {
    const all = byCategory(cat.id);
    let items: SideItem[];
    if (!searching.value) {
      items = all.map((item) => ({ item, variants: item.variants }));
    } else {
      /* A component match shows all its variants; a variant-only match
         shows just the matching variants under their component. */
      const matched = new Map<string, VariantDef[]>();
      for (const match of searchVariants(query.value, cat.id)) {
        matched.set(match.item.id, [...(matched.get(match.item.id) ?? []), match.variant]);
      }
      items = all.flatMap((item) => {
        if (componentMatches(item, query.value)) {
          return [{ item, variants: item.variants }];
        }
        const variants = matched.get(item.id);
        return variants?.length ? [{ item, variants }] : [];
      });
    }
    return { cat, icon: CATEGORY_ICONS[cat.id], total: all.length, items };
  }).filter((group) => !searching.value || group.items.length > 0));
const matchCount = computed(() =>
  filteredStart.value.length
  + groups.value.reduce((sum, group) =>
    sum + group.items.reduce((n, entry) => n + 1 + entry.variants.length, 0), 0));

/* ---------- collapsible groups ---------- */
type GroupKey = "start" | CategoryId;
const open = ref<Record<GroupKey, boolean>>({
  start: true, primitives: true, core: false, extras: false,
});
const isOpen = (key: GroupKey) => searching.value || open.value[key];
function toggle(key: GroupKey) {
  open.value = { ...open.value, [key]: !open.value[key] };
}

/* ---------- per-component variant lists ---------- */
const expandedItems = ref<Record<string, boolean>>({});
const isItemOpen = (item: CatalogItem) =>
  searching.value || !!expandedItems.value[item.id];
function toggleItem(item: CatalogItem) {
  expandedItems.value = {
    ...expandedItems.value, [item.id]: !expandedItems.value[item.id],
  };
}
const allExpanded = computed(() =>
  COMPONENTS.every((item) => expandedItems.value[item.id]));
function toggleAllItems() {
  const next = !allExpanded.value;
  expandedItems.value = Object.fromEntries(
    COMPONENTS.map((item) => [item.id, next]));
}
const itemActive = (item: CatalogItem) =>
  props.route.name === "component" && props.route.id === item.id;
const variantActive = (item: CatalogItem, entry: VariantDef) =>
  itemActive(item)
  && ((props.route as { variant?: string }).variant ?? item.variants[0].id) === entry.id;

/* The group + variant list holding the current page open themselves. */
function openCurrentGroup(route: Route) {
  const next = { ...open.value };
  if (route.name === "component") {
    const item = byId(route.id);
    if (item) {
      next[item.category] = true;
      expandedItems.value = { ...expandedItems.value, [item.id]: true };
    }
  } else if (route.name === "catalog" && route.cat !== "all") {
    next[route.cat] = true;
  } else if (route.name === "docs" || route.name === "themes" || route.name === "license") {
    next.start = true;
  }
  open.value = next;
}
watch(() => props.route, (route) => {
  openCurrentGroup(route);
  nextTick(() => {
    const active = root.value?.querySelector<HTMLElement>('[aria-current="page"]');
    const nav = root.value?.querySelector<HTMLElement>(".gui-sidebar-scroll");
    if (!active || !nav || typeof active.scrollIntoView !== "function") return;
    const a = active.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    if (a.top < n.top || a.bottom > n.bottom) {
      active.scrollIntoView({ block: "center" });
    }
  });
}, { immediate: true });

const startActive = (key: string) => props.route.name === key;
const catalogActive = computed(() => props.route.name === "catalog");

function onSearchEnter() {
  /* Prefer a direct variant match, then the first matching component. */
  const variantMatch = searchVariants(query.value)[0];
  const first = groups.value[0]?.items[0]?.item;
  const target = variantMatch
    ? href.component(variantMatch.item.id, variantMatch.variant.id)
    : first ? href.component(first.id) : undefined;
  if (target) {
    query.value = "";
    emit("navigate");
    navigate(target);
  }
}
function clearSearch() {
  query.value = "";
}
</script>

<template>
  <div ref="root" class="flex min-h-0 flex-1 flex-col">
    <!-- brand -->
    <div class="flex items-center gap-2.5 px-4 pb-3 pt-4">
      <a :href="href.home" class="flex min-w-0 items-center gap-2.5" @click="emit('navigate')">
        <span class="grid size-9 flex-none place-items-center text-white"
          style="background: var(--primary); border-radius: var(--radius-md)">
          <LayoutGrid :size="18" aria-hidden="true" />
        </span>
        <span class="min-w-0 leading-tight">
          <span class="block truncate text-[16px] font-extrabold">
            GridUI <span style="color: var(--primary)">Vue</span>
          </span>
          <span class="block truncate text-[12px] gui-muted">
            {{ COMPONENTS.length }} {{ tr("components", "مكوّن") }} · {{ TOTAL_VARIANTS }} {{ tr("variants · MIT", "نسخة · MIT") }}
          </span>
        </span>
      </a>
      <button type="button" class="gui-icon-btn ms-auto lg:hidden"
        :aria-label="tr('Close menu', 'اقفل القائمة')" @click="emit('close')">
        <X :size="18" aria-hidden="true" />
      </button>
    </div>

    <!-- in-sidebar search: filters the items below -->
    <div class="px-3 pb-2">
      <label class="flex h-10 items-center gap-2 border px-3"
        style="border-color: var(--line); border-radius: var(--radius-md); background: var(--surface)">
        <Search :size="15" aria-hidden="true" style="color: var(--muted); flex: none" />
        <input id="sidebar-search" v-model="query" type="search"
          class="w-full min-w-0 bg-transparent text-[14px] outline-none"
          :placeholder="tr('Filter components or variants…', 'فلتر المكوّنات أو النسخ…')"
          :aria-label="tr('Filter side navigation by component or variant', 'فلتر التنقل الجانبي بالمكوّن أو النسخة')"
          @keydown.enter.prevent="onSearchEnter"
          @keydown.escape="clearSearch" />
        <button v-if="query" type="button" class="flex-none"
          :aria-label="tr('Clear filter', 'امسح الفلتر')" @click="clearSearch">
          <X :size="15" aria-hidden="true" style="color: var(--muted)" />
        </button>
      </label>
      <p v-if="searching" class="px-1 pt-1.5 text-[12px] gui-muted" role="status">
        {{ matchCount }} {{ tr("matching links (components + variants)", "رابط مطابق (مكوّنات + نسخ)") }}
      </p>
    </div>

    <nav class="gui-sidebar-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-4"
      :aria-label="tr('Side navigation', 'التنقل الجانبي')">
      <!-- start group -->
      <div v-if="filteredStart.length">
        <button type="button" class="gui-side-group" :aria-expanded="isOpen('start')"
          aria-controls="side-group-start" @click="toggle('start')">
          <span>{{ tr("Start", "البداية") }}</span>
          <ChevronDown :size="15" aria-hidden="true" class="gui-side-chevron"
            :data-open="isOpen('start')" />
        </button>
        <ul v-show="isOpen('start')" id="side-group-start" class="grid gap-0.5 pb-1">
          <li v-for="entry in filteredStart" :key="entry.key">
            <a :href="entry.to" class="gui-side-link" :data-active="startActive(entry.key)"
              :aria-current="startActive(entry.key) ? 'page' : undefined"
              @click="emit('navigate')">
              <component :is="entry.icon" :size="16" aria-hidden="true" class="flex-none" />
              <span class="min-w-0 flex-1 truncate">{{ entry.label }}</span>
            </a>
          </li>
        </ul>
      </div>

      <!-- components, grouped by category -->
      <div class="flex items-center gap-2 px-2 pb-1 pt-4">
        <span class="text-[12px] font-extrabold uppercase gui-muted">
          {{ tr("Components", "المكونات") }}
        </span>
        <span class="gui-side-count">{{ COMPONENTS.length }} · {{ TOTAL_VARIANTS }}</span>
        <button type="button" class="ms-auto text-[12.5px] font-bold hover:underline"
          style="color: var(--primary)" :aria-pressed="allExpanded" @click="toggleAllItems">
          {{ allExpanded ? tr("Collapse variants", "اقفل النسخ") : tr("Expand variants", "افتح النسخ") }}
        </button>
        <a :href="href.catalog()" class="text-[12.5px] font-bold hover:underline"
          style="color: var(--primary)"
          :aria-current="catalogActive ? 'page' : undefined"
          @click="emit('navigate')">
          {{ tr("Catalog", "الكتالوج") }}
        </a>
      </div>

      <div v-for="group in groups" :key="group.cat.id">
        <button type="button" class="gui-side-group" :aria-expanded="isOpen(group.cat.id)"
          :aria-controls="`side-group-${group.cat.id}`" @click="toggle(group.cat.id)">
          <component :is="group.icon" :size="15" aria-hidden="true" class="flex-none" />
          <span class="min-w-0 flex-1 truncate text-start">{{ tr(group.cat.en, group.cat.ar) }}</span>
          <span class="gui-side-count">
            <template v-if="searching">{{ group.items.length }}/{{ group.total }}</template>
            <template v-else>{{ group.total }}</template>
          </span>
          <ChevronDown :size="15" aria-hidden="true" class="gui-side-chevron"
            :data-open="isOpen(group.cat.id)" />
        </button>
        <ul v-show="isOpen(group.cat.id)" :id="`side-group-${group.cat.id}`"
          class="grid gap-0.5 pb-1">
          <li v-for="entry in group.items" :key="entry.item.id">
            <div class="gui-side-item-row">
              <a :href="href.component(entry.item.id)" class="gui-side-link gui-side-item"
                :data-active="itemActive(entry.item)"
                :aria-current="itemActive(entry.item) ? 'true' : undefined"
                @click="emit('navigate')">
                <span class="min-w-0 flex-1 truncate">{{ tr(entry.item.en, entry.item.ar) }}</span>
                <span class="gui-side-count" :title="tr('variants', 'نسخ')">{{ entry.item.variants.length }}</span>
              </a>
              <button type="button" class="gui-side-toggle"
                :aria-expanded="isItemOpen(entry.item)"
                :aria-controls="`side-variants-${entry.item.id}`"
                :aria-label="tr(`${entry.item.en} variants`, `نسخ ${entry.item.ar}`)"
                @click="toggleItem(entry.item)">
                <ChevronDown :size="15" aria-hidden="true" class="gui-side-chevron"
                  :data-open="isItemOpen(entry.item)" />
              </button>
            </div>
            <ul v-show="isItemOpen(entry.item)" :id="`side-variants-${entry.item.id}`"
              class="gui-side-variants"
              :aria-label="tr(`${entry.item.en} variants`, `نسخ ${entry.item.ar}`)">
              <li v-for="variantEntry in entry.variants" :key="variantEntry.id">
                <a :href="href.component(entry.item.id, variantEntry.id)"
                  class="gui-side-link gui-side-variant"
                  :data-variant-link="`${entry.item.id}/${variantEntry.id}`"
                  :data-active="variantActive(entry.item, variantEntry)"
                  :aria-current="variantActive(entry.item, variantEntry) ? 'page' : undefined"
                  @click="emit('navigate')">
                  <span class="min-w-0 flex-1 truncate">{{ tr(variantEntry.en, variantEntry.ar) }}</span>
                  <code dir="ltr" class="gui-side-code">{{ variantEntry.id }}</code>
                </a>
              </li>
            </ul>
          </li>
        </ul>
      </div>

      <p v-if="searching && matchCount === 0" class="px-2 py-6 text-center text-[13px] gui-muted">
        {{ tr("Nothing matches this filter.", "مفيش حاجة مطابقة للفلتر ده.") }}
        <button type="button" class="font-bold hover:underline" style="color: var(--primary)"
          @click="clearSearch">
          {{ tr("Clear", "امسح") }}
        </button>
      </p>
    </nav>

    <!-- footer slot: theme picker on mobile, quiet note on desktop -->
    <div class="border-t px-4 py-3" style="border-color: var(--line)">
      <slot name="footer">
        <p class="text-[12px] leading-relaxed gui-muted">
          {{ tr("Arabic RTL + English · MIT licensed", "عربي RTL + إنجليزي · مرخّصة MIT") }}
        </p>
      </slot>
    </div>
  </div>
</template>

<style scoped>
.gui-side-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 2.5rem;
  padding: 0.45rem 0.5rem;
  border-radius: var(--radius-md);
  font: inherit;
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
  cursor: pointer;
  text-align: start;
}
.gui-side-group:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.gui-side-chevron {
  flex: none;
  transition: transform 0.18s ease;
}
.gui-side-chevron[data-open="false"] {
  transform: rotate(-90deg);
}
[dir="rtl"] .gui-side-chevron[data-open="false"] {
  transform: rotate(90deg);
}
.gui-side-count {
  flex: none;
  min-width: 1.5rem;
  padding: 0.05rem 0.4rem;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 11.5px;
  font-weight: 800;
  line-height: 1.5;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.gui-sidebar-scroll ul,
.gui-sidebar-scroll li {
  min-width: 0;
}
.gui-side-link {
  position: relative;
  width: 100%;
  min-width: 0;
  scroll-margin-block: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 2.5rem;
  padding: 0.45rem 0.6rem;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  text-decoration: none;
}
.gui-side-link:hover {
  background: var(--surface-2);
}
.gui-side-link[data-active="true"] {
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 800;
}
.gui-side-link[data-active="true"]::before {
  content: "";
  position: absolute;
  inset-inline-start: 0;
  top: 20%;
  bottom: 20%;
  width: 3px;
  border-radius: 3px;
  background: var(--primary);
}
.gui-side-item {
  min-height: 2.375rem;
  padding-inline-start: 1.9rem;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--muted);
}
.gui-side-item:hover,
.gui-side-item[data-active="true"] {
  color: var(--ink);
}
.gui-side-item[data-active="true"] {
  color: var(--primary);
}
.gui-side-item-row {
  display: flex;
  align-items: stretch;
  gap: 0.125rem;
  min-width: 0;
}
.gui-side-item-row .gui-side-item {
  flex: 1;
  min-width: 0;
  width: auto;
}
.gui-side-toggle {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.375rem;
  min-height: 2.375rem;
  border-radius: var(--radius-md);
  color: var(--muted);
  cursor: pointer;
}
.gui-side-toggle:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.gui-side-variants {
  display: grid;
  gap: 0.125rem;
  margin-inline-start: 1.9rem;
  padding-inline-start: 0.5rem;
  border-inline-start: 1px solid var(--line);
  padding-bottom: 0.25rem;
}
.gui-side-variant {
  min-height: 2.25rem;
  padding: 0.35rem 0.6rem;
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
}
.gui-side-variant:hover,
.gui-side-variant[data-active="true"] {
  color: var(--ink);
}
.gui-side-variant[data-active="true"] {
  color: var(--primary);
}
.gui-side-link:focus-visible,
.gui-side-group:focus-visible,
.gui-side-toggle:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 1px;
}
.gui-side-code {
  flex: none;
  min-width: 0;
  max-width: 42%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10.5px;
  color: var(--muted);
  opacity: 0.75;
}
.gui-sidebar-scroll {
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
  overscroll-behavior: contain;
}
@media (prefers-reduced-motion: reduce) {
  .gui-side-chevron {
    transition: none;
  }
}
</style>
