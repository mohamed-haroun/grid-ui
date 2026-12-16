import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Boxes,
  ChevronDown,
  FileStack,
  Home,
  LayoutGrid,
  Palette,
  ScrollText,
  Search,
  Shapes,
  Sparkles,
  Table2,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  itemVariants,
  variantLabel,
  variantSearchText,
  type CatalogCategory,
  type CatalogItem,
  type Locale,
} from "./types";
import { ROUTES, routeKey, type Route } from "./router";
import { cn, formatNumber } from "../lib/utils";

/**
 * GridUI demo side navigation — one component, two homes:
 * a fixed 300px rail at inline-start on desktop and the same nav
 * inside a mobile drawer. Detailed three levels: category groups >
 * one link per element > its variants as sub-links that open the
 * element page on that variant (#/components/<id>?variant=<name>).
 * The current element's variants open by themselves, groups collapse,
 * and the in-sidebar search filters elements and variants alike.
 */

const copy = {
  ar: {
    nav: "التنقل الرئيسي",
    tagline: "مكوّنات React بالعربي",
    start: "البداية",
    home: "الرئيسية",
    docs: "التوثيق",
    themes: "الثيمات",
    license: "الترخيص",
    components: "المكوّنات",
    allComponents: "الكتالوج كله",
    pages: "الصفحات الكاملة",
    allPages: "كل الصفحات",
    search: "صفِّ العناصر والنسخ…",
    variantsOf: "نسخ",
    clearSearch: "امسح بحث التنقل",
    noResults: "لا عناصر مطابقة في التنقل.",
    loading: "جاري تحميل المكوّنات…",
    footer: "ترخيص MIT · React وVue",
  },
  en: {
    nav: "Main navigation",
    tagline: "Copy-in React components",
    start: "Getting started",
    home: "Home",
    docs: "Docs",
    themes: "Themes",
    license: "License",
    components: "Components",
    allComponents: "Full catalog",
    pages: "Full pages",
    allPages: "All pages",
    search: "Filter elements & variants…",
    variantsOf: "Variants of",
    clearSearch: "Clear navigation search",
    noResults: "No navigation items match.",
    loading: "Loading components…",
    footer: "MIT licensed · React & Vue",
  },
} as const;

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  primitives: Shapes,
  data: Table2,
  forms: BookOpen,
  workflow: Workflow,
  feedback: Sparkles,
  extras: Boxes,
  pages: FileStack,
};

export function Logo({ size = 30 }: { size?: number }) {
  const cell = size / 2 - 1.5;
  return (
    <span
      aria-hidden
      className="grid shrink-0 grid-cols-2 gap-[3px]"
      style={{ width: size, height: size }}
    >
      <span style={{ width: cell, height: cell, borderRadius: 4, background: "#0B6B4F" }} />
      <span style={{ width: cell, height: cell, borderRadius: 4, background: "#E86A17" }} />
      <span style={{ width: cell, height: cell, borderRadius: 4, background: "#D9C7A5" }} />
      <span style={{ width: cell, height: cell, borderRadius: 4, background: "#1C2A24" }} />
    </span>
  );
}

/** Group id that holds the current route, so it can auto-open. */
export function activeGroupId(route: Route, items: CatalogItem[]): string {
  switch (route.name) {
    case "component": {
      const item = items.find((i) => i.id === route.id);
      if (!item) return "start";
      return item.categoryId === "pages" ? "pages" : `cat:${item.categoryId}`;
    }
    case "catalog":
      return "components";
    case "pages":
      return "pages";
    default:
      return "start";
  }
}

interface SidebarNavProps {
  locale: Locale;
  route: Route;
  categories: CatalogCategory[];
  items: CatalogItem[];
  /** False while the lazy catalog chunk is still loading. */
  catalogLoaded: boolean;
  /** Keeps aria-controls ids unique between desktop rail and drawer. */
  idPrefix: string;
  /** Called after any link click (the drawer closes itself). */
  onNavigate?: () => void;
  /** Lifted search state: the one search on internal pages. It
   *  filters this nav and (on the catalog page) the cards too. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /** Mobile drawer only: renders the close button in the header. */
  onClose?: () => void;
  closeLabel?: string;
}

export function SidebarNav({
  locale,
  route,
  categories,
  items,
  catalogLoaded,
  idPrefix,
  onNavigate,
  query: liftedQuery,
  onQueryChange,
  onClose,
  closeLabel,
}: SidebarNavProps) {
  const t = copy[locale];
  const [localQuery, setLocalQuery] = useState("");
  const query = liftedQuery ?? localQuery;
  const setQuery = onQueryChange ?? setLocalQuery;
  const searching = query.trim() !== "";
  const currentGroup = activeGroupId(route, items);

  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(
    () => new Set(["start", "components", "cat:primitives", currentGroup]),
  );
  // Per-element variant-list overrides; by default the current
  // element (and every match while searching) shows its variants.
  const [itemOverrides, setItemOverrides] = useState<Record<string, boolean>>(
    {},
  );

  // Navigating opens the group that holds the new page; groups the
  // user opened or closed by hand are left alone otherwise.
  const key = routeKey(route);
  useEffect(() => {
    setOpenGroups((prev) =>
      prev.has(currentGroup) ? prev : new Set(prev).add(currentGroup),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const navRef = useRef<HTMLElement>(null);
  // Keep the active link visible inside the rail without scrolling
  // the page itself.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    const top = active.offsetTop - nav.clientHeight / 2;
    if (active.offsetTop < nav.scrollTop || active.offsetTop > nav.scrollTop + nav.clientHeight - 48) {
      nav.scrollTop = Math.max(0, top);
    }
  }, [key, catalogLoaded]);

  const needle = query.trim().toLowerCase();
  const matchesText = (...values: Array<string | undefined>) =>
    !needle || values.join(" ").toLowerCase().includes(needle);
  const matchesItemText = (item: CatalogItem) =>
    matchesText(item.id, item.title.ar, item.title.en, ...(item.tags ?? []));
  const matchesItem = (item: CatalogItem) =>
    matchesItemText(item) || matchesText(variantSearchText(item));
  const matchingVariants = (item: CatalogItem) =>
    itemVariants(item).filter((v) =>
      matchesText(
        v.name,
        v.label?.ar ?? variantLabel("ar", v.name),
        v.label?.en ?? variantLabel("en", v.name),
      ),
    );

  const startLinks = [
    { href: ROUTES.home, label: t.home, icon: Home, active: route.name === "home" },
    { href: ROUTES.docs, label: t.docs, icon: BookOpen, active: route.name === "docs" },
    { href: ROUTES.themes, label: t.themes, icon: Palette, active: route.name === "themes" },
    { href: ROUTES.license, label: t.license, icon: ScrollText, active: route.name === "license" },
  ].filter((link) => matchesText(link.label));

  const componentCategories = useMemo(
    () =>
      categories
        .filter((category) => category.id !== "pages")
        .map((category) => ({
          category,
          all: items.filter((item) => item.categoryId === category.id),
          visible: items.filter(
            (item) => item.categoryId === category.id && matchesItem(item),
          ),
        }))
        .filter((group) => !searching || group.visible.length > 0),
    // matchesItem closes over `needle`; recompute when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categories, items, needle],
  );

  const pageItems = items.filter((item) => item.categoryId === "pages");
  const visiblePages = pageItems.filter(matchesItem);
  const componentTotal = items.length - pageItems.length;
  const showCatalogLink = matchesText(t.allComponents, t.components);
  const showPagesLink = matchesText(t.allPages, t.pages);
  const showComponents = showCatalogLink || componentCategories.length > 0;
  const showPages = showPagesLink || visiblePages.length > 0;
  const nothingMatches =
    searching && startLinks.length === 0 && !showComponents && !showPages;

  const toggleGroup = (groupId: string) =>
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });

  const isOpen = (groupId: string) => searching || openGroups.has(groupId);

  const linkClass = (active: boolean, nested = false) =>
    cn(
      "relative flex min-h-10 items-center gap-2.5 rounded-[12px] px-3 py-2 text-[15px] leading-snug transition-colors",
      nested && "ms-2",
      active
        ? "bg-primary-soft font-bold text-primary"
        : "font-medium text-muted hover:bg-surface-2 hover:text-ink",
    );

  const groupHeader = (
    groupId: string,
    label: string,
    options: { icon?: LucideIcon; count?: number; containsActive?: boolean } = {},
  ) => {
    const Icon = options.icon;
    const open = isOpen(groupId);
    return (
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${idPrefix}-group-${groupId.replace(":", "-")}`}
        onClick={() => toggleGroup(groupId)}
        className={cn(
          "flex min-h-10 w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-start text-[15px] font-bold transition-colors hover:bg-surface-2",
          options.containsActive ? "text-primary" : "text-ink",
        )}
      >
        {Icon && <Icon size={17} className="shrink-0 text-primary" aria-hidden />}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {options.count !== undefined && (
          <span className="shrink-0 text-[13px] font-medium tabular-nums text-muted">
            {formatNumber(options.count)}
          </span>
        )}
        <ChevronDown
          size={15}
          aria-hidden
          className={cn(
            "shrink-0 text-muted transition-transform",
            !open && "-rotate-90 rtl:rotate-90",
          )}
        />
      </button>
    );
  };

  /**
   * One element row: the element link plus a toggle that expands its
   * variants as sub-links. Each variant link opens the element page
   * with that variant preselected (?variant=…). The current element
   * starts expanded; while searching, matching variants show.
   */
  const itemLink = (item: CatalogItem) => {
    const active = route.name === "component" && route.id === item.id;
    const variants = itemVariants(item);
    const activeVariant = active
      ? (variants.find((v) => v.name === route.variant)?.name ??
        variants[0]?.name)
      : undefined;
    const shownVariants =
      searching && !matchesItemText(item) ? matchingVariants(item) : variants;
    const expanded =
      itemOverrides[item.id] ?? (searching || active);
    const variantsId = `${idPrefix}-variants-${item.id}`;
    return (
      <li key={item.id}>
        <div className="flex items-center gap-0.5">
          <a
            href={ROUTES.component(item.id)}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            title={item.title[locale]}
            className={cn(linkClass(active, true), "min-w-0 flex-1")}
          >
            {active && (
              <span aria-hidden className="absolute inset-y-1.5 start-0 w-[3px] rounded-full bg-primary" />
            )}
            <span className="min-w-0 flex-1 truncate">{item.title[locale]}</span>
          </a>
          {variants.length > 0 && (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={variantsId}
              aria-label={`${t.variantsOf}: ${item.title[locale]}`}
              onClick={() =>
                setItemOverrides((prev) => ({ ...prev, [item.id]: !expanded }))
              }
              className="flex h-9 shrink-0 items-center gap-0.5 rounded-[12px] px-2 text-[13px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            >
              {formatNumber(variants.length)}
              <ChevronDown
                size={13}
                aria-hidden
                className={cn(
                  "shrink-0 transition-transform",
                  !expanded && "-rotate-90 rtl:rotate-90",
                )}
              />
            </button>
          )}
        </div>
        {expanded && shownVariants.length > 0 && (
          <ul id={variantsId} className="mb-1.5 ms-7 grid gap-0.5 border-s border-line ps-2.5">
            {shownVariants.map((variant) => {
              const variantActive = active && activeVariant === variant.name;
              return (
                <li key={variant.name}>
                  <a
                    href={ROUTES.component(item.id, variant.name)}
                    aria-current={variantActive ? "true" : undefined}
                    onClick={onNavigate}
                    title={variant.name}
                    className={cn(
                      "flex min-h-9 items-center gap-2.5 rounded-[12px] px-3 py-1.5 text-[14px] leading-snug transition-colors",
                      variantActive
                        ? "bg-primary-soft font-bold text-primary"
                        : "font-medium text-muted hover:bg-surface-2 hover:text-ink",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "h-1.5 w-1.5 shrink-0 rounded-full",
                        variantActive ? "bg-primary" : "bg-line",
                      )}
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {variant.label?.[locale] ?? variantLabel(locale, variant.name)}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Brand */}
      <div className="flex items-start gap-3 px-5 pb-4 pt-5">
        <a
          href={ROUTES.home}
          onClick={onNavigate}
          className="flex min-w-0 flex-1 items-center gap-2.5"
          aria-label="GridUI"
        >
          <Logo size={30} />
          <span className="min-w-0">
            <span className="block text-[18px] font-bold leading-tight" dir="ltr">
              Grid<span className="text-primary">UI</span>
            </span>
            <span className="mt-0.5 block truncate text-[13px] leading-snug text-muted">
              {t.tagline}
            </span>
          </span>
        </a>
        {onClose && (
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label={closeLabel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-line bg-surface transition-colors hover:border-primary"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* In-sidebar filter */}
      <div className="px-4 pb-3">
        <label className="flex h-11 items-center gap-2.5 rounded-[14px] border border-line bg-paper px-3.5 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <Search size={17} className="shrink-0 text-muted" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
            aria-label={t.search}
            className="w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t.clearSearch}
              className="shrink-0 text-muted transition-colors hover:text-ink"
            >
              <X size={14} />
            </button>
          )}
        </label>
      </div>

      <nav
        ref={navRef}
        aria-label={t.nav}
        className="min-h-0 flex-1 overflow-y-auto px-4 pb-5"
      >
        {nothingMatches ? (
          <p className="px-3 py-8 text-center text-[15px] text-muted">{t.noResults}</p>
        ) : (
          <>
            {/* Getting started */}
            {startLinks.length > 0 && (
              <div className="mt-1">
                {groupHeader("start", t.start, {
                  containsActive: ["home", "docs", "themes", "license"].includes(route.name),
                })}
                {isOpen("start") && (
                  <ul id={`${idPrefix}-group-start`} className="mt-0.5 grid gap-0.5">
                    {startLinks.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          aria-current={link.active ? "page" : undefined}
                          onClick={onNavigate}
                          className={linkClass(link.active)}
                        >
                          <link.icon
                            size={17}
                            aria-hidden
                            className={cn("shrink-0", link.active ? "text-primary" : "text-muted")}
                          />
                          <span className="min-w-0 flex-1 truncate">{link.label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Components, by category */}
            {showComponents && (
              <div className="mt-5 border-t border-line pt-4">
                {groupHeader("components", t.components, {
                  icon: LayoutGrid,
                  count: catalogLoaded ? componentTotal : undefined,
                  containsActive: route.name === "catalog" || currentGroup.startsWith("cat:"),
                })}
                {isOpen("components") && (
                  <div id={`${idPrefix}-group-components`} className="mt-0.5">
                    {showCatalogLink && (
                      <a
                        href={ROUTES.catalog}
                        aria-current={route.name === "catalog" ? "page" : undefined}
                        onClick={onNavigate}
                        className={linkClass(route.name === "catalog")}
                      >
                        <LayoutGrid
                          size={17}
                          aria-hidden
                          className={cn(
                            "shrink-0",
                            route.name === "catalog" ? "text-primary" : "text-muted",
                          )}
                        />
                        <span className="min-w-0 flex-1 truncate">{t.allComponents}</span>
                      </a>
                    )}
                    {!catalogLoaded ? (
                      <p className="px-3 py-3 text-[15px] text-muted" role="status">
                        {t.loading}
                      </p>
                    ) : (
                      componentCategories.map(({ category, all, visible }) => {
                        const groupId = `cat:${category.id}`;
                        return (
                          <div key={category.id} className="mt-1">
                            {groupHeader(groupId, category.label[locale], {
                              icon: CATEGORY_ICONS[category.id] ?? Boxes,
                              count: all.length,
                              containsActive: currentGroup === groupId,
                            })}
                            {isOpen(groupId) && (
                              <ul
                                id={`${idPrefix}-group-cat-${category.id}`}
                                className="mt-0.5 grid gap-0.5"
                              >
                                {visible.map(itemLink)}
                              </ul>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Full pages */}
            {showPages && (
              <div className="mt-5 border-t border-line pt-4">
                {groupHeader("pages", t.pages, {
                  icon: FileStack,
                  count: catalogLoaded ? pageItems.length : undefined,
                  containsActive: currentGroup === "pages",
                })}
                {isOpen("pages") && (
                  <div id={`${idPrefix}-group-pages`} className="mt-0.5">
                    {showPagesLink && (
                      <a
                        href={ROUTES.pages}
                        aria-current={route.name === "pages" ? "page" : undefined}
                        onClick={onNavigate}
                        className={linkClass(route.name === "pages")}
                      >
                        <FileStack
                          size={17}
                          aria-hidden
                          className={cn(
                            "shrink-0",
                            route.name === "pages" ? "text-primary" : "text-muted",
                          )}
                        />
                        <span className="min-w-0 flex-1 truncate">{t.allPages}</span>
                      </a>
                    )}
                    <ul className="mt-0.5 grid gap-0.5">{visiblePages.map(itemLink)}</ul>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </nav>

      <p className="relative z-10 border-t border-line bg-surface px-5 py-3.5 text-[13px] font-medium text-muted">
        {t.footer}
      </p>
    </div>
  );
}
