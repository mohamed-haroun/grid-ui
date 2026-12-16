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
export interface Bilingual { ar: string; en: string }

export type ThemeName = "pure" | "figma-kit" | "figma-karoon" | "figma-counter" | "warm" | "dark";

/** "pure" (الأبيض النقي) is the default identity; the rest are opt-in. */
export const THEMES: readonly ThemeName[] = [
  "pure",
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

/** Passed to each item's `render` so previews can react to shell state.
 *  `variant` is the selected variant name (see `CatalogItem.variants`);
 *  it is undefined in catalog cards, where the item renders its first
 *  variant, and set on the item's own page
 *  link, where the preview must actually change with it. */
export interface CatalogRenderContext {
  locale: Locale;
  dir: "rtl" | "ltr";
  theme: ThemeName;
  variant?: string;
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
/* view generates a fallback from the item's id / tags /               */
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
  /** Copyable install command shown in the card footer, e.g.
   *  `node ../grid-ui/bin/gridui.mjs add resource-table`. */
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
  /** Honest block counts for the hero stat: registry block files +
   *  extra components + complete pages. Catalog items are ungrouped
   *  (one page per element), so items != registry files. */
  counts?: { core: number; extras: number; pages: number };
}

/** Normalised variant list for an item — the single source the docs
 *  tabs and search all read. Every catalog
 *  item declares at least two real variants. */
export function itemVariants(item: CatalogItem): CatalogVariantDoc[] {
  const explicit = item.variants ?? item.docs?.variants ?? [];
  return explicit.map((v) => (typeof v === "string" ? { name: v } : v));
}

/** Searchable text for an item's variants (ids + both labels). */
export function variantSearchText(item: CatalogItem): string {
  return itemVariants(item)
    .map((v) => [v.name, v.label?.ar ?? variantLabel("ar", v.name), v.label?.en ?? variantLabel("en", v.name)].join(" "))
    .join(" ");
}

/**
 * Human labels for variant ids. The id stays the code value (`variant="compact"`);
 * the demo UI never shows raw English ids inside the Arabic interface.
 */
export const VARIANT_LABELS: Record<string, LocalizedText> = {
  connected: { ar: "متصل", en: "Connected" },
  compact: { ar: "مضغوط", en: "Compact" },
  cards: { ar: "بطاقات", en: "Cards" },
  horizontal: { ar: "أفقي", en: "Horizontal" },
  chips: { ar: "شرائح", en: "Chips" },
  sidebar: { ar: "جانبي", en: "Sidebar" },
  "two-column": { ar: "عمودان", en: "Two columns" },
  single: { ar: "عمود واحد", en: "Single column" },
  steps: { ar: "خطوات", en: "Steps" },
  dialog: { ar: "نافذة", en: "Dialog" },
  inline: { ar: "داخل الصفحة", en: "Inline" },
  menu: { ar: "قائمة", en: "Menu" },
  panel: { ar: "لوحة", en: "Panel" },
  plain: { ar: "عادي", en: "Plain" },
  gradient: { ar: "متدرج", en: "Gradient" },
  bar: { ar: "أعمدة", en: "Bars" },
  line: { ar: "خطي", en: "Line" },
  donut: { ar: "دائري", en: "Donut" },
  inbox: { ar: "بريد فارغ", en: "Inbox" },
  search: { ar: "لا نتائج", en: "No results" },
  error: { ar: "خطأ", en: "Error" },
  success: { ar: "نجاح", en: "Success" },
  lines: { ar: "سطور", en: "Lines" },
  card: { ar: "بطاقة", en: "Card" },
  table: { ar: "جدول", en: "Table" },
  stat: { ar: "مؤشر", en: "Stat" },
  primary: { ar: "أساسي", en: "Primary" },
  soft: { ar: "ناعم", en: "Soft" },
  ghost: { ar: "شفاف", en: "Ghost" },
  danger: { ar: "خطر", en: "Danger" },
  loading: { ar: "تحميل", en: "Loading" },
  ready: { ar: "جاهز", en: "Ready" },
  empty: { ar: "فراغ", en: "Empty" },
  notifications: { ar: "إشعارات", en: "Notifications" },
  settings: { ar: "إعدادات", en: "Settings" },
  delete: { ar: "حذف", en: "Delete" },
  default: { ar: "افتراضي", en: "Default" },
  warning: { ar: "تحذير", en: "Warning" },
  info: { ar: "معلومة", en: "Info" },
  outline: { ar: "إطار فقط", en: "Outline" },
  small: { ar: "صغير", en: "Small" },
  medium: { ar: "متوسط", en: "Medium" },
  large: { ar: "كبير", en: "Large" },
  pressed: { ar: "مضغوط", en: "Pressed" },
  multiple: { ar: "اختيارات متعددة", en: "Multiple" },
  required: { ar: "مطلوب", en: "Required" },
  optional: { ar: "اختياري", en: "Optional" },
  email: { ar: "بريد إلكتروني", en: "Email" },
  password: { ar: "كلمة سر", en: "Password" },
  branches: { ar: "فروع", en: "Branches" },
  statuses: { ar: "حالات طلب", en: "Order statuses" },
  short: { ar: "قصير", en: "Short" },
  long: { ar: "طويل", en: "Long" },
  checked: { ar: "مُعلَّم", en: "Checked" },
  unchecked: { ar: "غير مُعلَّم", en: "Unchecked" },
  indeterminate: { ar: "جزئي", en: "Indeterminate" },
  on: { ar: "مفعّل", en: "On" },
  off: { ar: "مقفول", en: "Off" },
  disabled: { ar: "معطّل", en: "Disabled" },
  vertical: { ar: "عمودي", en: "Vertical" },
  range: { ar: "نطاق", en: "Range" },
  "6-digits": { ar: "٦ خانات", en: "6 digits" },
  "4-digits": { ar: "٤ خانات", en: "4 digits" },
  confirm: { ar: "تأكيد حذف", en: "Delete confirm" },
  form: { ar: "نموذج", en: "Form" },
  end: { ar: "من النهاية", en: "From the end" },
  start: { ar: "من البداية", en: "From the start" },
  actions: { ar: "إجراءات", en: "Actions" },
  checkbox: { ar: "خيارات بمربعات", en: "Checkbox items" },
  filter: { ar: "فلتر", en: "Filter" },
  top: { ar: "فوق", en: "Top" },
  bottom: { ar: "تحت", en: "Bottom" },
  partial: { ar: "جارٍ", en: "In progress" },
  complete: { ar: "اكتمل", en: "Complete" },
  starting: { ar: "في البداية", en: "Just started" },
  simple: { ar: "بسيط", en: "Simple" },
  deep: { ar: "مستويات كثيرة", en: "Deep trail" },
  "few-pages": { ar: "صفحات قليلة", en: "Few pages" },
  "many-pages": { ar: "صفحات كثيرة", en: "Many pages" },
  open: { ar: "مفتوح", en: "Open" },
  closed: { ar: "مقفول", en: "Closed" },
  "with-footer": { ar: "بإجمالي سفلي", en: "With footer total" },
  wide: { ar: "عريض 16/9", en: "Wide 16/9" },
  square: { ar: "مربع 1/1", en: "Square 1/1" },
  classic: { ar: "كلاسيك 4/3", en: "Classic 4/3" },
  offers: { ar: "عروض", en: "Offers" },
  products: { ar: "منتجات", en: "Products" },
  "with-label": { ar: "بعنوان", en: "With a label" },
  composed: { ar: "مركّبة", en: "Composed" },
  floating: { ar: "عائم", en: "Floating" },
  saved: { ar: "محفوظة", en: "Saved" },
  "unsaved-changes": { ar: "تعديلات غير محفوظة", en: "Unsaved changes" },
  "paid-order": { ar: "طلب مدفوع", en: "Paid order" },
  "pending-order": { ar: "طلب بانتظار الدفع", en: "Pending order" },
  "overdue-order": { ar: "طلب متأخر", en: "Overdue order" },
  "create-new": { ar: "إنشاء جديد", en: "Create new" },
  presets: { ar: "فترات جاهزة", en: "Presets" },
  "selected-range": { ar: "نطاق مختار", en: "Selected range" },
  "multi-currency": { ar: "عملات متعددة", en: "Multi-currency" },
  "fixed-currency": { ar: "عملة ثابتة", en: "Fixed currency" },
  "quick-amounts": { ar: "مبالغ سريعة", en: "Quick amounts" },
  "valid-whatsapp": { ar: "رقم صحيح وواتساب", en: "Valid + WhatsApp" },
  invalid: { ar: "رقم غير صحيح", en: "Invalid number" },
  pending: { ar: "بانتظار القرار", en: "Pending decision" },
  decided: { ar: "تم القرار", en: "Decided" },
  lock: { ar: "مقفل", en: "Locked" },
  hide: { ar: "مخفي", en: "Hidden" },
  message: { ar: "رسالة", en: "Message" },
  matrix: { ar: "مصفوفة الصلاحيات", en: "Permission matrix" },
  "csv-upload": { ar: "رفع ملف CSV", en: "CSV upload" },
  "column-mapping": { ar: "ربط الأعمدة", en: "Column mapping" },
  starter: { ar: "خطة البداية", en: "Starter plan" },
  growth: { ar: "خطة النمو", en: "Growth plan" },
  scale: { ar: "خطة التوسّع", en: "Scale plan" },
  composer: { ar: "مع كتابة ملحوظة", en: "With note composer" },
  dot: { ar: "نقطة", en: "Dot" },
  solid: { ar: "مصمت", en: "Solid" },
  select: { ar: "قابل للتغيير", en: "Changeable" },
  "with-events": { ar: "بأحداث", en: "With events" },
  "no-events": { ar: "من غير أحداث", en: "No events" },
  pills: { ar: "حبوب", en: "Pills" },
  underline: { ar: "خط سفلي", en: "Underline" },
  boxed: { ar: "مؤطرة", en: "Boxed" },
  "single-open": { ar: "واحد مفتوح", en: "Single open" },
  "multi-open": { ar: "أكتر من واحد مفتوح", en: "Multi open" },
  busy: { ar: "لوحة مليانة", en: "Busy board" },
  "empty-board": { ar: "لوحة فارغة", en: "Empty board" },
  "quick-replies": { ar: "ردود سريعة", en: "Quick replies" },
  typing: { ar: "بيكتب الآن", en: "Typing now" },
  basic: { ar: "أساسية", en: "Basic" },
  grouped: { ar: "مجموعات", en: "Grouped" },
  "three-plans": { ar: "ثلاث خطط", en: "Three plans" },
  "two-plans": { ar: "خطتان", en: "Two plans" },
  overflow: { ar: "مع عدد الزيادة", en: "With overflow count" },
  "all-shown": { ar: "الكل ظاهر", en: "All shown" },
  "with-data": { ar: "ببيانات", en: "With data" },
  "empty-data": { ar: "من غير بيانات", en: "Empty data" },
  "with-discount": { ar: "بخصم وضريبة", en: "Discount + VAT" },
  "no-discount": { ar: "من غير خصم", en: "No discount" },
  "default-profile": { ar: "ملف افتراضي", en: "Default profile" },
  "custom-profile": { ar: "ملف مخصص", en: "Custom profile" },
  "default-brand": { ar: "علامة افتراضية", en: "Default brand" },
  "custom-brand": { ar: "علامة مخصصة", en: "Custom brand" },
};

export function variantLabel(locale: Locale, id: string): string {
  return (
    VARIANT_LABELS[id]?.[locale] ??
    id.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase())
  );
}
