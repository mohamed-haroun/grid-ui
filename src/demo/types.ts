import type { ReactNode } from "react";

/**
 * GridUI demo catalog contract.
 *
 * `src/demo/catalog.tsx` (owned by the components team) exports a single
 * `catalog: Catalog`. The shell in `src/demo/shell.tsx` renders it:
 * category navigation, ⌘K search, theme + locale switching, and the grid.
 * Catalog authors only describe items and render their live previews —
 * they never touch the shell.
 */

export type Locale = "ar" | "en";

export type ThemeName = "figma-kit" | "figma-karoon" | "figma-counter" | "warm" | "dark";

export const THEMES: readonly ThemeName[] = [
  "figma-kit",
  "figma-karoon",
  "figma-counter",
  "warm",
  "dark",
] as const;

/** figma-kit's signature Figma modes: 7 brand colours x 3 corner shapes. */
export type KitBrand = "blue" | "indigo" | "violet" | "green" | "teal" | "orange" | "rose";
export const KIT_BRANDS: readonly KitBrand[] = [
  "blue", "indigo", "violet", "green", "teal", "orange", "rose",
] as const;
export type KitShape = "rounded" | "sharp" | "pill";
export const KIT_SHAPES: readonly KitShape[] = ["rounded", "sharp", "pill"] as const;

/** Every user-facing string in the catalog is bilingual. */
export interface LocalizedText {
  ar: string;
  en: string;
}

/** Passed to each item's `render` so previews can react to shell state. */
export interface CatalogRenderContext {
  locale: Locale;
  dir: "rtl" | "ltr";
  theme: ThemeName;
}

export interface CatalogCategory {
  /** Stable id referenced by `CatalogItem.categoryId`, e.g. "tables". */
  id: string;
  label: LocalizedText;
  description?: LocalizedText;
}

/** How wide an item sits in the catalog grid (desktop). */
export type CatalogSpan = "half" | "full";

/* ------------------------------------------------------------------ */
/* Interactive docs (rendered by `src/demo/docs.tsx`)                  */
/*                                                                     */
/* All fields are optional: when a catalog item omits them, the docs   */
/* view generates a fallback from the item's id / tier / tags /        */
/* installCommand. Catalog authors can progressively enrich items      */
/* with real props, variants and usage snippets without shell changes. */
/* ------------------------------------------------------------------ */

/** One documented prop of a catalog item. */
export interface CatalogPropDoc {
  /** Prop name as written in JSX, e.g. "variant". */
  name: string;
  /** TypeScript type as display text, e.g. `"ar" | "en"`. */
  type: string;
  required?: boolean;
  /** Default value as display text, e.g. `"connected"`. */
  default?: string;
  description: LocalizedText;
}

/** One documented variant; a bare string is shorthand for `{ name }`. */
export interface CatalogVariantDoc {
  name: string;
  label?: LocalizedText;
  description?: LocalizedText;
}

export type CatalogVariant = string | CatalogVariantDoc;

/** Long-form docs for one item. Every field is optional. */
export interface CatalogDocs {
  /** Longer overview shown above the live preview (falls back to
   *  the item's `description`). */
  overview?: LocalizedText;
  /** Copyable usage snippet (import + JSX). Falls back to a generated
   *  snippet derived from the item id, category and variants. */
  usage?: string;
  /** Key props table. Falls back to the common locale/variant props. */
  props?: CatalogPropDoc[];
  /** Variants list. Falls back to variant-like tags on the item. */
  variants?: CatalogVariant[];
  /** Extra notes (accessibility, data wiring, caveats…). */
  notes?: LocalizedText[];
}

export interface CatalogItem {
  /** Stable, unique id. Also used as the anchor: `#catalog-<id>`. */
  id: string;
  /** Must match a `CatalogCategory.id`. */
  categoryId: string;
  title: LocalizedText;
  description: LocalizedText;
  /** Searchable keywords, either language. */
  tags?: string[];
  /** Grid width on desktop. Defaults to "half". */
  span?: CatalogSpan;
  /** Shows a gold "featured" badge and sorts first within its category. */
  featured?: boolean;
  /** Free (MIT) or Pro preview — shown as a clear badge on every card. */
  tier: "free" | "pro";
  /** Copyable install command shown in the card footer, e.g.
   *  `npx gridui add resource-table` (Pro cards add `--pro`). */
  installCommand?: string;
  /** Interactive-docs content. Optional — see `CatalogDocs`. The flat
   *  `usage` / `props` / `variants` fields below are shorthands that
   *  take precedence over the same fields inside `docs`. */
  docs?: CatalogDocs;
  /** Shorthand for `docs.usage`. */
  usage?: string;
  /** Shorthand for `docs.props`. */
  props?: CatalogPropDoc[];
  /** Shorthand for `docs.variants`. */
  variants?: CatalogVariant[];
  /** Live preview. Receives locale/dir/theme so it can localise itself. */
  render: (ctx: CatalogRenderContext) => ReactNode;
}

export interface Catalog {
  categories: CatalogCategory[];
  items: CatalogItem[];
  /** Honest block counts for the hero stat. Catalog *cards* combine some
   *  extras, so cards != blocks: core blocks + extra components + pages. */
  counts?: { core: number; extras: number; pages: number };
}
