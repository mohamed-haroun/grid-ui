<script setup lang="ts">
/**
 * GridUI Vue demo site shell — hash-routed pages:
 * #/ home · #/catalog · #/components/<id> · #/themes · #/docs · #/license
 * The home page has NO side navigation — a light topbar only. Internal
 * pages get the detailed sidebar (fixed 288px at inline-start on desktop,
 * a drawer with backdrop on mobile) plus the same light topbar.
 * Arabic RTL default, English LTR, theme + language persist.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ChevronLeft, ChevronRight, LayoutGrid, Menu, Search, X } from "lucide-vue-next";
import { ToastViewport, useToast, type Lang, type ToastKind } from "../index";
import {
  CATEGORIES, KIT_BRANDS, KIT_SHAPES, THEMES, byId, searchComponents,
  searchVariants, variantOf, type CatalogItem, type VariantDef,
} from "./catalog";
import { href, navigate, parseRoute, type Route } from "./router";
import SidebarNav from "./SidebarNav.vue";
import HomePage from "./pages/HomePage.vue";
import CatalogPage from "./pages/CatalogPage.vue";
import ComponentPage from "./pages/ComponentPage.vue";
import ThemesPage from "./pages/ThemesPage.vue";
import DocsPage from "./pages/DocsPage.vue";
import LicensePage from "./pages/LicensePage.vue";

const params = new URLSearchParams(window.location.search);
const stored = (key: string, allowed: string[], fallback: string) => {
  const fromUrl = params.get(key.replace("gridui-", "").replace("kit-", ""));
  if (fromUrl && allowed.includes(fromUrl)) return fromUrl;
  try {
    const v = window.localStorage.getItem(key);
    return v && allowed.includes(v) ? v : fallback;
  } catch { return fallback; }
};
const lang = ref<Lang>(stored("gridui-locale", ["ar", "en"], "ar") as Lang);
const theme = ref(stored("gridui-theme", THEMES.map((t) => t.id), "figma-kit"));
const kitBrand = ref(stored("gridui-kit-brand", KIT_BRANDS.map((b) => b.id), "blue"));
const kitShape = ref(stored("gridui-kit-shape", KIT_SHAPES.map((s) => s.id), "rounded"));
const tr = (en: string, ar: string) => (lang.value === "ar" ? ar : en);

const route = ref<Route>(parseRoute(window.location.hash));
/** Home is topbar-only; every internal page carries the side navigation. */
const showSidebar = computed(() => route.value.name !== "home");
const drawerOpen = ref(false);
const { toasts, push, dismiss } = useToast();
const notify = (title: string, kind: ToastKind = "success") => push({ kind, title });

const pageTitle = computed(() => {
  const base = "GridUI Vue";
  switch (route.value.name) {
    case "home": return `${base} — ${tr("Arabic RTL blocks for Vue 3", "بلوكات Vue بالعربي وRTL")}`;
    case "catalog": return `${tr("Catalog", "الكتالوج")} · ${base}`;
    case "component": {
      const item = byId(route.value.id);
      if (!item) return `${tr("Not found", "مش موجود")} · ${base}`;
      const selected = variantOf(item, route.value.variant);
      return `${tr(item.en, item.ar)} — ${tr(selected.en, selected.ar)} · ${base}`;
    }
    case "themes": return `${tr("Themes", "الثيمات")} · ${base}`;
    case "docs": return `${tr("Documentation", "التوثيق")} · ${base}`;
    case "license": return `${tr("License", "الترخيص")} · ${base}`;
    default: return `${tr("Not found", "مش موجود")} · ${base}`;
  }
});

/** Light topbar path: Home / shelf / current page. */
const crumbs = computed<Array<{ label: string; to?: string }>>(() => {
  const home = { label: tr("Home", "الرئيسية"), to: href.home };
  switch (route.value.name) {
    case "home": return [{ label: tr("Home", "الرئيسية") }];
    case "catalog": {
      const cat = CATEGORIES.find((entry) => entry.id === (route.value as { cat: string }).cat);
      return cat
        ? [home, { label: tr("Catalog", "الكتالوج"), to: href.catalog() },
           { label: tr(cat.en, cat.ar) }]
        : [home, { label: tr("Catalog", "الكتالوج") }];
    }
    case "component": {
      const item = byId(route.value.id);
      if (!item) return [home, { label: tr("Catalog", "الكتالوج"), to: href.catalog() },
        { label: tr("Not found", "مش موجود") }];
      const cat = CATEGORIES.find((entry) => entry.id === item.category);
      const selected = variantOf(item, route.value.variant);
      return [home,
        { label: tr(cat?.en ?? "Catalog", cat?.ar ?? "الكتالوج"), to: href.catalog(item.category) },
        { label: tr(item.en, item.ar), to: href.component(item.id) },
        { label: tr(selected.en, selected.ar) }];
    }
    case "themes": return [home, { label: tr("Themes", "الثيمات") }];
    case "docs": return [home, { label: tr("Documentation", "التوثيق") }];
    case "license": return [home, { label: tr("License", "الترخيص") }];
    default: return [home, { label: tr("Not found", "مش موجود") }];
  }
});

watch([lang, theme, kitBrand, kitShape, pageTitle], () => {
  document.documentElement.lang = lang.value;
  document.documentElement.dir = lang.value === "ar" ? "rtl" : "ltr";
  document.documentElement.dataset.theme = theme.value;
  document.documentElement.dataset.brand = kitBrand.value;
  document.documentElement.dataset.shape = kitShape.value;
  document.title = pageTitle.value;
  try {
    window.localStorage.setItem("gridui-locale", lang.value);
    window.localStorage.setItem("gridui-theme", theme.value);
    window.localStorage.setItem("gridui-kit-brand", kitBrand.value);
    window.localStorage.setItem("gridui-kit-shape", kitShape.value);
  } catch { /* private mode */ }
}, { immediate: true });

function onHashChange() {
  const next = parseRoute(window.location.hash);
  const samePage = next.name === route.value.name
    && (next.name !== "component" || (route.value.name === "component" && next.id === route.value.id));
  route.value = next;
  drawerOpen.value = false;
  closeSearch();
  mobileSearchOpen.value = false;
  if (!samePage) {
    nextTick(() => window.scrollTo({ top: 0 }));
  }
}

/* ---------- mobile drawer ---------- */
const menuButton = ref<HTMLButtonElement | null>(null);
const isDesktop = ref(false);
let desktopQuery: MediaQueryList | undefined;
function onDesktopChange(event: MediaQueryListEvent) {
  isDesktop.value = event.matches;
  if (event.matches) drawerOpen.value = false;
}
watch(drawerOpen, (open) => {
  document.body.style.overflow = open && !isDesktop.value ? "hidden" : "";
});
function openDrawer() {
  drawerOpen.value = true;
  nextTick(() => document.getElementById("sidebar-search")?.focus());
}
function closeDrawer(restoreFocus = true) {
  if (!drawerOpen.value) return;
  drawerOpen.value = false;
  if (restoreFocus) nextTick(() => menuButton.value?.focus());
}

/* ---------- global search (topbar) ---------- */
const searchQuery = ref("");
const searchOpen = ref(false);
const mobileSearchOpen = ref(false);
const searchIndex = ref(0);
const searchInput = ref<HTMLInputElement | null>(null);
const mobileSearchInput = ref<HTMLInputElement | null>(null);
interface SearchEntry {
  key: string;
  item: CatalogItem;
  variant?: VariantDef;
  to: string;
}
/** Topbar search covers variants too: variant matches first, then components. */
const searchResults = computed<SearchEntry[]>(() => {
  const q = searchQuery.value.trim();
  if (!q) return [];
  const variantEntries = searchVariants(q).slice(0, 5).map(({ item, variant }) => ({
    key: `${item.id}/${variant.id}`, item, variant,
    to: href.component(item.id, variant.id),
  }));
  const componentEntries = searchComponents(q).map((item) => ({
    key: item.id, item, to: href.component(item.id),
  }));
  const seen = new Set<string>();
  return [...variantEntries, ...componentEntries]
    .filter((entry) => !seen.has(entry.key) && seen.add(entry.key))
    .slice(0, 8);
});
function onSearchBlur() {
  setTimeout(closeSearch, 150);
}
function skipToContent() {
  document.getElementById("main")?.scrollIntoView();
}
function closeSearch() {
  searchOpen.value = false;
  searchIndex.value = 0;
}
function openResult(entry: SearchEntry) {
  searchQuery.value = "";
  closeSearch();
  mobileSearchOpen.value = false;
  navigate(entry.to);
}
function submitSearch() {
  const picked = searchResults.value[searchIndex.value];
  if (searchOpen.value && picked) {
    openResult(picked);
  } else if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim();
    searchQuery.value = "";
    closeSearch();
    mobileSearchOpen.value = false;
    navigate(href.catalog("all", q));
  }
}
function onSearchKey(event: KeyboardEvent) {
  if (event.key === "ArrowDown" && searchResults.value.length) {
    event.preventDefault();
    searchOpen.value = true;
    searchIndex.value = (searchIndex.value + 1) % searchResults.value.length;
  } else if (event.key === "ArrowUp" && searchResults.value.length) {
    event.preventDefault();
    searchIndex.value = (searchIndex.value - 1 + searchResults.value.length) % searchResults.value.length;
  } else if (event.key === "Enter") {
    event.preventDefault();
    submitSearch();
  } else if (event.key === "Escape") {
    closeSearch();
    mobileSearchOpen.value = false;
  }
}
function toggleMobileSearch() {
  mobileSearchOpen.value = !mobileSearchOpen.value;
  if (mobileSearchOpen.value) {
    nextTick(() => mobileSearchInput.value?.focus());
  }
}
function onGlobalKey(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (window.matchMedia("(min-width: 768px)").matches) {
      searchInput.value?.focus();
    } else {
      mobileSearchOpen.value = true;
      nextTick(() => mobileSearchInput.value?.focus());
    }
  } else if (event.key === "Escape" && drawerOpen.value) {
    closeDrawer();
  }
}
onMounted(() => {
  window.addEventListener("hashchange", onHashChange);
  window.addEventListener("keydown", onGlobalKey);
  desktopQuery = window.matchMedia("(min-width: 1024px)");
  isDesktop.value = desktopQuery.matches;
  desktopQuery.addEventListener?.("change", onDesktopChange);
});
onBeforeUnmount(() => {
  window.removeEventListener("hashchange", onHashChange);
  window.removeEventListener("keydown", onGlobalKey);
  desktopQuery?.removeEventListener?.("change", onDesktopChange);
  document.body.style.overflow = "";
});

/** Home topbar navigation (home has no sidebar to carry these). */
const NAV = computed(() => [
  { key: "home", to: href.home, label: tr("Home", "الرئيسية") },
  { key: "catalog", to: href.catalog(), label: tr("Catalog", "الكتالوج") },
  { key: "themes", to: href.themes, label: tr("Themes", "الثيمات") },
  { key: "docs", to: href.docs, label: tr("Docs", "التوثيق") },
  { key: "license", to: href.license, label: tr("License", "الترخيص") },
]);
</script>

<template>
  <button type="button" class="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[130] gui-btn gui-btn-primary"
    @click="skipToContent">
    {{ tr("Skip to content", "تخطَّ للمحتوى") }}
  </button>

  <!-- mobile drawer backdrop (internal pages only) -->
  <div v-if="showSidebar && drawerOpen" class="fixed inset-0 z-40 bg-black/45 lg:hidden"
    aria-hidden="true" @click="closeDrawer()" />

  <!-- detailed side navigation: internal pages only, never home -->
  <aside v-if="showSidebar" class="gui-sidebar" :data-open="drawerOpen"
    :aria-hidden="!isDesktop && !drawerOpen ? 'true' : undefined">
    <SidebarNav :lang="lang" :route="route"
      @close="closeDrawer()" @navigate="closeDrawer(false)">
      <template #footer>
        <label class="grid gap-1.5 text-[12.5px] font-bold gui-muted lg:hidden">
          {{ tr("Theme", "الثيم") }}
          <select v-model="theme" class="gui-input h-10 w-full text-sm"
            :aria-label="tr('Theme', 'الثيم')">
            <option v-for="entry in THEMES" :key="entry.id" :value="entry.id">{{ tr(entry.en, entry.ar) }}</option>
          </select>
        </label>
        <p class="hidden text-[12px] leading-relaxed gui-muted lg:block">
          {{ tr("Arabic RTL + English · MIT licensed", "عربي RTL + إنجليزي · مرخّصة MIT") }}
        </p>
      </template>
    </SidebarNav>
  </aside>

  <div class="gui-demo min-h-dvh" :class="showSidebar ? 'lg:ms-[288px]' : ''">
    <!-- light topbar: brand/nav on home, path on internal pages -->
    <header class="gui-shell-header sticky top-0 z-30 border-b px-4 sm:px-6 lg:px-8"
      style="background: color-mix(in srgb, var(--paper) 92%, transparent); border-color: var(--line); backdrop-filter: blur(12px)">
      <div class="flex h-14 items-center gap-2 sm:gap-3">
        <button v-if="showSidebar" ref="menuButton" type="button" class="gui-icon-btn flex-none lg:hidden"
          :aria-label="tr('Open menu', 'افتح القائمة')"
          :aria-expanded="drawerOpen" @click="openDrawer">
          <Menu :size="19" aria-hidden="true" />
        </button>

        <!-- home: brand + main links (no sidebar here) -->
        <template v-if="!showSidebar">
          <a :href="href.home" class="flex min-w-0 items-center gap-2.5">
            <span class="grid size-9 flex-none place-items-center text-white"
              style="background: var(--primary); border-radius: var(--radius-md)">
              <LayoutGrid :size="18" aria-hidden="true" />
            </span>
            <span class="truncate text-[17px] font-extrabold">
              GridUI <span style="color: var(--primary)">Vue</span>
            </span>
          </a>
          <nav class="ms-2 hidden items-center gap-1 lg:flex"
            :aria-label="tr('Main navigation', 'التنقل الرئيسي')">
            <a v-for="entry in NAV" :key="entry.key" :href="entry.to"
              class="gui-top-link" :data-active="entry.key === 'home'"
              :aria-current="entry.key === 'home' ? 'page' : undefined">
              {{ entry.label }}
            </a>
          </nav>
        </template>

        <!-- internal: breadcrumb path -->
        <nav v-else class="flex min-w-0 flex-1 items-center gap-1 text-[13.5px] gui-muted"
          :aria-label="tr('Breadcrumb', 'مسار التنقل')">
          <template v-for="(crumb, i) in crumbs" :key="i">
            <component :is="lang === 'ar' ? ChevronLeft : ChevronRight" v-if="i > 0"
              :size="14" aria-hidden="true" class="flex-none max-sm:hidden" />
            <a v-if="crumb.to" :href="crumb.to"
              class="flex-none font-semibold hover:underline max-sm:hidden">{{ crumb.label }}</a>
            <span v-else aria-current="page"
              class="min-w-0 truncate font-extrabold" style="color: var(--ink)">{{ crumb.label }}</span>
          </template>
        </nav>

        <div class="ms-auto flex flex-none items-center gap-2">
          <!-- topbar search -->
          <div class="relative hidden md:block md:w-52 xl:w-72">
            <label class="flex h-10 items-center gap-2 border px-3"
              style="border-color: var(--line); border-radius: var(--radius-md); background: var(--surface)">
              <Search :size="15" aria-hidden="true" style="color: var(--muted); flex: none" />
              <input ref="searchInput" v-model="searchQuery" type="search"
                class="w-full min-w-0 bg-transparent text-[14px] outline-none"
                :placeholder="tr('Search components or variants… (Ctrl+K)', 'ابحث في المكوّنات أو النسخ… (Ctrl+K)')"
                :aria-label="tr('Search components or variants', 'ابحث في المكوّنات أو النسخ')"
                role="combobox" :aria-expanded="searchOpen && searchResults.length > 0"
                aria-controls="global-search-results"
                @focus="searchOpen = true" @input="searchOpen = true; searchIndex = 0"
                @keydown="onSearchKey" @blur="onSearchBlur" />
            </label>
            <ul v-if="searchOpen && searchQuery.trim()" id="global-search-results" role="listbox"
              class="absolute inset-x-0 top-full z-50 mt-1.5 grid max-h-80 overflow-y-auto border p-1.5 shadow-lg"
              style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
              <li v-if="searchResults.length === 0" class="px-3 py-2.5 text-sm gui-muted">
                {{ tr("No component matches.", "لا مكوّن مطابق.") }}
              </li>
              <li v-for="(entry, i) in searchResults" :key="entry.key" role="option"
                :aria-selected="i === searchIndex">
                <button type="button" class="grid w-full gap-0.5 px-3 py-2 text-start"
                  :style="i === searchIndex ? { background: 'var(--surface-2)', borderRadius: 'var(--radius-md)' } : {}"
                  @mousedown.prevent="openResult(entry)" @mouseenter="searchIndex = i">
                  <span class="text-sm font-bold">
                    {{ tr(entry.item.en, entry.item.ar) }}<template v-if="entry.variant"> — {{ tr(entry.variant.en, entry.variant.ar) }}</template>
                    <code dir="ltr" class="ms-1.5 text-[11.5px] font-normal gui-muted">{{ entry.variant ? entry.variant.id : entry.item.name }}</code>
                  </span>
                  <span class="line-clamp-1 text-[12.5px] gui-muted">{{ tr(entry.item.descEn, entry.item.descAr) }}</span>
                </button>
              </li>
            </ul>
          </div>
          <button type="button" class="gui-icon-btn flex-none md:hidden"
            :aria-label="tr('Search components or variants', 'ابحث في المكوّنات أو النسخ')"
            :aria-expanded="mobileSearchOpen" @click="toggleMobileSearch">
            <X v-if="mobileSearchOpen" :size="18" aria-hidden="true" />
            <Search v-else :size="18" aria-hidden="true" />
          </button>

          <!-- language -->
          <div class="hidden overflow-hidden border sm:flex" role="group"
            :aria-label="tr('Language', 'اللغة')"
            style="border-color: var(--line); border-radius: var(--radius-md)">
            <button type="button" class="min-h-10 px-3 text-[13.5px] font-bold" :aria-pressed="lang === 'ar'"
              :style="lang === 'ar' ? { background: 'var(--primary)', color: 'var(--primary-ink)' } : { color: 'var(--muted)' }"
              @click="lang = 'ar'">العربي</button>
            <button type="button" class="min-h-10 px-3 text-[13.5px] font-bold" :aria-pressed="lang === 'en'"
              :style="lang === 'en' ? { background: 'var(--primary)', color: 'var(--primary-ink)' } : { color: 'var(--muted)' }"
              @click="lang = 'en'">English</button>
          </div>
          <button type="button" class="min-h-10 flex-none px-2 text-[13.5px] font-bold sm:hidden"
            style="color: var(--primary)"
            :aria-label="tr('Switch to Arabic', 'بدّل للإنجليزي')"
            @click="lang = lang === 'ar' ? 'en' : 'ar'">
            {{ lang === "ar" ? "English" : "العربي" }}
          </button>

          <!-- theme -->
          <select v-model="theme" class="gui-input hidden h-10 w-36 min-w-0 py-0 text-sm md:block xl:w-48"
            :aria-label="tr('Theme', 'الثيم')">
            <option v-for="entry in THEMES" :key="entry.id" :value="entry.id">{{ tr(entry.en, entry.ar) }}</option>
          </select>
        </div>
      </div>

      <!-- home mobile: main links row (still no side navigation) -->
      <nav v-if="!showSidebar" class="gui-nav-scroll -mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-2.5 lg:hidden"
        :aria-label="tr('Main navigation', 'التنقل الرئيسي')">
        <a v-for="entry in NAV" :key="entry.key" :href="entry.to"
          class="gui-top-link flex-none" :data-active="entry.key === 'home'"
          :aria-current="entry.key === 'home' ? 'page' : undefined">
          {{ entry.label }}
        </a>
      </nav>

      <!-- mobile search row -->
      <div v-if="mobileSearchOpen" class="grid gap-2 pb-3 md:hidden">
        <label class="flex h-11 items-center gap-2 border px-3"
          style="border-color: var(--line); border-radius: var(--radius-md); background: var(--surface)">
          <Search :size="16" aria-hidden="true" style="color: var(--muted); flex: none" />
          <input ref="mobileSearchInput" v-model="searchQuery" type="search"
            class="w-full min-w-0 bg-transparent text-[15px] outline-none"
            :placeholder="tr('Search components or variants…', 'ابحث في المكوّنات أو النسخ…')"
            :aria-label="tr('Search components or variants', 'ابحث في المكوّنات أو النسخ')"
            @input="searchOpen = true; searchIndex = 0"
            @keydown="onSearchKey" />
        </label>
        <ul v-if="searchQuery.trim()" class="grid gap-1" role="listbox"
          :aria-label="tr('Search results', 'نتائج البحث')">
          <li v-if="searchResults.length === 0" class="px-2 py-2 text-sm gui-muted">
            {{ tr("No component matches.", "لا مكوّن مطابق.") }}
          </li>
          <li v-for="entry in searchResults" :key="entry.key" role="option" aria-selected="false">
            <button type="button" class="grid w-full gap-0.5 border px-3 py-2.5 text-start"
              style="border-color: var(--line); border-radius: var(--radius-md); background: var(--surface)"
              @click="openResult(entry)">
              <span class="text-sm font-bold">
                {{ tr(entry.item.en, entry.item.ar) }}<template v-if="entry.variant"> — {{ tr(entry.variant.en, entry.variant.ar) }}</template>
                <code dir="ltr" class="ms-1.5 text-[11.5px] font-normal gui-muted">{{ entry.variant ? entry.variant.id : entry.item.name }}</code>
              </span>
            </button>
          </li>
        </ul>
      </div>
    </header>

    <main id="main" class="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:px-10">
      <HomePage v-if="route.name === 'home'" :lang="lang" />
      <CatalogPage v-else-if="route.name === 'catalog'" :lang="lang" :cat="route.cat" :q="route.q" />
      <ComponentPage v-else-if="route.name === 'component'"
        :key="`${route.id}/${route.variant ?? ''}`"
        :lang="lang" :id="route.id" :variant="route.variant" @notify="notify" />
      <ThemesPage v-else-if="route.name === 'themes'" :lang="lang" :theme="theme"
        :kit-brand="kitBrand" :kit-shape="kitShape"
        @update:theme="theme = $event" @update:kit-brand="kitBrand = $event"
        @update:kit-shape="kitShape = $event" />
      <DocsPage v-else-if="route.name === 'docs'" :lang="lang" />
      <LicensePage v-else-if="route.name === 'license'" :lang="lang" />
      <div v-else class="grid justify-items-start gap-3 py-10">
        <p class="gui-eyebrow">404</p>
        <h2 class="text-[28px] font-extrabold">{{ tr("Page not found", "الصفحة مش موجودة") }}</h2>
        <p class="text-[15px] gui-muted">
          <code dir="ltr">{{ route.path }}</code> —
          {{ tr("check the link, or start from home.", "راجع الرابط، أو ابدأ من الرئيسية.") }}
        </p>
        <div class="flex flex-wrap gap-2">
          <a :href="href.home" class="gui-btn gui-btn-primary">{{ tr("Home", "الرئيسية") }}</a>
          <a :href="href.catalog()" class="gui-btn gui-btn-ghost">{{ tr("Catalog", "الكتالوج") }}</a>
        </div>
      </div>
    </main>

    <footer class="mx-auto w-full max-w-[1440px] px-4 pb-8 sm:px-6 lg:px-8 xl:px-10">
      <div class="grid gap-3 border-t pt-6" style="border-color: var(--line)">
        <nav class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px] font-semibold"
          :aria-label="tr('Footer navigation', 'تنقل أسفل الصفحة')">
          <a v-for="entry in NAV" :key="entry.key" :href="entry.to" class="hover:underline">{{ entry.label }}</a>
          <span class="ms-auto text-[12.5px] font-normal gui-muted">
            {{ tr("Advanced + pages: MIT in React", "المتقدم والصفحات: MIT في React") }}
          </span>
        </nav>
        <p class="max-w-4xl text-[13px] leading-relaxed gui-muted">
          GridUI Vue — {{ tr("MIT licensed; advanced blocks/pages are published in React, Vue port pending.", "مرخّصة MIT؛ البلوكات المتقدمة والصفحات منشورة في React، ونسخة Vue لسه.") }}
          {{ tr("Design discipline adapted from the Figma kits by Husnul Fajri Suhadi (Design System), interfacelogic Studio (Karoon RTL) and DjectStudio (Counter), CC BY 4.0 — reconstructed values, no assets copied.",
                "انضباط التصميم مقتبس من كيتات Figma: Husnul Fajri Suhadi (Design System) وinterfacelogic Studio (Karoon RTL) وDjectStudio (Counter)، برخصة CC BY 4.0 — قيم مُعاد بناؤها، من غير نسخ أصول.") }}
        </p>
      </div>
    </footer>
    <ToastViewport :lang="lang" :toasts="toasts" @dismiss="dismiss" />
  </div>
</template>

<style scoped>
/* styles.css gives .gui-demo width:100%; with the sidebar margin that
   overflows by exactly the sidebar width — the column must size itself. */
.gui-demo {
  width: auto;
}
/* Fixed 288px sidebar at inline-start on desktop; off-canvas drawer below lg. */
.gui-sidebar {
  position: fixed;
  inset-block: 0;
  inset-inline-start: 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  width: 288px;
  max-width: 86vw;
  border-inline-end: 1px solid var(--line);
  background: var(--surface);
  transform: translateX(-105%);
  visibility: hidden;
  transition: transform 0.24s ease, visibility 0s linear 0.24s;
}
[dir="rtl"] .gui-sidebar {
  transform: translateX(105%);
}
.gui-sidebar[data-open="true"] {
  transform: none;
  visibility: visible;
  transition: transform 0.24s ease;
  box-shadow: 0 24px 48px -16px rgb(0 0 0 / 0.35);
}
@media (min-width: 1024px) {
  .gui-sidebar,
  [dir="rtl"] .gui-sidebar {
    transform: none;
    visibility: visible;
    transition: none;
    box-shadow: none;
  }
}
.gui-top-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 700;
  color: var(--muted);
  text-decoration: none;
  white-space: nowrap;
}
.gui-top-link:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.gui-top-link[data-active="true"] {
  background: var(--primary-soft);
  color: var(--primary);
}
@media (max-width: 640px) {
  .gui-top-link {
    padding: 0.4rem 0.55rem;
    font-size: 13.5px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gui-sidebar {
    transition: none;
  }
}
</style>
