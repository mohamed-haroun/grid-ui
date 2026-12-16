<script setup lang="ts">
/**
 * GridUI Vue demo site shell — hash-routed pages:
 * #/ home · #/catalog · #/components/<id> · #/themes · #/docs · #/license
 * One identity everywhere: pure white, ink, violet, one gradient touch.
 * The home page has NO side navigation — the top bar only (brand,
 * main links inside a soft capsule, language, start button). Internal
 * pages keep that same top bar and add the 300px catalog sidebar below
 * it (drawer on mobile) plus a breadcrumb. Search lives in exactly
 * one place per scope: the sidebar filter on internal pages, the
 * catalog field on the catalog page — never duplicated in the header.
 * Theme switching lives on the themes page (and the mobile drawer).
 * Arabic RTL default, English LTR, theme + language persist.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ChevronLeft, ChevronRight, LayoutGrid, Menu } from "lucide-vue-next";
import { ToastViewport, useToast, type Lang, type ToastKind } from "../index";
import { CATEGORIES, KIT_BRANDS, KIT_SHAPES, THEMES, byId, variantOf } from "./catalog";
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
  const param = key.includes("theme") ? "theme"
    : key.replace("gridui-", "").replace("kit-", "").replace(/-v\d+$/, "");
  const fromUrl = params.get(param);
  if (fromUrl && allowed.includes(fromUrl)) return fromUrl;
  try {
    const v = window.localStorage.getItem(key);
    return v && allowed.includes(v) ? v : fallback;
  } catch { return fallback; }
};
const lang = ref<Lang>(stored("gridui-locale", ["ar", "en"], "ar") as Lang);
/* v3 key: the pure-white identity becomes the default for everyone,
   instead of a stale stored theme from before this direction. */
const theme = ref(stored("gridui-theme-v3", THEMES.map((t) => t.id), "pure"));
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

/** Quiet topbar path on internal pages: Home / shelf / current page. */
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
    window.localStorage.setItem("gridui-theme-v3", theme.value);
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

function skipToContent() {
  document.getElementById("main")?.scrollIntoView();
}
/** Ctrl/⌘+K goes to the one search of the current scope. */
function onGlobalKey(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (route.value.name === "catalog") {
      document.getElementById("catalog-search")?.focus();
    } else if (showSidebar.value) {
      if (!isDesktop.value) drawerOpen.value = true;
      nextTick(() => document.getElementById("sidebar-search")?.focus());
    } else {
      navigate(href.catalog());
      nextTick(() => setTimeout(
        () => document.getElementById("catalog-search")?.focus(), 60));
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

/** Top-bar navigation; the catalog entry also covers component pages. */
const activeNav = computed(() =>
  route.value.name === "component" || route.value.name === "catalog"
    ? "catalog" : route.value.name);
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

  <!-- top bar on every page: brand, navigation inside a soft capsule,
       language and the start button. No search or theme picker here. -->
  <header class="gui-shell-header px-4 sm:px-6 lg:px-14">
    <div class="flex h-16 items-center gap-3 lg:h-[76px] lg:gap-8">
      <button v-if="showSidebar" ref="menuButton" type="button" class="gui-icon-btn flex-none lg:hidden"
        :aria-label="tr('Open menu', 'افتح القائمة')"
        :aria-expanded="drawerOpen" @click="openDrawer">
        <Menu :size="20" aria-hidden="true" />
      </button>
      <a :href="href.home" dir="ltr" class="gui-logo flex min-w-0 flex-none items-center gap-2.5">
        <span class="gui-brand-mark"><LayoutGrid :size="19" aria-hidden="true" /></span>
        <span class="truncate text-[21px] font-extrabold leading-none sm:text-[26px]">
          GridUI <span class="max-[420px]:hidden" style="color: var(--primary)">Vue</span>
        </span>
      </a>
      <nav class="gui-nav-capsule hidden lg:inline-flex"
        :aria-label="tr('Main navigation', 'التنقل الرئيسي')">
        <a v-for="entry in NAV" :key="entry.key" :href="entry.to"
          class="gui-top-link" :data-active="entry.key === activeNav"
          :aria-current="entry.key === activeNav ? 'page' : undefined">
          {{ entry.label }}
        </a>
      </nav>
      <div class="ms-auto flex flex-none items-center gap-3">
        <div class="gui-lang-switch" role="group" :aria-label="tr('Language', 'اللغة')">
          <button type="button" :aria-pressed="lang === 'ar'" @click="lang = 'ar'">العربي</button>
          <button type="button" :aria-pressed="lang === 'en'" @click="lang = 'en'">English</button>
        </div>
        <a :href="href.catalog()" class="gui-btn gui-btn-primary gui-header-cta hidden md:inline-flex">
          {{ tr("Start now", "ابدأ الآن") }}
        </a>
      </div>
    </div>
    <!-- mobile: the same links in a soft capsule row (still no sidenav on home) -->
    <nav class="gui-nav-scroll -mx-1 overflow-x-auto px-1 pb-3 lg:hidden"
      :aria-label="tr('Main navigation', 'التنقل الرئيسي')">
      <span class="gui-nav-capsule inline-flex">
        <a v-for="entry in NAV" :key="entry.key" :href="entry.to"
          class="gui-top-link flex-none" :data-active="entry.key === activeNav"
          :aria-current="entry.key === activeNav ? 'page' : undefined">
          {{ entry.label }}
        </a>
      </span>
    </nav>
  </header>

  <!-- mobile drawer backdrop (internal pages only, below the top bar) -->
  <div v-if="showSidebar && drawerOpen"
    class="fixed inset-x-0 bottom-0 top-[7.25rem] z-40 bg-black/45 lg:hidden"
    aria-hidden="true" @click="closeDrawer()" />

  <!-- catalog side navigation below the top bar: internal pages only -->
  <aside v-if="showSidebar" class="gui-sidebar" :data-open="drawerOpen"
    :aria-hidden="!isDesktop && !drawerOpen ? 'true' : undefined">
    <SidebarNav :lang="lang" :route="route"
      @close="closeDrawer()" @navigate="closeDrawer(false)">
      <template #footer>
        <label class="grid gap-1.5 text-[13px] font-bold gui-muted lg:hidden">
          {{ tr("Theme", "الثيم") }}
          <select v-model="theme" class="gui-input h-11 w-full text-[15px]"
            :aria-label="tr('Theme', 'الثيم')">
            <option v-for="entry in THEMES" :key="entry.id" :value="entry.id">{{ tr(entry.en, entry.ar) }}</option>
          </select>
        </label>
        <p class="hidden text-[13px] leading-relaxed gui-muted lg:block">
          {{ tr("Arabic RTL + English · MIT licensed", "عربي RTL + إنجليزي · مرخّصة MIT") }}
        </p>
      </template>
    </SidebarNav>
  </aside>

  <div class="gui-demo min-h-dvh" :class="showSidebar ? 'lg:ms-[300px]' : ''">
    <main id="main" class="w-full px-4 py-8 sm:px-6 lg:px-14 lg:py-12">
      <nav v-if="showSidebar" class="gui-crumb mb-6 flex min-w-0 flex-wrap items-center gap-1.5"
        :aria-label="tr('Breadcrumb', 'مسار التنقل')">
        <template v-for="(crumb, i) in crumbs" :key="i">
          <component :is="lang === 'ar' ? ChevronLeft : ChevronRight" v-if="i > 0"
            :size="15" aria-hidden="true" class="flex-none opacity-60" />
          <a v-if="crumb.to" :href="crumb.to" class="flex-none">{{ crumb.label }}</a>
          <span v-else aria-current="page" class="min-w-0 truncate">{{ crumb.label }}</span>
        </template>
      </nav>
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
      <div v-else class="grid justify-items-start gap-3 py-12">
        <p class="gui-eyebrow">404</p>
        <h2 class="text-[28px] font-extrabold">{{ tr("Page not found", "الصفحة مش موجودة") }}</h2>
        <p class="gui-muted">
          <code dir="ltr">{{ route.path }}</code> —
          {{ tr("check the link, or start from home.", "راجع الرابط، أو ابدأ من الرئيسية.") }}
        </p>
        <div class="flex flex-wrap gap-2.5 pt-2">
          <a :href="href.home" class="gui-btn gui-btn-primary">{{ tr("Home", "الرئيسية") }}</a>
          <a :href="href.catalog()" class="gui-btn gui-btn-ghost">{{ tr("Catalog", "الكتالوج") }}</a>
        </div>
      </div>
    </main>

    <footer class="w-full px-4 pb-10 sm:px-6 lg:px-14">
      <div class="grid gap-4 border-t pt-8" style="border-color: var(--line)">
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
          <a :href="href.home" class="flex items-center gap-2.5">
            <span class="gui-brand-mark" style="width:2rem;height:2rem;border-radius:.6rem">
              <LayoutGrid :size="16" aria-hidden="true" />
            </span>
            <span dir="ltr" class="gui-logo font-extrabold">GridUI <span style="color: var(--primary)">Vue</span></span>
          </a>
          <nav class="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[15px] font-semibold"
            :aria-label="tr('Footer navigation', 'تنقل أسفل الصفحة')">
            <a v-for="entry in NAV" :key="entry.key" :href="entry.to" class="hover:underline">{{ entry.label }}</a>
          </nav>
          <span class="ms-auto text-[13.5px] gui-muted">
            {{ tr("Advanced + pages: MIT in React", "المتقدم والصفحات: MIT في React") }}
          </span>
        </div>
        <p class="max-w-4xl text-[13.5px] leading-relaxed gui-muted">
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
/* Fixed 300px catalog sidebar below the top bar at inline-start on
   desktop; off-canvas drawer below lg. */
.gui-sidebar {
  position: fixed;
  top: 7.25rem;
  bottom: 0;
  inset-inline-start: 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  width: 300px;
  max-width: 88vw;
  border-inline-end: 1px solid var(--line);
  background: var(--side, var(--surface));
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
  box-shadow: 0 24px 56px -20px rgb(22 22 29 / 0.4);
}
@media (min-width: 1024px) {
  .gui-sidebar { top: 76px; }
  .gui-sidebar,
  [dir="rtl"] .gui-sidebar {
    transform: none;
    visibility: visible;
    transition: none;
    box-shadow: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gui-sidebar {
    transition: none;
  }
}
</style>
