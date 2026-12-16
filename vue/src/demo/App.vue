<script setup lang="ts">
/**
 * GridUI Vue demo site shell — hash-routed pages:
 * #/ home · #/catalog · #/components/<id> · #/themes · #/docs · #/license
 * Arabic RTL default, English LTR, theme + language persist.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { LayoutGrid, Menu, Search, X } from "lucide-vue-next";
import { ToastViewport, useToast, type Lang } from "../index";
import { KIT_BRANDS, KIT_SHAPES, THEMES, byId, searchComponents } from "./catalog";
import { href, navigate, parseRoute, type Route } from "./router";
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
const menuOpen = ref(false);
const { toasts, push, dismiss } = useToast();
const notify = (title: string) => push({ kind: "success", title });

const pageTitle = computed(() => {
  const base = "GridUI Vue";
  switch (route.value.name) {
    case "home": return `${base} — ${tr("Arabic RTL blocks for Vue 3", "بلوكات Vue بالعربي وRTL")}`;
    case "catalog": return `${tr("Catalog", "الكتالوج")} · ${base}`;
    case "component": {
      const item = byId(route.value.id);
      return item ? `${tr(item.en, item.ar)} · ${base}` : `${tr("Not found", "مش موجود")} · ${base}`;
    }
    case "themes": return `${tr("Themes", "الثيمات")} · ${base}`;
    case "docs": return `${tr("Documentation", "التوثيق")} · ${base}`;
    case "license": return `${tr("License", "الترخيص")} · ${base}`;
    default: return `${tr("Not found", "مش موجود")} · ${base}`;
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
  menuOpen.value = false;
  closeSearch();
  if (!samePage) {
    nextTick(() => window.scrollTo({ top: 0 }));
  }
}

/* ---------- global search ---------- */
const searchQuery = ref("");
const searchOpen = ref(false);
const searchIndex = ref(0);
const searchInput = ref<HTMLInputElement | null>(null);
const searchResults = computed(() =>
  searchQuery.value.trim() ? searchComponents(searchQuery.value).slice(0, 8) : []);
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
function openResult(id: string) {
  searchQuery.value = "";
  closeSearch();
  navigate(href.component(id));
}
function submitSearch() {
  const picked = searchResults.value[searchIndex.value];
  if (searchOpen.value && picked) {
    openResult(picked.id);
  } else if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim();
    searchQuery.value = "";
    closeSearch();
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
  }
}
function onGlobalKey(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    menuOpen.value = true;
    nextTick(() => searchInput.value?.focus());
  }
}
onMounted(() => {
  window.addEventListener("hashchange", onHashChange);
  window.addEventListener("keydown", onGlobalKey);
});
onBeforeUnmount(() => {
  window.removeEventListener("hashchange", onHashChange);
  window.removeEventListener("keydown", onGlobalKey);
});

const NAV = computed(() => [
  { key: "home", to: href.home, label: tr("Home", "الرئيسية") },
  { key: "catalog", to: href.catalog(), label: tr("Catalog", "الكتالوج") },
  { key: "themes", to: href.themes, label: tr("Themes", "الثيمات") },
  { key: "docs", to: href.docs, label: tr("Docs", "التوثيق") },
  { key: "license", to: href.license, label: tr("License", "الترخيص") },
]);
const navActive = (key: string) =>
  route.value.name === key || (key === "catalog" && route.value.name === "component");
</script>

<template>
  <button type="button" class="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[130] gui-btn gui-btn-primary"
    @click="skipToContent">
    {{ tr("Skip to content", "تخطَّ للمحتوى") }}
  </button>
  <div class="gui-demo w-full px-4 pb-12 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
    <header class="gui-shell-header sticky top-0 z-40 -mx-4 border-b px-4 pb-3 pt-3.5 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 xl:-mx-10 xl:px-10 2xl:-mx-12 2xl:px-12"
      style="background: color-mix(in srgb, var(--paper) 92%, transparent); border-color: var(--line); backdrop-filter: blur(12px)">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2.5">
        <a :href="href.home" class="flex min-w-0 items-center gap-2.5">
          <span class="grid size-10 flex-none place-items-center text-white xl:size-11"
            style="background: var(--primary); border-radius: var(--radius-md)">
            <LayoutGrid :size="20" aria-hidden="true" />
          </span>
          <span class="min-w-0">
            <span class="block text-lg font-bold leading-tight xl:text-xl">GridUI <span style="color: var(--primary)">Vue</span></span>
          </span>
        </a>

        <nav class="ms-3 hidden items-center gap-1.5 lg:flex" :aria-label="tr('Main navigation', 'التنقل الرئيسي')">
          <a v-for="entry in NAV" :key="entry.key" :href="entry.to" class="gui-chip xl:min-h-11 xl:px-4 xl:text-sm"
            :data-active="navActive(entry.key)"
            :aria-current="navActive(entry.key) ? 'page' : undefined">
            {{ entry.label }}
          </a>
        </nav>

        <div class="ms-auto flex min-w-0 flex-wrap items-center gap-2 max-sm:w-full max-sm:justify-between">
          <div class="relative hidden min-w-0 md:block md:w-52 xl:w-72 2xl:w-80">
            <label class="flex h-10 items-center gap-2 border px-3.5"
              style="border-color: var(--line); border-radius: var(--radius-md); background: var(--surface)">
              <Search :size="15" aria-hidden="true" style="color: var(--muted); flex: none" />
              <input ref="searchInput" v-model="searchQuery" type="search"
                class="w-full min-w-0 bg-transparent text-[15px] outline-none"
                :placeholder="tr('Search… (Ctrl+K)', 'ابحث… (Ctrl+K)')"
                :aria-label="tr('Search components', 'ابحث في المكوّنات')"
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
              <li v-for="(item, i) in searchResults" :key="item.id" role="option"
                :aria-selected="i === searchIndex">
                <button type="button" class="grid w-full gap-0.5 px-3 py-2 text-start"
                  :style="i === searchIndex ? { background: 'var(--surface-2, var(--paper))', borderRadius: 'var(--radius-md)' } : {}"
                  @mousedown.prevent="openResult(item.id)" @mouseenter="searchIndex = i">
                  <span class="text-sm font-bold">{{ tr(item.en, item.ar) }}
                    <code dir="ltr" class="ms-1.5 text-[11.5px] font-normal gui-muted">{{ item.name }}</code>
                  </span>
                  <span class="line-clamp-1 text-[12.5px] gui-muted">{{ tr(item.descEn, item.descAr) }}</span>
                </button>
              </li>
            </ul>
          </div>

          <div class="flex overflow-hidden border" role="group" :aria-label="tr('Language', 'اللغة')"
            style="border-color: var(--line); border-radius: var(--radius-md)">
            <button type="button" class="min-h-10 px-3.5 text-sm font-semibold" :aria-pressed="lang === 'ar'"
              :style="lang === 'ar' ? { background: 'var(--primary)', color: 'var(--primary-ink)' } : { color: 'var(--muted)' }"
              @click="lang = 'ar'">العربي</button>
            <button type="button" class="min-h-10 px-3.5 text-sm font-semibold" :aria-pressed="lang === 'en'"
              :style="lang === 'en' ? { background: 'var(--primary)', color: 'var(--primary-ink)' } : { color: 'var(--muted)' }"
              @click="lang = 'en'">English</button>
          </div>
          <select v-model="theme" class="gui-input hidden h-10 w-40 min-w-0 py-0 text-sm sm:block xl:w-56"
            :aria-label="tr('Theme', 'الثيم')">
            <option v-for="entry in THEMES" :key="entry.id" :value="entry.id">{{ tr(entry.en, entry.ar) }}</option>
          </select>
          <button type="button" class="gui-icon-btn lg:hidden"
            :aria-label="menuOpen ? tr('Close menu', 'اقفل القائمة') : tr('Open menu', 'افتح القائمة')"
            :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
            <X v-if="menuOpen" :size="19" aria-hidden="true" />
            <Menu v-else :size="19" aria-hidden="true" />
          </button>
        </div>
      </div>

      <!-- mobile / tablet menu -->
      <div v-if="menuOpen" class="mt-3 grid gap-3 lg:hidden">
        <nav class="flex flex-wrap items-center gap-1.5" :aria-label="tr('Main navigation', 'التنقل الرئيسي')">
          <a v-for="entry in NAV" :key="entry.key" :href="entry.to" class="gui-chip min-h-10"
            :data-active="navActive(entry.key)"
            :aria-current="navActive(entry.key) ? 'page' : undefined">
            {{ entry.label }}
          </a>
        </nav>
        <label class="flex h-11 items-center gap-2 border px-3 md:hidden"
          style="border-color: var(--line); border-radius: var(--radius-md); background: var(--surface)">
          <Search :size="16" aria-hidden="true" style="color: var(--muted); flex: none" />
          <input v-model="searchQuery" type="search" class="w-full min-w-0 bg-transparent text-[15px] outline-none"
            :placeholder="tr('Search components…', 'ابحث في المكوّنات…')"
            :aria-label="tr('Search components', 'ابحث في المكوّنات')"
            @keydown.enter.prevent="submitSearch" />
          <button v-if="searchQuery" type="button" class="flex-none text-sm font-semibold"
            style="color: var(--primary)" @click="submitSearch">
            {{ tr("Search", "ابحث") }}
          </button>
        </label>
        <ul v-if="searchQuery.trim() && searchResults.length" class="grid gap-1 md:hidden">
          <li v-for="item in searchResults" :key="item.id">
            <button type="button" class="grid w-full gap-0.5 border px-3 py-2.5 text-start"
              style="border-color: var(--line); border-radius: var(--radius-md); background: var(--surface)"
              @click="openResult(item.id)">
              <span class="text-sm font-bold">{{ tr(item.en, item.ar) }}
                <code dir="ltr" class="ms-1.5 text-[11.5px] font-normal gui-muted">{{ item.name }}</code>
              </span>
            </button>
          </li>
        </ul>
        <label class="grid gap-1.5 text-sm font-semibold sm:hidden">
          {{ tr("Theme", "الثيم") }}
          <select v-model="theme" class="gui-input h-11 w-full text-sm" :aria-label="tr('Theme', 'الثيم')">
            <option v-for="entry in THEMES" :key="entry.id" :value="entry.id">{{ tr(entry.en, entry.ar) }}</option>
          </select>
        </label>
      </div>
    </header>

    <main id="main" class="pt-6 xl:pt-8">
      <HomePage v-if="route.name === 'home'" :lang="lang" />
      <CatalogPage v-else-if="route.name === 'catalog'" :lang="lang" :cat="route.cat" :q="route.q" />
      <ComponentPage v-else-if="route.name === 'component'" :key="route.id"
        :lang="lang" :id="route.id" @notify="notify" />
      <ThemesPage v-else-if="route.name === 'themes'" :lang="lang" :theme="theme"
        :kit-brand="kitBrand" :kit-shape="kitShape"
        @update:theme="theme = $event" @update:kit-brand="kitBrand = $event"
        @update:kit-shape="kitShape = $event" />
      <DocsPage v-else-if="route.name === 'docs'" :lang="lang" />
      <LicensePage v-else-if="route.name === 'license'" :lang="lang" />
      <div v-else class="grid justify-items-start gap-3 py-10">
        <p class="gui-eyebrow">404</p>
        <h2 class="text-[30px] font-extrabold xl:text-4xl">{{ tr("Page not found", "الصفحة مش موجودة") }}</h2>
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

    <footer class="mt-14 grid gap-4 border-t pb-6 pt-7 xl:grid-cols-2 xl:gap-x-12" style="border-color: var(--line)">
      <nav class="flex flex-wrap items-center gap-1.5 xl:col-span-2" :aria-label="tr('Footer navigation', 'تنقل أسفل الصفحة')">
        <a v-for="entry in NAV" :key="entry.key" :href="entry.to" class="gui-chip">{{ entry.label }}</a>
        <span class="gui-tag ms-auto">{{ tr("Advanced + pages: MIT in React", "المتقدم والصفحات: MIT في React") }}</span>
      </nav>
      <p class="text-[15px] leading-relaxed gui-muted">
        GridUI Vue — {{ tr("MIT licensed; advanced blocks/pages are published in React, Vue port pending.", "مرخّصة MIT؛ البلوكات المتقدمة والصفحات منشورة في React، ونسخة Vue لسه.") }}
      </p>
      <p class="text-[13px] leading-relaxed gui-muted">
        {{ tr("Design discipline adapted from the Figma kits by Husnul Fajri Suhadi (Design System), interfacelogic Studio (Karoon RTL) and DjectStudio (Counter), CC BY 4.0 — reconstructed values, no assets copied.",
              "انضباط التصميم مقتبس من كيتات Figma: Husnul Fajri Suhadi (Design System) وinterfacelogic Studio (Karoon RTL) وDjectStudio (Counter)، برخصة CC BY 4.0 — قيم مُعاد بناؤها، من غير نسخ أصول.") }}
      </p>
    </footer>
    <ToastViewport :lang="lang" :toasts="toasts" @dismiss="dismiss" />
  </div>
</template>
