import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Lock,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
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
 * generated fallback derived from id, category, tier, tags and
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
  if (item.categoryId === "pages") return "@/components/gridui/pages";
  if (item.categoryId === "extras") return "@/components/gridui/extras";
  return `@/components/gridui/${item.id}`;
}

/** Core blocks take `lang`; extras/pages take `locale`. */
const localePropFor = (item: CatalogItem) =>
  item.categoryId === "extras" || item.categoryId === "pages"
    ? "locale"
    : "lang";

const NON_VARIANT_TAGS = new Set(["free", "pro", "test", "page"]);

function fallbackVariants(item: CatalogItem): CatalogVariantDoc[] {
  // Core catalog tags are [name, tier, ...variants]; extras/pages carry
  // only [id, tier, ...], so whatever remains is a real variant name.
  return (item.tags ?? [])
    .filter((tag) => tag !== item.id && !NON_VARIANT_TAGS.has(tag))
    .map((name) => ({ name }));
}

function normalizeVariants(item: CatalogItem): CatalogVariantDoc[] {
  const explicit = item.variants ?? item.docs?.variants;
  if (explicit && explicit.length > 0) {
    return explicit.map((v) => (typeof v === "string" ? { name: v } : v));
  }
  return fallbackVariants(item);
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
        ar: "شكل العرض — بدّله من قسم أشكال العرض بالأسفل وشاهد مثال الاستخدام يتحدّث.",
        en: "Presentation variant — switch it below and watch the usage example update.",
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
      `npx gridui add ${item.id}${item.tier === "pro" ? " --pro" : ""}`,
    usage:
      explicitUsage ??
      fallbackUsage(item, locale, selectedVariant ?? variants[0]?.name),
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
    proInstallHint:
      "عنصر مدفوع: لا يوجد أمر تثبيت في النسخة المجانية، والمصدر لا يُنسخ من هذه المعاينة. يتوفر مع التوزيع المرخص.",
    usage: "مثال الاستخدام",
    variants: "أشكال العرض",
    variantsHint: "اختر شكلًا ليتحدّث مثال الاستخدام فورًا.",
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
    freeBadge: "مجاني · MIT",
    proBadge: "Pro · معاينة",
    testBadge: "مجاني للاختبار",
    testInstallHint: "مفتوح محليًا للاختبار فقط: جرّب الصفحة/العنصر هنا. المصدر مش منشور على GitHub العام ولا داخل النسخة المجانية، ومفيش أمر تثبيت عام.",
    testNote: "مجاني للاختبار المحلي: المعاينة مفتوحة على جهازك، لكن ده مش ترخيص MIT ولا نشر عام لكود Pro.",
    freeNote: "مجاني: انسخه في أي مشروع، تجاري أو شخصي، من غير مقابل.",
    proNote:
      "عنصر مدفوع: المعاينة هنا مقفولة (وصف ومميزات فقط) والمصدر غير موجود في النسخة المجانية ولا في هذه الصفحة.",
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
    proInstallHint:
      "A Pro item: there is no install command in the free package, and its source is not copied from this preview. It ships with the licensed Pro distribution.",
    usage: "Usage",
    variants: "Variants",
    variantsHint: "Pick a variant and the usage example updates instantly.",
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
    freeBadge: "Free · MIT",
    proBadge: "Pro · preview",
    testBadge: "Free for testing",
    testInstallHint: "Open locally for testing only: try the page/block here. Its source is not published on public GitHub or included in the free package, and there is no public install command.",
    testNote: "Free for local testing: the preview is open on your machine, but this is not an MIT licence or a public release of Pro source.",
    freeNote: "Free under the MIT license: copy it into any project, commercial or personal, at no cost.",
    proNote:
      "A Pro item: this is a locked preview (description and features only) and its source is not in the free package or on this page.",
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
    <div dir="ltr" className="gui-code r-lg overflow-hidden shadow-card">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
        <span className="flex items-center gap-2 font-mono text-[12px] font-medium opacity-70">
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
          className="r-sm inline-flex shrink-0 items-center gap-1.5 bg-white/10 px-2.5 py-1 text-[13px] font-semibold text-white transition-colors hover:bg-white/20"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? copy.copied : copy.copy}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed">
        <code>
          {prompt && <span className="font-semibold text-gold">$ </span>}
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
    <section id={id} className="mt-8 scroll-mt-20">
      <h2 className="text-[17px] font-bold tracking-tight">{title}</h2>
      {hint && <p className="mt-1 text-sm leading-relaxed text-muted">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function TierBadge({ tier, copy }: { tier: "free" | "pro" | "test"; copy: Copy }) {
  return (
    <span
      className={cn(
        "r-sm inline-flex shrink-0 items-center gap-1 px-1.5 py-0.5 text-[11px] font-bold leading-4",
        tier === "pro" ? "bg-ink text-paper" : tier === "test" ? "bg-gold-soft text-ink" : "bg-primary-soft text-primary",
      )}
    >
      {tier === "pro" && <Lock size={11} aria-hidden />}
      {tier === "pro" ? copy.proBadge : tier === "test" ? copy.testBadge : copy.freeBadge}
    </span>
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
  onOpen: (id: string) => void;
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
}: ItemDocsProps) {
  const copy = t[locale];
  const [query, setQuery] = useState("");
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);

  const docs = useMemo(
    () => resolveItemDocs(item, locale, selectedVariant),
    [item, locale, selectedVariant],
  );
  const activeVariant = selectedVariant ?? docs.variants[0]?.name;
  const isProLocked = (item.tier === "pro" || item.tier === "test") && !item.installCommand;

  const index = items.findIndex((i) => i.id === item.id);
  const prev = index > 0 ? items[index - 1] : undefined;
  const next = index >= 0 && index < items.length - 1 ? items[index + 1] : undefined;
  const related = items
    .filter((i) => i.categoryId === item.categoryId && i.id !== item.id)
    .slice(0, 6);

  const searchResults = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return items
      .filter((i) =>
        [i.id, i.title.ar, i.title.en, ...(i.tags ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      )
      .slice(0, 6);
  }, [items, query]);

  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;
  const NextIcon = dir === "rtl" ? ArrowLeft : ArrowRight;
  const overview = item.docs?.overview?.[locale] ?? item.description[locale];
  const tags = (item.tags ?? []).filter((tag) => tag !== item.id && tag !== item.tier && tag !== "page");

  const toc: Array<[string, string]> = [
    ["docs-preview", copy.preview],
    ["docs-install", copy.install],
    ["docs-variants", copy.variants],
    ["docs-usage", copy.usage],
    ["docs-props", copy.props],
    ...(related.length > 0 ? [["docs-related", copy.related] as [string, string]] : []),
  ];

  return (
    <div className="animate-fade-up mx-auto max-w-[1200px] px-4 pb-16 pt-6 sm:px-6">
      {/* Back + docs search */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="r-md inline-flex h-9 items-center gap-1.5 border border-line bg-surface px-3 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
        >
          <BackIcon size={15} />
          {backLabel ?? copy.back}
        </button>
        <div className="relative ms-auto w-full max-w-sm">
          <label className="r-md flex h-9 items-center gap-2 border border-line bg-surface px-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25">
            <Search size={16} className="shrink-0 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchDocs}
              aria-label={copy.searchDocs}
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </label>
          {query.trim() && (
            <ul className="shadow-card r-lg absolute inset-x-0 top-full z-20 mt-2 overflow-hidden border border-line bg-surface p-1.5">
              {searchResults.length === 0 ? (
                <li className="px-3 py-2.5 text-sm text-muted">{copy.noResults}</li>
              ) : (
                searchResults.map((result) => (
                  <li key={result.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        onOpen(result.id);
                      }}
                      className="r-md flex w-full items-center gap-2.5 px-3 py-2.5 text-start transition-colors hover:bg-primary-soft"
                    >
                      <BookOpen size={15} className="shrink-0 text-primary" />
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                        {result.title[locale]}
                      </span>
                      <TierBadge tier={result.tier} copy={copy} />
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_190px]">
        <article className="min-w-0">
          {/* Header */}
          <header>
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
              <span>{copy.docs}</span>
              {category && (
                <>
                  <span aria-hidden>/</span>
                  <span className="text-primary">{category.label[locale]}</span>
                </>
              )}
              <span dir="ltr" className="r-sm bg-surface-2 px-2 py-0.5 font-mono text-[11px] font-medium">
                {item.id}
              </span>
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              <h1 className="text-[24px] font-bold leading-snug tracking-tight sm:text-[28px]">
                {item.title[locale]}
              </h1>
              <TierBadge tier={item.tier} copy={copy} />
              {item.featured && (
                <span className="r-sm inline-flex shrink-0 items-center gap-1 bg-gold-soft px-2 py-0.5 text-[11px] font-bold leading-5 text-ink">
                  <Sparkles size={11} className="text-gold" aria-hidden />
                  {copy.featured}
                </span>
              )}
            </div>
            <p className="mt-1.5 max-w-3xl text-[15px] leading-relaxed text-muted">{overview}</p>
            {tags.length > 0 && (
              <ul className="mt-3.5 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="r-sm bg-surface-2 px-1.5 py-0.5 text-[11.5px] font-medium leading-4 text-muted"
                    title={tag}
                  >
                    {variantLabel(locale, tag)}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 flex items-start gap-1.5 text-[13px] leading-relaxed text-muted">
              {item.tier === "pro" && <Lock size={13} className="mt-1 shrink-0" aria-hidden />}
              <span>{item.tier === "pro" ? copy.proNote : item.tier === "test" ? copy.testNote : copy.freeNote}</span>
            </p>
          </header>

          {/* Mobile TOC */}
          <nav
            aria-label={copy.onThisPage}
            className="scrollbar-none -mx-4 mt-6 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:hidden"
          >
            {toc.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
                }
                className="r-md flex min-h-9 shrink-0 items-center border border-line bg-surface px-3 text-[13px] font-medium text-muted transition-colors hover:border-primary hover:text-ink"
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Live preview */}
          <Section id="docs-preview" title={copy.preview}>
            <div className="r-xl border border-line bg-surface">
              <div className="flex items-center justify-between gap-3 rounded-t-[inherit] border-b border-line bg-surface-2 px-4 py-2">
                <span dir="ltr" className="truncate font-mono text-[12px] font-medium text-muted">
                  {componentNameFor(item)}
                </span>
                <TierBadge tier={item.tier} copy={copy} />
              </div>
              <div className="dot-grid overflow-x-auto rounded-b-[inherit] bg-paper p-4 sm:p-5">
                <div className="min-w-0">{item.render({ locale, dir, theme })}</div>
              </div>
            </div>
          </Section>

          {/* Install */}
          <Section
            id="docs-install"
            title={copy.install}
            hint={item.tier === "test" ? copy.testInstallHint : isProLocked ? copy.proInstallHint : copy.installHint}
          >
            {!isProLocked && (
              <CodeBlock code={docs.installCommand} label={copy.terminal} copy={copy} prompt />
            )}
          </Section>

          {/* Variants (before usage so the snippet visibly reacts) */}
          <Section
            id="docs-variants"
            title={copy.variants}
            hint={docs.variants.length > 0 ? copy.variantsHint : undefined}
          >
            {docs.variants.length === 0 ? (
              <p className="text-muted">{copy.noVariants}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={copy.variants}>
                {docs.variants.map((variant) => (
                  <button
                    key={variant.name}
                    type="button"
                    role="tab"
                    aria-selected={activeVariant === variant.name}
                    onClick={() => setSelectedVariant(variant.name)}
                    className={cn(
                      "r-md min-h-9 border px-3 py-1.5 text-[13px] font-semibold transition-colors",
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
              <p className="mt-3 text-sm text-muted">
                {docs.variants.find((v) => v.name === activeVariant)?.description?.[locale]}
              </p>
            )}
          </Section>

          {/* Usage */}
          <Section id="docs-usage" title={copy.usage}>
            <CodeBlock code={docs.usage} label={copy.code} copy={copy} />
            {docs.generated && (
              <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-muted">
                <Terminal size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                {copy.generatedNote}
              </p>
            )}
          </Section>

          {/* Props */}
          <Section id="docs-props" title={copy.props}>
            <div className="r-xl overflow-hidden border border-line bg-surface text-sm">
              <div className="hidden grid-cols-[150px_minmax(0,1.1fr)_110px_minmax(0,1.6fr)] gap-4 border-b border-line bg-surface-2 px-4 py-2 text-[12.5px] font-semibold text-muted md:grid">
                <span>{copy.prop}</span>
                <span>{copy.type}</span>
                <span>{copy.default}</span>
                <span>{copy.description}</span>
              </div>
              <div className="divide-y divide-line">
                {docs.props.map((prop) => (
                  <div
                    key={prop.name}
                    className="grid gap-1.5 px-4 py-3 transition-colors hover:bg-surface-2/60 md:grid-cols-[150px_minmax(0,1.1fr)_110px_minmax(0,1.6fr)] md:gap-4"
                  >
                    <span className="min-w-0">
                      <code dir="ltr" className="font-mono font-semibold text-primary">
                        {prop.name}
                      </code>
                      {prop.required && (
                        <span className="r-sm ms-2 bg-gold-soft px-1.5 py-0.5 text-[11px] font-bold text-ink">
                          {copy.required}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="me-1.5 text-[12.5px] font-medium text-muted md:hidden">{copy.type}:</span>
                      <code dir="ltr" className="break-words font-mono text-[12.5px] text-muted">{prop.type}</code>
                    </span>
                    <span className="min-w-0">
                      <span className="me-1.5 text-[12.5px] font-medium text-muted md:hidden">{copy.default}:</span>
                      {prop.default ? (
                        <code dir="ltr" className="font-mono text-[12.5px] text-muted">{prop.default}</code>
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
                  <li key={i} className="r-md border border-line bg-surface px-4 py-3 leading-relaxed text-muted">
                    {note[locale]}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Related */}
          {related.length > 0 && (
            <Section id="docs-related" title={copy.related}>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onOpen(rel.id)}
                    className="r-lg border border-line bg-surface px-3.5 py-3 text-start transition-colors hover:border-primary"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <BookOpen size={15} className="shrink-0 text-primary" aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{rel.title[locale]}</span>
                      <TierBadge tier={rel.tier} copy={copy} />
                    </span>
                    <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-muted">
                      {rel.description[locale]}
                    </span>
                  </button>
                ))}
              </div>
            </Section>
          )}

          {/* Prev / next */}
          <nav className="mt-10 grid gap-3 border-t border-line pt-5 sm:grid-cols-2">
            {prev ? (
              <button
                type="button"
                onClick={() => onOpen(prev.id)}
                className="r-lg flex items-center gap-2.5 border border-line bg-surface px-4 py-3 text-start transition-colors hover:border-primary"
              >
                <BackIcon size={16} className="shrink-0 text-primary" aria-hidden />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-muted">{copy.prev}</span>
                  <span className="block truncate font-bold">{prev.title[locale]}</span>
                </span>
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next && (
              <button
                type="button"
                onClick={() => onOpen(next.id)}
                className="r-lg flex items-center justify-end gap-2.5 border border-line bg-surface px-4 py-3 text-end transition-colors hover:border-primary"
              >
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-muted">{copy.next}</span>
                  <span className="block truncate font-bold">{next.title[locale]}</span>
                </span>
                <NextIcon size={16} className="shrink-0 text-primary" aria-hidden />
              </button>
            )}
          </nav>
        </article>

        {/* Desktop TOC */}
        <aside className="hidden lg:block">
          <nav aria-label={copy.onThisPage} className="sticky top-[68px]">
            <p className="text-[12.5px] font-semibold text-muted">{copy.onThisPage}</p>
            <ul className="mt-2.5 space-y-0.5 border-s border-line">
              {toc.map(([id, label]) => (
                <li key={id}>
                  {/* Buttons, not #anchors: the hash is the router's. */}
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="-ms-px block w-full border-s-2 border-transparent py-1.5 ps-3.5 text-start text-sm font-medium text-muted transition-colors hover:border-primary hover:text-ink"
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
