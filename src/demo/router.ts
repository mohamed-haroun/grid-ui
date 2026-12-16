/**
 * Hash routing for the GridUI demo — no router dependency, deep links
 * work from any static host:
 *
 *   #/                  home
 *   #/catalog           component catalog
 *   #/components/<id>   one page per component (preview + docs)
 *   #/pages             complete free pages
 *   #/themes            theme gallery
 *   #/docs              documentation index + setup
 *   #/pricing           everything free MIT
 *
 * Legacy hashes from the old single-page demo keep working and are
 * canonicalised by the shell: #docs/<id>, #catalog-<id>, #catalog,
 * #theme-gallery, #themes, #setup and #top.
 */

export type Route =
  | { name: "home" }
  | { name: "catalog" }
  | { name: "component"; id: string }
  | { name: "pages" }
  | { name: "themes" }
  | { name: "docs" }
  | { name: "pricing" }
  | { name: "not-found"; path: string };

export const ROUTES = {
  home: "#/",
  catalog: "#/catalog",
  pages: "#/pages",
  themes: "#/themes",
  docs: "#/docs",
  pricing: "#/pricing",
  component: (id: string) => `#/components/${encodeURIComponent(id)}`,
} as const;

const SIMPLE: Record<string, Route> = {
  "": { name: "home" },
  "/": { name: "home" },
  "/catalog": { name: "catalog" },
  "/pages": { name: "pages" },
  "/themes": { name: "themes" },
  "/docs": { name: "docs" },
  "/pricing": { name: "pricing" },
};

/** Old single-page anchors → their new page. */
const LEGACY: Record<string, Route> = {
  top: { name: "home" },
  catalog: { name: "catalog" },
  "theme-gallery": { name: "themes" },
  themes: { name: "themes" },
  setup: { name: "docs" },
};

export function parseRoute(hash: string): Route {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  // Normalise a single trailing slash ("#/catalog/" → "#/catalog").
  const path = raw.length > 1 && raw.endsWith("/") ? raw.slice(0, -1) : raw;

  const simple = SIMPLE[path];
  if (simple) return simple;

  const component = path.match(/^\/components\/(.+)$/);
  if (component) return { name: "component", id: safeDecode(component[1]) };

  // Legacy per-item docs / catalog anchors.
  const legacyItem = path.match(/^(?:docs\/|catalog-)(.+)$/);
  if (legacyItem) return { name: "component", id: safeDecode(legacyItem[1]) };

  const legacy = LEGACY[path];
  if (legacy) return legacy;

  return { name: "not-found", path: `#${raw}` };
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** The canonical hash for a route, or null for not-found (keep the URL). */
export function canonicalHash(route: Route): string | null {
  switch (route.name) {
    case "home":
      return ROUTES.home;
    case "catalog":
      return ROUTES.catalog;
    case "pages":
      return ROUTES.pages;
    case "themes":
      return ROUTES.themes;
    case "docs":
      return ROUTES.docs;
    case "pricing":
      return ROUTES.pricing;
    case "component":
      return ROUTES.component(route.id);
    case "not-found":
      return null;
  }
}

/** Stable key so effects can react to page changes. */
export function routeKey(route: Route): string {
  return route.name === "component"
    ? `component:${route.id}`
    : route.name === "not-found"
      ? `not-found:${route.path}`
      : route.name;
}
