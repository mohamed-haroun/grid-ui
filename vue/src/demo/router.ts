/**
 * Hash routing for the demo site — no server rewrites needed, every page
 * is linkable and shareable:
 *   #/                  home
 *   #/catalog           catalog (?cat=primitives|core|extras&q=…)
 *   #/components/<id>            one page per component (first variant)
 *   #/components/<id>/<variant>  same page opened on that variant
 *   #/themes  #/docs  #/license
 * Legacy section hashes (#primitives, #data, …) land on the catalog.
 */
import type { CategoryId } from "./catalog";

export type Route =
  | { name: "home" }
  | { name: "catalog"; cat: CategoryId | "all"; q: string }
  | { name: "component"; id: string; variant?: string }
  | { name: "themes" }
  | { name: "docs" }
  | { name: "license" }
  | { name: "not-found"; path: string };

const LEGACY: Record<string, CategoryId> = {
  primitives: "primitives",
  data: "core",
  forms: "core",
  workflow: "core",
  extras: "extras",
};

export function parseRoute(hash: string): Route {
  const raw = hash.replace(/^#/, "");
  if (raw === "" || raw === "/") return { name: "home" };
  if (!raw.startsWith("/")) {
    const cat = LEGACY[raw.toLowerCase()];
    return cat
      ? { name: "catalog", cat, q: "" }
      : { name: "not-found", path: `#${raw}` };
  }
  const [path, query = ""] = raw.split("?");
  const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
  const params = new URLSearchParams(query);
  if (parts.length === 0) return { name: "home" };
  if (parts.length === 1) {
    switch (parts[0]) {
      case "catalog": {
        const cat = params.get("cat");
        return {
          name: "catalog",
          cat: cat === "primitives" || cat === "core" || cat === "extras" ? cat : "all",
          q: params.get("q") ?? "",
        };
      }
      case "themes": return { name: "themes" };
      case "docs": return { name: "docs" };
      case "license": return { name: "license" };
      case "components": return { name: "catalog", cat: "all", q: "" };
    }
  }
  if (parts.length === 2 && parts[0] === "components") {
    return { name: "component", id: parts[1] };
  }
  if (parts.length === 3 && parts[0] === "components") {
    return { name: "component", id: parts[1], variant: parts[2] };
  }
  return { name: "not-found", path: `#${raw}` };
}

export const href = {
  home: "#/",
  catalog: (cat: CategoryId | "all" = "all", q = "") => {
    const params = new URLSearchParams();
    if (cat !== "all") params.set("cat", cat);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `#/catalog?${qs}` : "#/catalog";
  },
  component: (id: string, variant?: string) =>
    variant ? `#/components/${id}/${variant}` : `#/components/${id}`,
  themes: "#/themes",
  docs: "#/docs",
  license: "#/license",
};

export function navigate(to: string) {
  if (window.location.hash === to) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = to;
  }
}
