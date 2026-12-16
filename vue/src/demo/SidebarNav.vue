<script setup lang="ts">
/**
 * Catalog side navigation for the internal demo pages
 * (catalog / component / themes / docs / license — never the home page),
 * below the top bar. Catalog elements only, two levels: collapsible
 * category groups > one link per component. No variants, no variant
 * links and no variant counter here — variants live on the component
 * page itself. The in-sidebar search filters components (a variant
 * name still finds its component), and the current component's group
 * opens itself.
 */
import { computed, nextTick, ref, watch } from "vue";
import { ChevronDown, Search, X } from "lucide-vue-next";
import type { Lang } from "../index";
import {
  CATEGORIES, byCategory, byId, searchComponents,
  type CatalogItem, type CategoryId,
} from "./catalog";
import { href, navigate, type Route } from "./router";

const props = defineProps<{ lang: Lang; route: Route }>();
const emit = defineEmits<{ close: []; navigate: [] }>();
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);

const root = ref<HTMLElement | null>(null);
const query = ref("");
const searching = computed(() => query.value.trim().length > 0);

const groups = computed(() =>
  CATEGORIES.map((cat) => {
    const all = byCategory(cat.id);
    const items = searching.value
      ? searchComponents(query.value, cat.id)
      : all;
    return { cat, total: all.length, items };
  }).filter((group) => !searching.value || group.items.length > 0));
const matchCount = computed(() =>
  groups.value.reduce((sum, group) => sum + group.items.length, 0));

/* ---------- collapsible groups ---------- */
type GroupKey = CategoryId;
const open = ref<Record<GroupKey, boolean>>({
  primitives: true, core: false, extras: false,
});
const isOpen = (key: GroupKey) => searching.value || open.value[key];
function toggle(key: GroupKey) {
  open.value = { ...open.value, [key]: !open.value[key] };
}

const itemActive = (item: CatalogItem) =>
  props.route.name === "component" && props.route.id === item.id;

/* The group holding the current page opens itself. */
function openCurrentGroup(route: Route) {
  const next = { ...open.value };
  if (route.name === "component") {
    const item = byId(route.id);
    if (item) {
      next[item.category] = true;
    }
  } else if (route.name === "catalog" && route.cat !== "all") {
    next[route.cat] = true;
  }
  open.value = next;
}
watch(() => props.route, (route) => {
  openCurrentGroup(route);
  nextTick(() => {
    const active = root.value?.querySelector<HTMLElement>('[aria-current="true"]');
    const nav = root.value?.querySelector<HTMLElement>(".gui-sidebar-scroll");
    if (!active || !nav || typeof active.scrollIntoView !== "function") return;
    const a = active.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    if (a.top < n.top || a.bottom > n.bottom) {
      active.scrollIntoView({ block: "center" });
    }
  });
}, { immediate: true });


function onSearchEnter() {
  /* Go to the first matching component; variants are picked on its page. */
  const first = groups.value[0]?.items[0];
  if (first) {
    query.value = "";
    emit("navigate");
    navigate(href.component(first.id));
  }
}
function clearSearch() {
  query.value = "";
}
</script>

<template>
  <div ref="root" class="flex min-h-0 flex-1 flex-col">
    <!-- mobile drawer close (brand lives in the top bar) -->
    <div class="flex items-center px-5 pb-1 pt-4 lg:hidden">
      <span class="text-[15px] font-extrabold">{{ tr("Catalog", "الكتالوج") }}</span>
      <button type="button" class="gui-icon-btn ms-auto"
        :aria-label="tr('Close menu', 'اقفل القائمة')" @click="emit('close')">
        <X :size="18" aria-hidden="true" />
      </button>
    </div>

    <!-- in-sidebar search: filters the items below -->
    <div class="px-5 pb-3 pt-5 lg:pt-6">
      <label class="gui-search" style="min-height: 2.875rem; box-shadow: none; padding-inline: .95rem">
        <Search :size="16" aria-hidden="true" style="color: var(--muted); flex: none" />
        <input id="sidebar-search" v-model="query" type="search"
          class="text-[15px]"
          :placeholder="tr('Filter elements…', 'صفِّ العناصر…')"
          :aria-label="tr('Filter side navigation by component', 'فلتر التنقل الجانبي بالمكوّن')"
          @keydown.enter.prevent="onSearchEnter"
          @keydown.escape="clearSearch" />
        <button v-if="query" type="button" class="flex-none"
          :aria-label="tr('Clear filter', 'امسح الفلتر')" @click="clearSearch">
          <X :size="15" aria-hidden="true" style="color: var(--muted)" />
        </button>
      </label>
      <p v-if="searching" class="px-1 pt-2 text-[13px] gui-muted" role="status">
        {{ matchCount }} {{ tr("matching components", "مكوّن مطابق") }}
      </p>
    </div>

    <nav class="gui-sidebar-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-6"
      :aria-label="tr('Side navigation', 'التنقل الجانبي')">
      <!-- catalog elements only: category, then element -->
      <div v-for="group in groups" :key="group.cat.id">
        <button type="button" class="gui-side-group" :aria-expanded="isOpen(group.cat.id)"
          :aria-controls="`side-group-${group.cat.id}`" @click="toggle(group.cat.id)">
          <span class="min-w-0 flex-1 truncate text-start">{{ tr(group.cat.en, group.cat.ar) }}</span>
          <ChevronDown :size="15" aria-hidden="true" class="gui-side-chevron"
            :data-open="isOpen(group.cat.id)" />
        </button>
        <ul v-show="isOpen(group.cat.id)" :id="`side-group-${group.cat.id}`"
          class="grid gap-0.5 pb-1">
          <li v-for="item in group.items" :key="item.id">
            <a :href="href.component(item.id)" class="gui-side-link gui-side-item"
              :data-active="itemActive(item)"
              :aria-current="itemActive(item) ? 'true' : undefined"
              @click="emit('navigate')">
              <span class="min-w-0 flex-1 truncate">{{ tr(item.en, item.ar) }}</span>
            </a>
          </li>
        </ul>
      </div>

      <p v-if="searching && matchCount === 0" class="px-2 py-8 text-center text-[14px] gui-muted">
        {{ tr("Nothing matches this filter.", "مفيش حاجة مطابقة للفلتر ده.") }}
        <button type="button" class="font-bold hover:underline" style="color: var(--primary)"
          @click="clearSearch">
          {{ tr("Clear", "امسح") }}
        </button>
      </p>
    </nav>

    <!-- footer slot: theme picker on mobile, quiet note on desktop -->
    <div class="border-t px-5 py-4" style="border-color: var(--line)">
      <slot name="footer">
        <p class="text-[13px] leading-relaxed gui-muted">
          {{ tr("Arabic RTL + English · MIT licensed", "عربي RTL + إنجليزي · مرخّصة MIT") }}
        </p>
      </slot>
    </div>
  </div>
</template>

<style scoped>
/* Sidebar type is 15.5px; hierarchy comes from weight and colour —
   group labels are quiet, the active element sits on accent-soft. */
.gui-side-group {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  width: 100%;
  min-height: 2.625rem;
  margin-top: 1.25rem;
  padding: 0.5rem 0.625rem;
  border-radius: 11px;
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
  gap: 0.6rem;
  min-height: 2.625rem;
  padding: 0.625rem 0.875rem;
  border-radius: 11px;
  font-size: 15.5px;
  font-weight: 600;
  color: var(--muted);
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
  top: 22%;
  bottom: 22%;
  width: 3.5px;
  border-radius: 4px;
  background: var(--primary);
}
.gui-side-item {
  min-height: 2.5rem;
  font-size: 15.5px;
  font-weight: 600;
  color: var(--muted);
}
.gui-side-item:hover,
.gui-side-item[data-active="true"] {
  color: var(--primary);
}
.gui-side-toggle:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.gui-side-link:focus-visible,
.gui-side-group:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 1px;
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
