/**
 * Hash routing for the GridUI demo — no router dependency, deep links
 * work from any static host:
 *
 *   #/                                  home
 *   #/catalog                           component catalog
 *   #/components/<id>                   one page per element
 *   #/components/<id>?variant=<name>    same page, variant preselected
 *   #/pages                             complete pages
 *   #/themes                            theme gallery
 *   #/docs                              documentation index + setup
 *   #/license                           MIT license
 *
 * Legacy hashes from the old single-page demo keep working and are
 * canonicalised by the shell: #docs/<id>, #catalog-<id>, #catalog,
 * #theme-gallery, #themes, #setup and #top.
 */

export type Route =
  | { name: "home" }
  | { name: "catalog" }
  | { name: "component"; id: string; variant?: string }
  | { name: "pages" }
  | { name: "themes" }
  | { name: "docs" }
  | { name: "license" }
  | { name: "not-found"; path: string };

export const ROUTES = {
  home: "#/",
  catalog: "#/catalog",
  pages: "#/pages",
  themes: "#/themes",
  docs: "#/docs",
  license: "#/license",
  component: (id: string, variant?: string) =>
    `#/components/${encodeURIComponent(id)}` +
    (variant ? `?variant=${encodeURIComponent(variant)}` : ""),
} as const;

const SIMPLE: Record<string, Route> = {
  "": { name: "home" },
  "/": { name: "home" },
  "/catalog": { name: "catalog" },
  "/pages": { name: "pages" },
  "/themes": { name: "themes" },
  "/docs": { name: "docs" },
  "/license": { name: "license" },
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
  // Split off the variant query ("#/components/button?variant=soft").
  const [pathPart, queryPart] = raw.split("?", 2);
  const variant = queryPart
    ? (new URLSearchParams(queryPart).get("variant") ?? undefined)
    : undefined;
  // Normalise a single trailing slash ("#/catalog/" → "#/catalog").
  const path =
    pathPart.length > 1 && pathPart.endsWith("/")
      ? pathPart.slice(0, -1)
      : pathPart;

  const simple = SIMPLE[path];
  if (simple) return simple;

  const component = path.match(/^\/components\/(.+)$/);
  if (component)
    return { name: "component", id: safeDecode(component[1]), variant };

  // Legacy per-item docs / catalog anchors.
  const legacyItem = path.match(/^(?:docs\/|catalog-)(.+)$/);
  if (legacyItem)
    return { name: "component", id: safeDecode(legacyItem[1]), variant };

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
    case "license":
      return ROUTES.license;
    case "component":
      return ROUTES.component(route.id, route.variant);
    case "not-found":
      return null;
  }
}

/**
 * Stable key so effects can react to page changes. The variant is
 * deliberately excluded: switching a variant on the same element page
 * must not scroll the page back to the top or remount the docs view.
 */
export function routeKey(route: Route): string {
  return route.name === "component"
    ? `component:${route.id}`
    : route.name === "not-found"
      ? `not-found:${route.path}`
      : route.name;
}
