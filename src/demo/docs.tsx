import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Terminal,
} from "lucide-react";
import {
  itemVariants,
  variantLabel,
  type CatalogCategory,
  CatalogItem,
  CatalogPropDoc,
  CatalogRenderContext,
  CatalogVariantDoc,
  Locale,
} from "./types";
import { cn, copyText } from "../lib/utils";

/**
 * Interactive per-item documentation.
 *
 * Reads everything from the `CatalogItem`: explicit `docs` / `usage` /
 * `props` / `variants` when the catalog provides them, otherwise a
 * generated fallback derived from id, category, tags and
 * installCommand — so every card gets a full docs page today, and
 * catalog authors can enrich items one by one without shell changes.
 *
 * This module is lazy-loaded by the shell (its own chunk), so the
 * catalog grid does not pay for it up front.
 */

/* ------------------------------------------------------------------ */
/* Fallback generation                                                 */
/* ------------------------------------------------------------------ */

export interface ResolvedDocs {
  installCommand: string;
  usage: string;
  props: CatalogPropDoc[];
  variants: CatalogVariantDoc[];
  /** True when usage/props came from the generator, not the catalog. */
  generated: boolean;
}

const pascal = (id: string) =>
  id
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

/** Best-guess exported component name for a catalog id. */
export function componentNameFor(item: CatalogItem): string {
  const tableNames: Record<string, string> = {
    "icon-button": "IconButton",
    "toggle-group": "ToggleGroup",
    "radio-group": "RadioGroup",
    "input-otp": "InputOTP",
    "progress-bar": "ProgressBar",
    "table-primitives": "Table",
    "aspect-ratio": "AspectRatio",
    "scroll-area": "ScrollArea",
    "dropdown-menu": "DropdownMenu",
    "stat-card": "StatCard",
    "command-palette": "CommandPalette",
    "progress-ring": "ProgressRing",
    "avatar-stack": "AvatarStack",
    "empty-state": "EmptyState",
    "form-register": "RegisterForm",
    "form-login": "LoginForm",
    "form-multi-step": "MultiStepForm",
    "form-upload": "UploadForm",
    "form-payment": "PaymentForm",
    "form-settings": "SettingsForm",
    "dashboard-overview": "DashboardOverview",
    "reports-overview": "ReportsOverview",
    "settings-overview": "SettingsOverview",
    "table-orders": "OrdersTable",
    "table-employees": "EmployeesTable",
    "table-products": "ProductsTable",
    "table-finance": "FinanceTable",
    "table-editable": "EditableTable",
    "table-tree": "TreeTable",
  };
  if (tableNames[item.id]) return tableNames[item.id];
  if (item.id.startsWith("page-")) return `${pascal(item.id.slice(5))}Page`;
  return pascal(item.id);
}

/** Where the copied-in source lands (see README: src/components/gridui). */
function importPathFor(item: CatalogItem): string {
  if (item.categoryId === "pages" && item.id.startsWith("page-"))
    return "@/components/gridui/pages";
  if (item.categoryId === "pages" || item.id.startsWith("form-"))
    return "@/components/gridui/app-suite";
  if (item.categoryId === "extras") return "@/components/gridui/extras";
  if (item.categoryId === "primitives") return "@/components/gridui/ui-primitives";
  if (item.id.startsWith("table-")) return "@/components/gridui/table-suite";
  return `@/components/gridui/${item.id}`;
}

/** Core blocks take `lang`; extras/pages take `locale`. */
const localePropFor = (item: CatalogItem) =>
  item.categoryId === "extras" || item.categoryId === "pages"
    ? "locale"
    : "lang";


function normalizeVariants(item: CatalogItem): CatalogVariantDoc[] {
  return itemVariants(item);
}

function fallbackUsage(
  item: CatalogItem,
  locale: Locale,
  variant: string | undefined,
): string {
  const name = componentNameFor(item);
  const localeProp = localePropFor(item);
  const attrs = [`${localeProp}="${locale}"`];
  if (variant) attrs.push(`variant="${variant}"`);
  return [
    `import { ${name} } from "${importPathFor(item)}";`,
    "",
    `export default function Example() {`,
    `  return <${name} ${attrs.join(" ")} />;`,
    `}`,
  ].join("\n");
}

function fallbackProps(
  item: CatalogItem,
  variants: CatalogVariantDoc[],
): CatalogPropDoc[] {
  const localeProp = localePropFor(item);
  const props: CatalogPropDoc[] = [
    {
      name: localeProp,
      type: `"ar" | "en"`,
      default: `"ar"`,
      description: {
        ar: "لغة الواجهة واتجاهها — العربية RTL أو الإنجليزية LTR.",
        en: "UI language and direction — Arabic RTL or English LTR.",
      },
    },
  ];
  if (variants.length > 0) {
    props.push({
      name: "variant",
      type: variants.map((v) => `"${v.name}"`).join(" | "),
      default: `"${variants[0].name}"`,
      description: {
        ar: "شكل العرض — بدّله من التبويبات فوق المعاينة وشاهدها تتغير فورًا.",
        en: "Presentation variant — switch it from the tabs above the preview and watch it change.",
      },
    });
  }
  return props;
}

/** Resolve an item's docs, generating fallbacks for anything absent. */
export function resolveItemDocs(
  item: CatalogItem,
  locale: Locale,
  selectedVariant?: string,
): ResolvedDocs {
  const variants = normalizeVariants(item);
  const explicitUsage = item.usage ?? item.docs?.usage;
  const explicitProps = item.props ?? item.docs?.props;
  return {
    installCommand:
      item.installCommand ??
      `node ../grid-ui/bin/gridui.mjs add ${item.id}`,
    usage: explicitUsage
      ? explicitUsage.replaceAll(
          "{{variant}}",
          selectedVariant ?? variants[0]?.name ?? "",
        )
      : fallbackUsage(item, locale, selectedVariant ?? variants[0]?.name),
    props: explicitProps ?? fallbackProps(item, variants),
    variants,
    generated: !explicitUsage || !explicitProps,
  };
}

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

const t = {
  ar: {
    back: "رجوع للكتالوج",
    docs: "التوثيق",
    onThisPage: "في هذه الصفحة",
    preview: "معاينة حية",
    install: "التثبيت",
    installHint:
      "أمر واحد ينسخ مصدر المكوّن في مشروعك (src/components/gridui) — الكود بعدها ملكك وتعدّله بحرية.",
    usage: "مثال الاستخدام",
    variants: "أشكال العرض",
    variantsHint: "اختر نسخة وستتغير المعاينة الحية ومثال الاستخدام فورًا — والرابط نفسه بيحمل النسخة المختارة.",
    noVariants: "لا أشكال بديلة لهذا العنصر — شكل واحد جاهز كما في المعاينة.",
    props: "الخصائص الأساسية",
    prop: "الخاصية",
    type: "النوع",
    default: "الافتراضي",
    required: "مطلوب",
    description: "الوصف",
    notes: "ملاحظات",
    copy: "انسخ",
    copied: "اتنسخ!",
    licenseNote: "بترخيص MIT: انسخه في أي مشروع، تجاري أو شخصي، مع إبقاء إشعار حقوق النشر والترخيص.",
    generatedNote:
      "مثال الاستخدام والخصائص مولّدة من بيانات الكتالوج كبداية سريعة — المرجع الكامل هو مصدر المكوّن بعد نسخه في مشروعك.",
    featured: "مميّز",
    searchDocs: "ابحث وانتقل لعنصر آخر…",
    noResults: "لا عنصر بهذا الاسم.",
    related: "من نفس التصنيف",
    terminal: "الطرفية",
    code: "كود الاستخدام",
    prev: "السابق",
    next: "التالي",
  },
  en: {
    back: "Back to catalog",
    docs: "Documentation",
    onThisPage: "On this page",
    preview: "Live preview",
    install: "Install",
    installHint:
      "One command copies the component source into your project (src/components/gridui) — the code is yours to edit.",
    usage: "Usage",
    variants: "Variants",
    variantsHint: "Pick a variant and the live preview and usage example update instantly — the URL carries the chosen variant too.",
    noVariants: "No variants for this item — one ready-made form, as previewed.",
    props: "Key props",
    prop: "Prop",
    type: "Type",
    default: "Default",
    required: "required",
    description: "Description",
    notes: "Notes",
    copy: "Copy",
    copied: "Copied!",
    licenseNote:
      "MIT-licensed: copy it into any project, commercial or personal, keeping the copyright and license notice.",
    generatedNote:
      "The usage example and props are generated from catalog data as a quick start — the full reference is the component source once copied into your project.",
    featured: "Featured",
    searchDocs: "Search and jump to another item…",
    noResults: "No item with that name.",
    related: "From the same category",
    terminal: "terminal",
    code: "tsx",
    prev: "Previous",
    next: "Next",
  },
} as const;

type Copy = (typeof t)["ar"] | (typeof t)["en"];

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function CodeBlock({
  code,
  label,
  copy,
  prompt = false,
}: {
  code: string;
  label: string;
  copy: Copy;
  prompt?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div dir="ltr" className="gui-code overflow-hidden rounded-[16px] shadow-card">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-2.5">
        <span className="flex items-center gap-2 font-mono text-[13px] font-medium opacity-80">
          <Terminal size={13} aria-hidden />
          {label}
        </span>
        <button
          type="button"
          aria-label={`${copy.copy}: ${code.split("\n")[0]}`}
          onClick={async () => {
            if (await copyText(code)) {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[14px] font-semibold text-white transition-colors hover:bg-white/20"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? copy.copied : copy.copy}
        </button>
      </div>
      <pre className="overflow-x-auto px-5 py-4 font-mono text-[14px] leading-[1.75]">
        <code>
          {prompt && <span className="font-semibold" style={{ color: "#F0A868" }}>$ </span>}
          {code}
        </code>
      </pre>
    </div>
  );
}

function Section({
  id,
  title,
  hint,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-10 scroll-mt-24">
      <h2 className="text-[20px] font-bold leading-snug">{title}</h2>
      {hint && <p className="mt-1.5 max-w-3xl text-[15px] leading-relaxed text-muted">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Docs page                                                           */
/* ------------------------------------------------------------------ */

export interface ItemDocsProps {
  item: CatalogItem;
  category?: CatalogCategory;
  /** All catalog items — powers docs search, related links, prev/next. */
  items: CatalogItem[];
  locale: Locale;
  dir: "rtl" | "ltr";
  theme: CatalogRenderContext["theme"];
  onBack: () => void;
  /** Overrides the default "back to catalog" label (e.g. full pages). */
  backLabel?: string;
  onOpen: (id: string, variant?: string) => void;
  /** Variant preselected by the URL (?variant=…), e.g. a sidenav link. */
  variant?: string;
  /** Called when the reader picks a variant tab, to sync the URL. */
  onVariantChange?: (variant: string) => void;
}

export default function ItemDocs({
  item,
  category,
  items,
  locale,
  dir,
  theme,
  onBack,
  backLabel,
  onOpen,
  variant: routeVariant,
  onVariantChange,
}: ItemDocsProps) {
  const copy = t[locale];
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    routeVariant,
  );
  // A sidenav variant link (or back/forward) changes the URL variant
  // while this page stays mounted — follow it.
  useEffect(() => {
    setSelectedVariant(routeVariant);
  }, [routeVariant, item.id]);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pickVariant = (name: string) => {
    setSelectedVariant(name);
    onVariantChange?.(name);
  };

  const docs = useMemo(
    () => resolveItemDocs(item, locale, selectedVariant),
    [item, locale, selectedVariant],
  );
  const activeVariant =
    docs.variants.find((v) => v.name === selectedVariant)?.name ??
    docs.variants[0]?.name;

  const index = items.findIndex((i) => i.id === item.id);
  const prev = index > 0 ? items[index - 1] : undefined;
  const next = index >= 0 && index < items.length - 1 ? items[index + 1] : undefined;
  const related = items
    .filter((i) => i.categoryId === item.categoryId && i.id !== item.id)
    .slice(0, 6);

  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;
  const NextIcon = dir === "rtl" ? ArrowLeft : ArrowRight;
  const overview = item.docs?.overview?.[locale] ?? item.description[locale];
  const toc: Array<[string, string]> = [
    ["docs-variants", copy.variants],
    ["docs-preview", copy.preview],
    ["docs-install", copy.install],
    ["docs-usage", copy.usage],
    ["docs-props", copy.props],
    ...(related.length > 0 ? [["docs-related", copy.related] as [string, string]] : []),
  ];

  return (
    <div className="animate-fade-up w-full px-4 pb-16 pt-7 sm:px-6 lg:px-10">
      {/* Back — searching lives in the sidebar (one search only) */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-[15px] font-semibold transition-colors hover:border-primary hover:text-primary"
        >
          <BackIcon size={16} />
          {backLabel ?? copy.back}
        </button>
      </div>

      <div className="mt-7 grid gap-10 xl:grid-cols-[minmax(0,1fr)_210px] xl:gap-12">
        <article className="min-w-0">
          {/* Header: category, title, description — nothing else */}
          <header>
            <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-muted">
              <span>{copy.docs}</span>
              {category && (
                <>
                  <span aria-hidden className="text-line">/</span>
                  <span className="text-primary">{category.label[locale]}</span>
                </>
              )}
              <span dir="ltr" className="font-mono text-[13px] font-medium text-muted">
                {item.id}
              </span>
            </p>
            <h1 className="mt-3 text-[30px] font-bold leading-[1.35] sm:text-[34px]">
              {item.title[locale]}
            </h1>
            <p className="mt-2.5 max-w-3xl text-[17px] leading-[1.8] text-muted">{overview}</p>
            <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-muted">
              {copy.licenseNote}
            </p>
          </header>

          {/* Mobile TOC */}
          <nav
            aria-label={copy.onThisPage}
            className="scrollbar-none -mx-4 mt-7 flex gap-5 overflow-x-auto border-b border-line px-4 xl:hidden"
          >
            {toc.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
                }
                className="flex min-h-11 shrink-0 items-center border-b-2 border-transparent text-[15px] font-semibold text-muted transition-colors hover:border-primary hover:text-ink"
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Variants first: picking one re-renders the preview below
              with that variant (and syncs ?variant= in the URL). */}
          <Section
            id="docs-variants"
            title={copy.variants}
            hint={docs.variants.length > 0 ? copy.variantsHint : undefined}
          >
            {docs.variants.length === 0 ? (
              <p className="text-[15px] text-muted">{copy.noVariants}</p>
            ) : (
              <div
                className="flex flex-wrap gap-2.5"
                role="tablist"
                aria-label={copy.variants}
                onKeyDown={(e) => {
                  const count = docs.variants.length;
                  const current = docs.variants.findIndex(
                    (v) => v.name === activeVariant,
                  );
                  const rtl = dir === "rtl";
                  let next: number | null = null;
                  if (e.key === "ArrowRight") next = (current + (rtl ? -1 : 1) + count) % count;
                  else if (e.key === "ArrowLeft") next = (current + (rtl ? 1 : -1) + count) % count;
                  else if (e.key === "Home") next = 0;
                  else if (e.key === "End") next = count - 1;
                  if (next !== null) {
                    e.preventDefault();
                    pickVariant(docs.variants[next].name);
                    tabRefs.current[next]?.focus();
                  }
                }}
              >
                {docs.variants.map((variant, index) => (
                  <button
                    key={variant.name}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    id={`docs-variant-tab-${variant.name}`}
                    type="button"
                    role="tab"
                    aria-selected={activeVariant === variant.name}
                    aria-controls="docs-preview-panel"
                    tabIndex={activeVariant === variant.name ? 0 : -1}
                    onClick={() => pickVariant(variant.name)}
                    className={cn(
                      "min-h-11 rounded-full border px-5 py-2 text-[15px] font-semibold transition-colors",
                      activeVariant === variant.name
                        ? "border-primary bg-primary text-primary-ink"
                        : "border-line bg-surface text-muted hover:border-primary hover:text-ink",
                    )}
                    title={variant.name}
                  >
                    {variant.label?.[locale] ?? variantLabel(locale, variant.name)}
                  </button>
                ))}
              </div>
            )}
            {docs.variants.find((v) => v.name === activeVariant)?.description && (
              <p className="mt-3.5 text-[15px] leading-relaxed text-muted">
                {docs.variants.find((v) => v.name === activeVariant)?.description?.[locale]}
              </p>
            )}
          </Section>

          {/* Live preview — keyed by variant so each variant starts
              from its own fresh interactive state. */}
          <Section id="docs-preview" title={copy.preview}>
            <div className="overflow-hidden rounded-[18px] border border-line bg-surface shadow-card">
              <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-5 py-3">
                <span dir="ltr" className="truncate font-mono text-[13px] font-medium text-muted">
                  {componentNameFor(item)}
                  {activeVariant && (
                    <span className="text-primary"> · {activeVariant}</span>
                  )}
                </span>
              </div>
              <div
                id="docs-preview-panel"
                role="tabpanel"
                aria-labelledby={
                  activeVariant ? `docs-variant-tab-${activeVariant}` : undefined
                }
                className="gui-docs-preview min-w-0 bg-paper p-5 sm:p-6 lg:p-7"
              >
                <div className="min-w-0" key={activeVariant ?? "default"}>
                  {item.render({ locale, dir, theme, variant: activeVariant })}
                </div>
              </div>
            </div>
          </Section>

          {/* Install */}
          <Section
            id="docs-install"
            title={copy.install}
            hint={copy.installHint}
          >
            <CodeBlock code={docs.installCommand} label={copy.terminal} copy={copy} prompt />
          </Section>


          {/* Usage */}
          <Section id="docs-usage" title={copy.usage}>
            <CodeBlock code={docs.usage} label={copy.code} copy={copy} />
            {docs.generated && (
              <p className="mt-3.5 flex items-start gap-2 text-[15px] leading-relaxed text-muted">
                <Terminal size={16} className="mt-1 shrink-0 text-primary" aria-hidden />
                {copy.generatedNote}
              </p>
            )}
          </Section>

          {/* Props */}
          <Section id="docs-props" title={copy.props}>
            <div className="overflow-hidden rounded-[18px] border border-line bg-surface text-[15px] shadow-card">
              <div className="hidden grid-cols-[160px_minmax(0,1.1fr)_120px_minmax(0,1.6fr)] gap-5 border-b border-line bg-surface-2/70 px-5 py-3 text-[13px] font-bold text-muted md:grid">
                <span>{copy.prop}</span>
                <span>{copy.type}</span>
                <span>{copy.default}</span>
                <span>{copy.description}</span>
              </div>
              <div className="divide-y divide-line">
                {docs.props.map((prop) => (
                  <div
                    key={prop.name}
                    className="grid gap-2 px-5 py-4 transition-colors hover:bg-surface-2/50 md:grid-cols-[160px_minmax(0,1.1fr)_120px_minmax(0,1.6fr)] md:gap-5"
                  >
                    <span className="min-w-0">
                      <code dir="ltr" className="font-mono font-semibold text-primary">
                        {prop.name}
                      </code>
                      {prop.required && (
                        <span className="ms-2 rounded-full bg-gold-soft px-2.5 py-0.5 text-[12px] font-bold text-ink">
                          {copy.required}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="me-1.5 text-[13px] font-medium text-muted md:hidden">{copy.type}:</span>
                      <code dir="ltr" className="break-words font-mono text-[13px] text-muted">{prop.type}</code>
                    </span>
                    <span className="min-w-0">
                      <span className="me-1.5 text-[13px] font-medium text-muted md:hidden">{copy.default}:</span>
                      {prop.default ? (
                        <code dir="ltr" className="font-mono text-[13px] text-muted">{prop.default}</code>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </span>
                    <span className="leading-relaxed text-muted">{prop.description[locale]}</span>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* Notes */}
          {item.docs?.notes && item.docs.notes.length > 0 && (
            <Section id="docs-notes" title={copy.notes}>
              <ul className="space-y-2.5">
                {item.docs.notes.map((note, i) => (
                  <li key={i} className="rounded-[14px] border border-line bg-surface px-5 py-4 text-[15px] leading-relaxed text-muted">
                    {note[locale]}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Related */}
          {related.length > 0 && (
            <Section id="docs-related" title={copy.related}>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onOpen(rel.id)}
                    className="rounded-[16px] border border-line bg-surface px-5 py-4 text-start shadow-card transition-colors hover:border-primary"
                  >
                    <span className="flex items-center gap-2 text-[15px] font-semibold">
                      <BookOpen size={15} className="shrink-0 text-primary" aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{rel.title[locale]}</span>
                    </span>
                    <span className="mt-1.5 line-clamp-2 block text-[14px] leading-relaxed text-muted">
                      {rel.description[locale]}
                    </span>
                  </button>
                ))}
              </div>
            </Section>
          )}

          {/* Prev / next */}
          <nav className="mt-12 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
            {prev ? (
              <button
                type="button"
                onClick={() => onOpen(prev.id)}
                className="flex items-center gap-3 rounded-[16px] border border-line bg-surface px-5 py-4 text-start shadow-card transition-colors hover:border-primary"
              >
                <BackIcon size={16} className="shrink-0 text-primary" aria-hidden />
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-muted">{copy.prev}</span>
                  <span className="mt-0.5 block truncate text-[16px] font-bold">{prev.title[locale]}</span>
                </span>
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next && (
              <button
                type="button"
                onClick={() => onOpen(next.id)}
                className="flex items-center justify-end gap-3 rounded-[16px] border border-line bg-surface px-5 py-4 text-end shadow-card transition-colors hover:border-primary"
              >
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-muted">{copy.next}</span>
                  <span className="mt-0.5 block truncate text-[16px] font-bold">{next.title[locale]}</span>
                </span>
                <NextIcon size={16} className="shrink-0 text-primary" aria-hidden />
              </button>
            )}
          </nav>
        </article>

        {/* Desktop TOC */}
        <aside className="hidden xl:block">
          <nav aria-label={copy.onThisPage} className="sticky top-24">
            <p className="text-[14px] font-bold text-ink">{copy.onThisPage}</p>
            <ul className="mt-3 space-y-1 border-s border-line">
              {toc.map(([id, label]) => (
                <li key={id}>
                  {/* Buttons, not #anchors: the hash is the router's. */}
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="-ms-px block w-full border-s-2 border-transparent py-2 ps-4 text-start text-[15px] font-medium text-muted transition-colors hover:border-primary hover:text-ink"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}
