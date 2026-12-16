import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Blocks,
  BookOpen,
  Check,
  Copy,
  CornerDownLeft,
  Crown,
  FileStack,
  Home,
  Languages,
  LayoutGrid,
  Lock,
  Menu,
  Palette,
  Search,
  SearchX,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import {
  KIT_BRANDS, KIT_SHAPES, THEMES, variantLabel,
  type Catalog, type CatalogItem, type KitBrand, type KitShape, type Locale, type ThemeName,
} from "./types";
import { ROUTES, canonicalHash, parseRoute, routeKey, type Route } from "./router";

/** Per-item interactive docs — its own chunk, loaded on first open. */
const ItemDocs = lazy(() => import("./docs"));
import { cn, copyText, formatNumber } from "../lib/utils";

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

const SETUP_COMMAND = "npx gridui@latest init";

const t = {
  ar: {
    navHome: "الرئيسية",
    navComponents: "الكتالوج",
    navPages: "الصفحات الكاملة",
    navThemes: "الثيمات",
    navDocs: "التوثيق",
    navPricing: "التسعير",
    navSetup: "البدء",
    openMenu: "افتح القائمة",
    closeMenu: "اقفل القائمة",
    menu: "القائمة",
    featuredTitle: "مكوّنات مميّزة",
    featuredSub: "ابدأ من هنا — كل كارت يودّيك لصفحة المكوّن بمعاينته وتوثيقه.",
    viewCatalog: "شوف الكتالوج كله",
    exploreTitle: "استكشف GridUI",
    explore: [
      ["الكتالوج", "كل المكوّنات بمعاينة حية وفلاتر وبحث."],
      ["الصفحات الكاملة", "لوحة تحكم وطلبات وفواتير وموافقات — صفحات Pro جاهزة."],
      ["الثيمات", "خمسة ثيمات كاملة، منها ٣ تصاميم Figma مرخصة."],
      ["التوثيق", "البدء في ٣ خطوات وفهرس توثيق كل مكوّن."],
      ["التسعير", "إيه المجاني وإيه Pro — من غير لف."],
    ] as Array<[string, string]>,
    pagesTitle: "صفحات كاملة",
    pagesSub:
      "صفحات جاهزة مركبة من عناصر GridUI: لوحة تحكم وطلبات وفواتير وموافقات وإعدادات ودخول. دي عناصر Pro — المعاينة هنا مقفولة (وصف ومميزات فقط) والمصدر مش موجود في النسخة المجانية.",
    pagesCta: "شوف الفرق بين المجاني وPro",
    docsTitle: "التوثيق",
    docsSub: "ابدأ من هنا، وبعدين افتح صفحة أي مكوّن لمعاينته الحية وأمر تثبيته وخصائصه.",
    docsIndexTitle: "فهرس المكوّنات",
    docsIndexSub: "كل مكوّن له صفحة مستقلة برابط مباشر تقدر تشاركه.",
    cliTitle: "أوامر CLI",
    cliRows: [
      ["npx gridui@latest init", "يجهّز CSS الثيمات الخمسة وملف الإعداد ومجلد المكوّنات."],
      ["npx gridui add resource-table", "ينسخ مصدر مكوّن مجاني في مشروعك — الكود بعدها ملكك."],
      ["npx gridui list", "يعرض كل البلوكات: المجاني وPro (معاينة مقفولة)."],
      ["npx gridui info resource-table", "تفاصيل بلوك واحد قبل نسخه."],
    ] as Array<[string, string]>,
    pricingTitle: "التسعير",
    pricingSub:
      "النواة مجانية بترخيص MIT وتتنسخ في مشروعك دلوقتي. نسخة Pro لسه من غير سعر معلن ومفيش بيع شغال — الصفحة دي بتوضح الفرق بس، ومش عرض شراء.",
    freePlan: "مجاني",
    freePlanPrice: "مجاني — MIT",
    freePlanSub: "للاستخدام الشخصي والتجاري، من غير مقابل.",
    freeFeatures: [
      "١٧ بلوك أساسي + الإضافات المجانية",
      "٥ ثيمات كاملة (٣ تصاميم Figma + دافي وليلي)",
      "عربي RTL وإنجليزي LTR، React وVue",
      "الكود بيتنسخ في مشروعك وملكك بالكامل",
    ],
    proPlan: "Pro",
    proPlanPrice: "السعر لسه ما اتعلنش",
    proPlanSub: "معاينة مقفولة حاليًا — مفيش شراء ولا اشتراك متاح دلوقتي.",
    proFeatures: [
      "٤ بلوكات متقدمة: طابور موافقات، صلاحيات، معالج استيراد، إعدادات وفوترة",
      "٦ صفحات كاملة: لوحة تحكم، طلبات، فاتورة، موافقات، إعدادات، دخول",
      "المصدر بييجي مع التوزيع المرخص لما يتوفر",
      "مش موجود في النسخة المجانية ولا في المعاينة دي",
    ],
    pricingNote:
      "أي أرقام أسعار شفتها جوه مكوّن الأسعار في الكتالوج دي أرقام توضيحية لشكل الكارت بس — مش أسعار GridUI.",
    proIncludedTitle: "إيه اللي داخل Pro؟",
    notFoundTitle: "الصفحة دي مش موجودة",
    notFoundSub: "الرابط ممكن يكون قديم أو مكتوب غلط. ارجع للرئيسية أو ابحث عن مكوّن.",
    backHome: "ارجع للرئيسية",
    componentNotFound: "مفيش مكوّن بالاسم ده في الكتالوج.",
    loadingPage: "جاري التحميل…",
    search: "ابحث عن مكوّن…",
    heroBadge: "تُنسخ في مشروعك — لا مكتبة تُثبَّت",
    heroTitleA: "مكوّنات لوحات تحكم بالعربي",
    heroTitleB: "جاهزة للنسخ في مشروعك.",
    heroSub:
      "جداول وفواتير وصلاحيات وتقارير للأنظمة الداخلية — عربي وRTL من الأساس، والكود ملكك بعد نسخه.",
    ctaBrowse: "تصفّح المكوّنات",
    heroFeatures: ["نواة مجانية", "React وVue", "TypeScript", "RTL من الأساس"],
    setupHint: "أمر واحد يجهّز الثيمات وملف الإعداد ومجلد المكوّنات.",
    copied: "اتنسخ!",
    copy: "انسخ",
    statBlocks: "بلوك وصفحة جاهزة",
    statCore: "أساسي",
    statExtras: "إضافي",
    statPages: "صفحات كاملة",
    statCategories: "تصنيفات منظمة",
    statCategoriesSub: "من البيانات للصفحات الكاملة",
    statThemes: "ثيمات كاملة",
    statThemesSub: "٣ تصاميم Figma + دافي وليلي",
    statLanguages: "عربي RTL وإنجليزي LTR",
    statLanguagesSub: "تبديل فوري من غير إعادة تحميل",
    freeBadge: "مجاني · MIT",
    proBadge: "Pro · معاينة",
    testBadge: "مجاني للاختبار",
    testOpen: "مفتوح محليًا للاختبار — المصدر مش منشور على GitHub العام",
    proLocked: "معاينة مقفولة — بلا أمر تثبيت",
    catalogTitle: "الكتالوج",
    catalogSub: "معاينة حية كاملة لكل مكوّن — جرّبها هنا، وبدّل الثيم أو اللغة وشاهدها تتغيّر فورًا.",
    all: "الكل",
    tierAll: "الكل",
    tierFree: "مجاني",
    tierPro: "مدفوع",
    tierTest: "مجاني للاختبار",
    filterPlaceholder: "صفِّ بالاسم أو الوسم…",
    results: (n: number) => `${formatNumber(n)} عنصر`,
    categories: "التصنيفات",
    tierLabel: "النوع",
    clearAll: "مسح كل الفلاتر",
    livePreview: "معاينة حية",
    featured: "مميّز",
    docs: "التوثيق",
    openDocs: "افتح التوثيق والمعاينة الكاملة",
    docsLoading: "جاري تحميل التوثيق…",
    catalogLoading: "جاري تحميل المكوّنات…",
    emptyTitle: "لا نتائج مطابقة",
    emptySub: "جرّب كلمة أخرى أو امسح التصفية.",
    clearFilter: "امسح التصفية",
    comingTitle: "المكوّنات في الطريق",
    comingSub: "الهيكل جاهز — أول بلوكات الكتالوج ستظهر هنا قريبًا.",
    palettePlaceholder: "ابحث وانتقل إلى مكوّن…",
    paletteEmpty: "لا مكوّن بهذا الاسم.",
    paletteHint: "للانتقال · Esc للإغلاق",
    themesTitle: "خمسة ثيمات مختلفة فعلًا",
    themesSub:
      "مش تبديل ألوان: كل ثيم له خطه وهندسته وكثافته. اختر واحدًا ويتغيّر الكتالوج كله فورًا.",
    activeTheme: "الثيم الحالي",
    applyTheme: "طبّق الثيم",
    creditTitle: "المصدر والترخيص",
    creditBody:
      "التصاميم الثلاثة مطبقة من قوالب Figma مجانية مرخصة CC BY 4.0: Design System لـ Husnul Fajri Suhadi (القاعدة الأساسية: Manrope و٧ ألوان براند × ٣ أشكال زوايا)، وKaroon لـ interfacelogic Studio (قواعد RTL)، وCounter لـ DjectStudio (الهدوء الدافي). قيم الـtokens الدقيقة غير منشورة في ملفات Figma، فالقيم هنا إعادة بناء أمينة من الأوضاع والخطوط والوصف المنشور — لا نسخ أصول ولا ادعاء استخراج حرفي.",
    setupTitle: "ابدأ في ثلاث خطوات",
    setupSteps: [
      ["هيّئ المشروع", "أمر init يكتب CSS الثيمات الخمسة وملف الإعداد."],
      ["انسخ البلوك", "أمر add ينسخ مصدر المكوّن في مشروعك مباشرة."],
      ["الكود ملكك", "عدّله واربطه ببياناتك — لا مكتبة ولا قفل مورد."],
    ] as Array<[string, string]>,
    footerTagline: "بلوكات متصلة للأنظمة الداخلية، بالعربي أولًا.",
    footerRights: "GridUI — الكود الذي تنسخه ملكك.",
    customize: "خصّص المعاينة",
    kitModes: "أوضاع Figma Kit",
    kitBrand: "لون البراند",
    kitShape: "شكل الزوايا",
    brandNames: {
      blue: "أزرق", indigo: "نيلي", violet: "بنفسجي", green: "أخضر",
      teal: "فيروزي", orange: "برتقالي", rose: "وردي",
    } as Record<KitBrand, string>,
    shapeNames: {
      rounded: "مدوّر", sharp: "حاد", pill: "كبسولة",
    } as Record<KitShape, string>,
    themeNames: {
      "figma-kit": "Figma Kit",
      "figma-karoon": "Karoon",
      "figma-counter": "Counter",
      warm: "دافي",
      dark: "ليلي",
    } as Record<ThemeName, string>,
    themeDesc: {
      "figma-kit": "قاعدة Husnul: Manrope، حدود واضحة، ٧ براندات × ٣ زوايا.",
      "figma-karoon": "RTL أصيل: Noto Sans Arabic، أزرق عميق، كثافة مدمجة.",
      "figma-counter": "هدوء دافي: حبر + برتقالي واحد، أرقام Mono، بطاقات ناعمة.",
      warm: "هوية GridUI الأصلية: ورق دافي وزمردي وذهبي.",
      dark: "ليلي دافي بزمردي مضيء — مريح للعيون بالليل.",
    } as Record<ThemeName, string>,
  },
  en: {
    navHome: "Home",
    navComponents: "Catalog",
    navPages: "Full pages",
    navThemes: "Themes",
    navDocs: "Docs",
    navPricing: "Pricing",
    navSetup: "Get started",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menu: "Menu",
    featuredTitle: "Featured components",
    featuredSub: "Start here — every card opens the component's own page with preview and docs.",
    viewCatalog: "View the full catalog",
    exploreTitle: "Explore GridUI",
    explore: [
      ["Catalog", "Every component with a live preview, filters and search."],
      ["Full pages", "Dashboard, orders, invoices and approvals — ready Pro pages."],
      ["Themes", "Five complete themes, including 3 licensed Figma designs."],
      ["Docs", "Start in three steps, plus the docs index for every component."],
      ["Pricing", "What is free and what is Pro — no fine print."],
    ] as Array<[string, string]>,
    pagesTitle: "Full pages",
    pagesSub:
      "Complete pages composed from GridUI blocks: dashboard, orders, invoice, approvals, settings and login. These are Pro items — the preview here is locked (description and features only) and their source is not in the free package.",
    pagesCta: "See Free vs Pro",
    docsTitle: "Documentation",
    docsSub: "Start here, then open any component's page for its live preview, install command and props.",
    docsIndexTitle: "Component index",
    docsIndexSub: "Every component has its own page with a direct, shareable link.",
    cliTitle: "CLI commands",
    cliRows: [
      ["npx gridui@latest init", "Writes the five themes' CSS, config and blocks folder."],
      ["npx gridui add resource-table", "Copies a free component's source into your project — you own it."],
      ["npx gridui list", "Lists every block: free and Pro (locked preview)."],
      ["npx gridui info resource-table", "Details for one block before you copy it."],
    ] as Array<[string, string]>,
    pricingTitle: "Pricing",
    pricingSub:
      "The core is free under MIT and copies into your project today. Pro has no announced price and nothing is for sale yet — this page only explains the difference; it is not an offer to buy.",
    freePlan: "Free",
    freePlanPrice: "$0 — MIT",
    freePlanSub: "Personal and commercial use, at no cost.",
    freeFeatures: [
      "17 core blocks + the free extras",
      "5 complete themes (3 Figma designs + warm & dark)",
      "Arabic RTL & English LTR, React & Vue",
      "Code copies into your project and is fully yours",
    ],
    proPlan: "Pro",
    proPlanPrice: "Price not announced yet",
    proPlanSub: "Locked preview for now — no purchase or subscription is available yet.",
    proFeatures: [
      "4 advanced blocks: approval queue, permissions, import wizard, settings & billing",
      "6 full pages: dashboard, orders, invoice, approvals, settings, login",
      "Source ships with the licensed Pro distribution when it is available",
      "Not included in the free package or this preview",
    ],
    pricingNote:
      "Any prices inside the Pricing component in the catalog are illustrative numbers for the card design only — they are not GridUI prices.",
    proIncludedTitle: "What is in Pro?",
    notFoundTitle: "This page does not exist",
    notFoundSub: "The link may be old or mistyped. Go home, or search for a component.",
    backHome: "Back to home",
    componentNotFound: "No component with that name in the catalog.",
    loadingPage: "Loading…",
    search: "Search components…",
    heroBadge: "Copy-in React components — not another installed library",
    heroTitleA: "Arabic-first dashboard blocks,",
    heroTitleB: "ready to copy into your project.",
    heroSub:
      "Tables, invoices, permissions and reports for back offices — Arabic RTL built in, and you own the code once you copy it.",
    ctaBrowse: "Browse components",
    heroFeatures: ["Free MIT core", "React & Vue", "TypeScript", "RTL built in"],
    setupHint: "One command sets up the themes, config and blocks folder.",
    copied: "Copied!",
    copy: "Copy",
    statBlocks: "ready blocks & pages",
    statCore: "core",
    statExtras: "extras",
    statPages: "full pages",
    statCategories: "organised categories",
    statCategoriesSub: "data to complete pages",
    statThemes: "complete themes",
    statThemesSub: "3 Figma designs + warm & dark",
    statLanguages: "Arabic RTL & English LTR",
    statLanguagesSub: "instant switch, no reload",
    freeBadge: "Free · MIT",
    proBadge: "Pro · preview",
    testBadge: "Free for testing",
    testOpen: "Open locally for testing — source is not published on public GitHub",
    proLocked: "Locked preview — no install command",
    catalogTitle: "Catalog",
    catalogSub:
      "A complete live preview of every component — try it here, switch theme or language and watch it change.",
    all: "All",
    tierAll: "All",
    tierFree: "Free",
    tierPro: "Pro",
    tierTest: "Free for testing",
    filterPlaceholder: "Filter by name or tag…",
    results: (n: number) => `${formatNumber(n)} items`,
    categories: "Categories",
    tierLabel: "Tier",
    clearAll: "Clear all filters",
    livePreview: "Live preview",
    featured: "Featured",
    docs: "Docs",
    openDocs: "Open docs and full preview",
    docsLoading: "Loading docs…",
    catalogLoading: "Loading components…",
    emptyTitle: "No matches",
    emptySub: "Try another word, or clear the filter.",
    clearFilter: "Clear filter",
    comingTitle: "Components are on their way",
    comingSub: "The shell is ready — the first catalog blocks land here soon.",
    palettePlaceholder: "Search and jump to a component…",
    paletteEmpty: "No component with that name.",
    paletteHint: "to jump · Esc to close",
    themesTitle: "Five themes, genuinely different personalities",
    themesSub:
      "Not a colour swap: each theme has its own type, geometry, density and borders. Pick one and the whole site and catalog change instantly.",
    activeTheme: "Current theme",
    applyTheme: "Apply theme",
    creditTitle: "Source & licence",
    creditBody:
      "The three designs are applied from free Figma templates licensed CC BY 4.0: Design System by Husnul Fajri Suhadi (the base: Manrope, 7 brand colours × 3 corner shapes), Karoon by interfacelogic Studio (RTL rules), and Counter by DjectStudio (warm calm). Exact token values are not published in the Figma files, so values here are faithful reconstructions from the published modes, fonts and descriptions — no copied assets, no claim of literal token extraction.",
    setupTitle: "Start in three steps",
    setupSteps: [
      ["Initialise", "The init command writes the five themes' CSS and config."],
      ["Copy a block", "The add command copies the component source into your project."],
      ["You own the code", "Edit it and wire your data — no library, no vendor lock-in."],
    ] as Array<[string, string]>,
    footerTagline: "Connected back-office blocks, Arabic first.",
    footerRights: "GridUI — the code you copy is yours.",
    customize: "Customise the preview",
    kitModes: "Figma Kit modes",
    kitBrand: "Brand colour",
    kitShape: "Corner shape",
    brandNames: {
      blue: "Blue", indigo: "Indigo", violet: "Violet", green: "Green",
      teal: "Teal", orange: "Orange", rose: "Rose",
    } as Record<KitBrand, string>,
    shapeNames: {
      rounded: "Rounded", sharp: "Sharp", pill: "Pill",
    } as Record<KitShape, string>,
    themeNames: {
      "figma-kit": "Figma Kit",
      "figma-karoon": "Karoon",
      "figma-counter": "Counter",
      warm: "Warm",
      dark: "Dark",
    } as Record<ThemeName, string>,
    themeDesc: {
      "figma-kit": "The Husnul base: Manrope, clear borders, 7 brands × 3 shapes.",
      "figma-karoon": "RTL-native: Noto Sans Arabic, deep blue, compact density.",
      "figma-counter": "Warm calm: ink + one orange, mono numerals, soft cards.",
      warm: "GridUI's original identity: warm paper, emerald, gold.",
      dark: "Warm dark with glowing emerald — easy on the eyes at night.",
    } as Record<ThemeName, string>,
  },
} as const;

type Copy = (typeof t)["ar"] | (typeof t)["en"];

const THEME_SWATCH: Record<ThemeName, [string, string]> = {
  "figma-kit": ["#2563eb", "#ffffff"],
  "figma-karoon": ["#1e40af", "#dbeafe"],
  "figma-counter": ["#1c1917", "#fdeadd"],
  warm: ["#0b5d4e", "#faf7f2"],
  dark: ["#2fbf9b", "#0d1411"],
};

const KIT_BRAND_SWATCH: Record<KitBrand, string> = {
  blue: "#2563eb", indigo: "#4f46e5", violet: "#7c3aed", green: "#15803d",
  teal: "#0f766e", orange: "#c2410c", rose: "#be123c",
};

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function Logo({ size = 30 }: { size?: number }) {
  const cell = size / 2 - 1.5;
  return (
    <span
      aria-hidden
      className="grid shrink-0 grid-cols-2 gap-[3px]"
      style={{ width: size, height: size }}
    >
      <span className="bg-primary" style={{ width: cell, height: cell, borderRadius: 4 }} />
      <span className="bg-gold" style={{ width: cell, height: cell, borderRadius: 4 }} />
      <span className="bg-action" style={{ width: cell, height: cell, borderRadius: 4 }} />
      <span className="bg-ink" style={{ width: cell, height: cell, borderRadius: 4 }} />
    </span>
  );
}

function CopyButton({
  text,
  label,
  copiedLabel,
  className,
  iconOnly = false,
}: {
  text: string;
  label: string;
  copiedLabel: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={`${label}: ${text}`}
      title={`${label}: ${text}`}
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }
      }}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold transition-colors",
        className,
      )}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
      {!iconOnly && (copied ? copiedLabel : label)}
    </button>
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

/** Compact theme customiser: kit brand/shape modes live next to the
 *  catalog they restyle, not in a separate hero panel. */
function CustomizeStrip({
  copy,
  theme,
  kitBrand,
  setKitBrand,
  kitShape,
  setKitShape,
}: {
  copy: Copy;
  theme: ThemeName;
  kitBrand: KitBrand;
  setKitBrand: (b: KitBrand) => void;
  kitShape: KitShape;
  setKitShape: (s: KitShape) => void;
}) {
  if (theme !== "figma-kit") {
    return (
      <div className="r-lg flex items-center gap-2.5 border border-line bg-surface px-3.5 py-2.5">
        <Palette size={15} className="shrink-0 text-primary" />
        <p className="text-[13px] leading-relaxed">
          <strong className="font-bold">{copy.themeNames[theme]}</strong>
          <span className="text-muted"> — {copy.themeDesc[theme]}</span>
        </p>
      </div>
    );
  }
  return (
    <div
      className="r-lg border border-line bg-surface px-3.5 py-2.5"
      role="group"
      aria-label={copy.kitModes}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <span className="flex items-center gap-1.5 text-[13px] font-bold">
          <Palette size={15} className="text-primary" />
          {copy.themeNames["figma-kit"]}
        </span>
        <div className="flex items-center gap-1" role="group" aria-label={copy.kitBrand}>
          {KIT_BRANDS.map((brand) => (
            <button
              key={brand}
              type="button"
              title={copy.brandNames[brand]}
              aria-label={`${copy.kitBrand}: ${copy.brandNames[brand]}`}
              aria-pressed={kitBrand === brand}
              onClick={() => setKitBrand(brand)}
              className={cn(
                "flex h-8 w-7 items-center justify-center rounded-full transition-transform hover:scale-110",
                kitBrand === brand && "ring-2 ring-primary ring-offset-2 ring-offset-surface",
              )}
            >
              <span
                aria-hidden
                className="rounded-full border border-line"
                style={{ background: KIT_BRAND_SWATCH[brand], width: 16, height: 16 }}
              />
            </button>
          ))}
        </div>
        <div
          className="r-md ms-auto flex items-center gap-0.5 border border-line bg-surface-2 p-0.5"
          role="group"
          aria-label={copy.kitShape}
        >
          {KIT_SHAPES.map((shape) => (
            <button
              key={shape}
              type="button"
              aria-pressed={kitShape === shape}
              onClick={() => setKitShape(shape)}
              className={cn(
                "r-sm min-h-8 px-2.5 text-[13px] font-semibold transition-colors",
                kitShape === shape
                  ? "bg-primary text-primary-ink shadow-card"
                  : "text-muted hover:text-ink",
              )}
            >
              {copy.shapeNames[shape]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

function stored<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = window.localStorage.getItem(key) as T | null;
    return value && allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function fromUrl<T extends string>(param: string, allowed: readonly T[]): T | null {
  const value = new URLSearchParams(window.location.search).get(param);
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

type TierFilter = "all" | "free" | "pro" | "test";

export function DemoShell({ catalog }: { catalog: Catalog | null }) {
  // `catalog` is null while its lazy chunk loads (see App.tsx); the
  // shell (hero, themes, locale, search) renders immediately.
  const items = catalog?.items ?? [];
  const categories = catalog?.categories ?? [];
  const [locale, setLocale] = useState<Locale>(
    () => fromUrl("lang", ["ar", "en"] as const) ?? stored("gridui-locale", ["ar", "en"] as const, "ar"),
  );
  const [theme, setTheme] = useState<ThemeName>(
    () => fromUrl("theme", THEMES) ?? stored("gridui-theme", THEMES, "figma-kit"),
  );
  const [kitBrand, setKitBrand] = useState<KitBrand>(
    () => fromUrl("brand", KIT_BRANDS) ?? stored("gridui-kit-brand", KIT_BRANDS, "blue"),
  );
  const [kitShape, setKitShape] = useState<KitShape>(
    () => fromUrl("shape", KIT_SHAPES) ?? stored("gridui-kit-shape", KIT_SHAPES, "rounded"),
  );
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [query, setQuery] = useState("");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));

  const dir = locale === "ar" ? "rtl" : "ltr";
  const copy = t[locale];

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    root.dataset.theme = theme;
    root.dataset.brand = kitBrand;
    root.dataset.shape = kitShape;
    const pageTitles: Record<Route["name"], string> = {
      home: copy.navHome,
      catalog: copy.navComponents,
      component: items.find((i) => route.name === "component" && i.id === route.id)?.title[locale] ?? copy.navComponents,
      pages: copy.navPages,
      themes: copy.navThemes,
      docs: copy.navDocs,
      pricing: copy.navPricing,
      "not-found": copy.notFoundTitle,
    };
    document.title =
      route.name === "home"
        ? locale === "ar"
          ? "GridUI — مكوّنات React بالعربي، جاهزة للنسخ"
          : "GridUI — Copy-in React components, Arabic RTL built in"
        : `${pageTitles[route.name]} — GridUI`;
    try {
      window.localStorage.setItem("gridui-locale", locale);
      window.localStorage.setItem("gridui-theme", theme);
      window.localStorage.setItem("gridui-kit-brand", kitBrand);
      window.localStorage.setItem("gridui-kit-shape", kitShape);
    } catch {
      /* private mode — shell still works */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, dir, theme, kitBrand, kitShape, route, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Hash routing (see router.ts): #/, #/catalog, #/components/<id>,
  // #/pages, #/themes, #/docs, #/pricing. Legacy single-page hashes
  // (#docs/<id>, #catalog, #theme-gallery, #setup…) are canonicalised
  // in place, so old shared links land on the new pages and the
  // browser back button keeps working.
  useEffect(() => {
    const syncFromHash = () => {
      const next = parseRoute(window.location.hash);
      const canonical = canonicalHash(next);
      if (canonical && window.location.hash !== canonical) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}${canonical}`,
        );
      }
      setRoute(next);
      setMenuOpen(false);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  // Each page starts at the top.
  const currentRouteKey = routeKey(route);
  useEffect(() => {
    try {
      window.scrollTo({ top: 0 });
    } catch {
      /* jsdom / embedded webviews without scrollTo */
    }
  }, [currentRouteKey]);

  const navigate = useCallback((href: string) => {
    setMenuOpen(false);
    setPaletteOpen(false);
    setRoute(parseRoute(href));
    if (window.location.hash !== href) window.location.hash = href;
  }, []);

  const openComponent = useCallback(
    (id: string) => navigate(ROUTES.component(id)),
    [navigate],
  );

  const matches = useCallback((item: Catalog["items"][number], q: string) => {
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    return [item.id, item.title.ar, item.title.en, item.description.ar, item.description.en, ...(item.tags ?? [])]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  }, []);

  const visibleItems = useMemo(
    () =>
      items
        .filter(
          (item) =>
            (activeCategory === "all" || item.categoryId === activeCategory) &&
            (tierFilter === "all" || item.tier === tierFilter) &&
            matches(item, query),
        )
        .sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false)),
    [items, activeCategory, tierFilter, query, matches],
  );

  const countFor = (categoryId: string) =>
    items.filter((item) => item.categoryId === categoryId).length;

  /** Search (⌘K) goes straight to the component's own page. */
  const jumpTo = useCallback(
    (id: string) => {
      setPaletteOpen(false);
      openComponent(id);
    },
    [openComponent],
  );

  const counts = catalog?.counts;
  const blockTotal = counts ? counts.core + counts.extras + counts.pages : items.length;
  const stats: Array<{ value: string; label: string; sub?: string }> = [
    {
      value: formatNumber(blockTotal),
      label: copy.statBlocks,
      sub: counts
        ? `${formatNumber(counts.core)} ${copy.statCore} · ${formatNumber(counts.extras)} ${copy.statExtras} · ${formatNumber(counts.pages)} ${copy.statPages}`
        : undefined,
    },
    { value: formatNumber(categories.length), label: copy.statCategories, sub: copy.statCategoriesSub },
    { value: formatNumber(THEMES.length), label: copy.statThemes, sub: copy.statThemesSub },
    { value: "2", label: copy.statLanguages, sub: copy.statLanguagesSub },
  ];

  const hasFilters = activeCategory !== "all" || tierFilter !== "all" || query.trim() !== "";
  const clearFilters = () => {
    setQuery("");
    setActiveCategory("all");
    setTierFilter("all");
  };

  const componentItem =
    route.name === "component" ? items.find((item) => item.id === route.id) : undefined;
  const pageItems = items.filter((item) => item.categoryId === "pages");
  const proItems = items.filter((item) => item.tier === "pro" || item.tier === "test");
  const localTestMode = items.some((item) => item.tier === "test");
  const featuredItems = items.filter((item) => item.featured).slice(0, 4);
  const ForwardIcon = dir === "rtl" ? ArrowLeft : ArrowRight;

  const navLinks: Array<{ href: string; label: string; icon: typeof Home; active: boolean }> = [
    { href: ROUTES.home, label: copy.navHome, icon: Home, active: route.name === "home" },
    {
      href: ROUTES.catalog,
      label: copy.navComponents,
      icon: LayoutGrid,
      active: route.name === "catalog" || route.name === "component",
    },
    { href: ROUTES.pages, label: copy.navPages, icon: FileStack, active: route.name === "pages" },
    { href: ROUTES.themes, label: copy.navThemes, icon: Palette, active: route.name === "themes" },
    { href: ROUTES.docs, label: copy.navDocs, icon: BookOpen, active: route.name === "docs" },
    { href: ROUTES.pricing, label: copy.navPricing, icon: Crown, active: route.name === "pricing" },
  ];

  /** One catalog card — shared by home (featured), catalog and pages. */
  const renderCard = (item: CatalogItem) => {
    const tags = (item.tags ?? []).filter((tag) => tag !== item.id && tag !== item.tier);
    return (
      <article
        key={item.id}
        id={`catalog-${item.id}`}
        className={cn(
          "gui-catalog-card r-xl min-w-0 scroll-mt-20 border border-line bg-surface",
          item.span === "full" && "md:col-span-2",
        )}
      >
        <header className="px-4 pb-3 pt-3.5">
          <div className="flex items-center gap-2">
            <h3 className="min-w-0 flex-1 truncate text-[15px] font-semibold leading-6">
              <a
                href={ROUTES.component(item.id)}
                className="block max-w-full truncate transition-colors hover:text-primary"
                title={item.title[locale]}
              >
                {item.title[locale]}
              </a>
            </h3>
            {item.featured && (
              <span className="r-sm inline-flex shrink-0 items-center gap-1 bg-gold-soft px-1.5 py-0.5 text-[11px] font-bold leading-4 text-ink">
                <Sparkles size={11} className="text-gold" aria-hidden />
                {copy.featured}
              </span>
            )}
            <TierBadge tier={item.tier} copy={copy} />
            <a
              href={ROUTES.component(item.id)}
              aria-label={`${copy.docs}: ${item.title[locale]}`}
              className="r-sm inline-flex h-8 shrink-0 items-center gap-1 border border-line px-2 text-[12.5px] font-semibold text-muted transition-colors hover:border-primary hover:text-primary"
            >
              <BookOpen size={13} />
              {copy.docs}
            </a>
          </div>
          <p className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-muted">
            {item.description[locale]}
          </p>
          {tags.length > 0 && (
            <ul className="mt-2 flex flex-wrap items-center gap-1">
              {tags.slice(0, 4).map((tag) => (
                <li
                  key={tag}
                  className="r-sm bg-surface-2 px-1.5 py-0.5 text-[11.5px] font-medium leading-4 text-muted"
                  title={tag}
                >
                  {variantLabel(locale, tag)}
                </li>
              ))}
              {tags.length > 4 && (
                <li className="px-1 text-[11.5px] font-medium text-muted">
                  +{formatNumber(tags.length - 4)}
                </li>
              )}
            </ul>
          )}
        </header>

        {/* Complete live preview at natural height — never height-capped
            or faded out. Wide internals scroll sideways, not clip. */}
        <div
          aria-label={`${copy.livePreview}: ${item.title[locale]}`}
          className="dot-grid overflow-x-auto border-t border-line bg-paper px-4 py-4 sm:px-5"
        >
          <div className="min-w-0">{item.render({ locale, dir, theme })}</div>
        </div>

        <footer className="flex items-center gap-2 border-t border-line px-4 py-2.5">
          {item.installCommand ? (
            <span dir="ltr" className="flex min-w-0 flex-1 items-center gap-2">
              <code className="r-sm min-w-0 flex-1 truncate bg-surface-2 px-2 py-1 font-mono text-[12px] text-muted">
                <span className="font-semibold text-gold">$ </span>
                {item.installCommand}
              </code>
              <CopyButton
                text={item.installCommand}
                label={copy.copy}
                copiedLabel={copy.copied}
                iconOnly
                className="r-sm h-8 w-8 justify-center border border-line text-muted hover:border-primary hover:text-primary"
              />
            </span>
          ) : (
            <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate text-[13px] font-medium text-muted">
              {item.tier === "test" ? <Sparkles size={13} className="shrink-0 text-gold" aria-hidden /> : <Lock size={13} className="shrink-0" aria-hidden />}
              {item.tier === "test" ? copy.testOpen : copy.proLocked}
            </span>
          )}
        </footer>
      </article>
    );
  };

  return (
    <div className="gui-demo min-h-screen bg-paper text-ink">
      {/* ---------- Header ---------- */}
      <header className="gui-shell-header glass sticky top-0 z-40 border-b border-line">
        <div className="mx-auto flex h-[52px] max-w-[1200px] items-center gap-2 px-4 sm:gap-3 sm:px-6">
          <a href={ROUTES.home} className="flex shrink-0 items-center gap-2" aria-label="GridUI">
            <Logo size={24} />
            <span className="hidden text-[16px] font-bold tracking-tight min-[430px]:inline" dir="ltr">
              Grid<span className="text-primary">UI</span>
            </span>
          </a>

          <nav
            aria-label={copy.menu}
            className="ms-1 hidden items-center gap-0.5 text-sm font-medium text-muted lg:flex"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                className={cn(
                  "r-sm whitespace-nowrap px-2.5 py-1.5 transition-colors hover:bg-surface-2 hover:text-ink",
                  link.active && "bg-primary-soft font-bold text-primary hover:bg-primary-soft hover:text-primary",
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? copy.closeMenu : copy.openMenu}
              className="r-md flex h-9 w-9 items-center justify-center border border-line bg-surface transition-colors hover:border-primary lg:hidden"
            >
              {menuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label={copy.search}
              className="r-md flex h-9 items-center gap-2 border border-line bg-surface px-2.5 text-sm text-muted transition-colors hover:border-primary hover:text-ink sm:w-56 sm:px-3"
            >
              <Search size={16} className="shrink-0" />
              <span className="hidden flex-1 truncate text-start sm:inline">{copy.search}</span>
              <kbd
                dir="ltr"
                className="r-sm hidden shrink-0 border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted md:inline"
              >
                ⌘K
              </kbd>
            </button>

            <div
              id="themes"
              role="group"
              aria-label={copy.navThemes}
              className="r-md flex items-center gap-0.5 border border-line bg-surface p-0.5"
            >
              {THEMES.map((name) => (
                <button
                  key={name}
                  type="button"
                  title={`${copy.themeNames[name]} — ${copy.themeDesc[name]}`}
                  aria-label={copy.themeNames[name]}
                  aria-pressed={theme === name}
                  onClick={() => setTheme(name)}
                  className={cn(
                    "flex h-8 w-7 items-center justify-center rounded-full transition-transform hover:scale-110",
                    theme === name && "ring-2 ring-primary ring-offset-1 ring-offset-surface",
                  )}
                >
                  <span
                    aria-hidden
                    className="rounded-full border border-line"
                    style={{
                      background: `linear-gradient(135deg, ${THEME_SWATCH[name][0]} 50%, ${THEME_SWATCH[name][1]} 50%)`,
                      width: 15,
                      height: 15,
                    }}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
              className="r-md flex h-9 items-center gap-1.5 border border-line bg-surface px-2.5 text-sm font-semibold transition-colors hover:border-primary sm:px-3"
              aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            >
              <Languages size={16} className="text-primary" />
              {locale === "ar" ? "EN" : "عربي"}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        {menuOpen && (
          <nav
            id="mobile-nav"
            aria-label={copy.menu}
            className="border-t border-line bg-surface px-4 py-2 lg:hidden"
          >
            <ul className="grid grid-cols-2 gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={link.active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "r-md flex min-h-11 items-center gap-2 px-3 text-sm font-semibold transition-colors",
                      link.active
                        ? "bg-primary-soft text-primary"
                        : "text-muted hover:bg-surface-2 hover:text-ink",
                    )}
                  >
                    <link.icon size={16} className="shrink-0" aria-hidden />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main id="top">
        {route.name === "component" ? (
          componentItem ? (
            <Suspense
              fallback={
                <p className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-muted sm:px-6">
                  {copy.docsLoading}
                </p>
              }
            >
              <ItemDocs
                key={componentItem.id}
                item={componentItem}
                category={categories.find((c) => c.id === componentItem.categoryId)}
                items={items}
                locale={locale}
                dir={dir}
                theme={theme}
                onBack={() =>
                  navigate(componentItem.categoryId === "pages" ? ROUTES.pages : ROUTES.catalog)
                }
                backLabel={componentItem.categoryId === "pages" ? copy.navPages : undefined}
                onOpen={openComponent}
              />
            </Suspense>
          ) : catalog === null ? (
            <p
              className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-muted sm:px-6"
              role="status"
            >
              {copy.loadingPage}
            </p>
          ) : (
            <>            {/* ---------- Not found ---------- */}
            <section className="mx-auto max-w-[1200px] px-4 py-16 text-center sm:px-6">
              <SearchX size={36} className="mx-auto text-muted" aria-hidden />
              <h1 className="mt-4 text-[22px] font-bold tracking-tight">{copy.notFoundTitle}</h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                {copy.componentNotFound}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={ROUTES.home}
                  className="r-md inline-flex h-10 items-center gap-1.5 bg-action px-4 text-sm font-semibold text-action-ink transition-transform hover:-translate-y-0.5"
                >
                  <Home size={15} />
                  {copy.backHome}
                </a>
                <a
                  href={ROUTES.catalog}
                  className="r-md inline-flex h-10 items-center gap-1.5 border border-line bg-surface px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  {copy.viewCatalog}
                </a>
              </div>
            </section>
            </>
          )
        ) : route.name === "home" ? (
          <>
            {/* ---------- Home hero ---------- */}
            <section className="gui-hero hero-glow border-b border-line">
              <div className="mx-auto max-w-[1200px] px-4 pb-6 pt-7 sm:px-6 sm:pt-9">
                <div className="grid items-end gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0 max-w-xl">
                    <p className="gui-hero-badge r-md inline-flex max-w-full items-center gap-1.5 border border-line bg-surface px-2.5 py-1 text-[12.5px] font-semibold">
                      <Sparkles size={13} className="shrink-0 text-gold" />
                      <span className="min-w-0 truncate">{copy.heroBadge}</span>
                    </p>
                    <h1 className="gui-hero-title mt-3 text-[25px] font-bold leading-[1.35] tracking-tight sm:text-[32px]">
                      {copy.heroTitleA}{" "}
                      <span className="gui-hero-accent">{copy.heroTitleB}</span>
                    </h1>
                    <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
                      {copy.heroSub}
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] font-medium text-muted">
                      {copy.heroFeatures.map((feature) => (
                        <li key={feature} className="flex items-center gap-1">
                          <Check size={13} className="shrink-0 text-primary" aria-hidden />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={ROUTES.catalog}
                        className="gui-hero-cta r-md inline-flex h-10 items-center justify-center gap-1.5 bg-action px-4 text-sm font-semibold text-action-ink transition-transform hover:-translate-y-0.5"
                      >
                        {copy.ctaBrowse}
                        <ForwardIcon size={15} />
                      </a>
                      <div
                        dir="ltr"
                        className="gui-code r-md flex h-10 scroll-mt-24 items-center gap-2 px-3"
                      >
                        <span className="font-mono text-sm font-semibold text-gold">$</span>
                        <code className="whitespace-nowrap font-mono text-[13px] font-medium">
                          {SETUP_COMMAND}
                        </code>
                        <CopyButton
                          text={SETUP_COMMAND}
                          label={copy.copy}
                          copiedLabel={copy.copied}
                          className="r-sm bg-white/10 px-2 py-0.5 text-[12.5px] text-white hover:bg-white/20"
                        />
                      </div>
                    </div>
                    <p className="mt-2 text-[13px] text-muted">{copy.setupHint}</p>
                  </div>
                </div>

                <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 lg:grid-cols-4">
                  {stats.map((stat) => (
                    <div key={stat.label} className="min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <dd className="gui-stat-value text-[17px] font-bold leading-none">{stat.value}</dd>
                        <dt className="truncate text-[13px] font-medium">{stat.label}</dt>
                      </div>
                      {stat.sub && <dd className="mt-1 text-[12.5px] leading-snug text-muted">{stat.sub}</dd>}
                    </div>
                  ))}
                </dl>

                <div className="mt-4">
                  <CustomizeStrip
                    copy={copy}
                    theme={theme}
                    kitBrand={kitBrand}
                    setKitBrand={setKitBrand}
                    kitShape={kitShape}
                    setKitShape={setKitShape}
                  />
                </div>
              </div>
            </section>

            {/* ---------- Home: featured + explore ---------- */}
            <section className="mx-auto max-w-[1200px] px-4 pb-4 pt-8 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[22px] font-bold tracking-tight">{copy.featuredTitle}</h2>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{copy.featuredSub}</p>
                </div>
                <a
                  href={ROUTES.catalog}
                  className="r-md inline-flex h-10 shrink-0 items-center gap-1.5 border border-line bg-surface px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  {copy.viewCatalog}
                  <ForwardIcon size={15} />
                </a>
              </div>
              {catalog === null ? (
                <p className="py-10 text-center text-sm text-muted" role="status">
                  {copy.catalogLoading}
                </p>
              ) : (
                <div className="mt-4 grid grid-flow-dense items-start gap-4 md:grid-cols-2">
                  {featuredItems.map(renderCard)}
                </div>
              )}
            </section>

            <section className="mx-auto max-w-[1200px] px-4 pb-14 pt-6 sm:px-6">
              <h2 className="text-[22px] font-bold tracking-tight">{copy.exploreTitle}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {[ROUTES.catalog, ROUTES.pages, ROUTES.themes, ROUTES.docs, ROUTES.pricing].map(
                  (href, i) => (
                    <a
                      key={href}
                      href={href}
                      className="r-xl group border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-primary/60"
                    >
                      <span className="flex items-center justify-between gap-2 text-[15px] font-bold">
                        {copy.explore[i][0]}
                        <ForwardIcon
                          size={15}
                          className="shrink-0 text-primary transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5"
                        />
                      </span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-muted">
                        {copy.explore[i][1]}
                      </span>
                    </a>
                  ),
                )}
              </div>
            </section>
          </>
        ) : route.name === "catalog" ? (
          <>
            <div className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6">
              <CustomizeStrip
                copy={copy}
                theme={theme}
                kitBrand={kitBrand}
                setKitBrand={setKitBrand}
                kitShape={kitShape}
                setKitShape={setKitShape}
              />
            </div>
            {/* ---------- Catalog ---------- */}
            <section id="catalog" className="mx-auto max-w-[1200px] scroll-mt-14 px-4 pb-16 pt-8 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                  <h1 className="text-[22px] font-bold tracking-tight">{copy.catalogTitle}</h1>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{copy.catalogSub}</p>
                </div>
                <label className="r-md flex h-10 w-full max-w-sm items-center gap-2 border border-line bg-surface px-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25">
                  <Search size={16} className="shrink-0 text-muted" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={copy.filterPlaceholder}
                    aria-label={copy.filterPlaceholder}
                    className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label={copy.clearFilter}
                      className="shrink-0 text-muted transition-colors hover:text-ink"
                    >
                      <X size={15} />
                    </button>
                  )}
                </label>
              </div>

              <div className="mt-5 grid gap-6 lg:grid-cols-[196px_minmax(0,1fr)]">
                {/* Filters: sidebar on desktop, chip row on mobile */}
                <aside className="min-w-0 lg:sticky lg:top-[68px] lg:self-start">
                  <p className="mb-2 hidden text-[12.5px] font-semibold text-muted lg:block">
                    {copy.categories}
                  </p>
                  <nav
                    aria-label={copy.categories}
                    className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0"
                  >
                    {[{ id: "all", label: copy.all, count: items.length },
                      ...categories.map((c) => ({ id: c.id, label: c.label[locale], count: countFor(c.id) })),
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={activeCategory === cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={cn(
                          "r-md flex min-h-9 shrink-0 items-center gap-2 border px-3 py-1.5 text-sm transition-colors lg:w-full lg:border-transparent lg:px-2.5",
                          activeCategory === cat.id
                            ? "border-primary bg-primary-soft font-semibold text-primary"
                            : "border-line bg-surface text-muted hover:text-ink lg:bg-transparent lg:hover:bg-surface-2",
                        )}
                      >
                        <span className="min-w-0 flex-1 truncate text-start">{cat.label}</span>
                        <span className="text-[12px] font-medium text-muted">
                          {formatNumber(cat.count)}
                        </span>
                      </button>
                    ))}
                  </nav>

                  <p className="mb-2 mt-5 hidden text-[12.5px] font-semibold text-muted lg:block">
                    {copy.tierLabel}
                  </p>
                  <div
                    className="r-md mt-3 inline-flex items-center gap-0.5 border border-line bg-surface p-0.5 lg:mt-0 lg:grid lg:w-full lg:grid-cols-3"
                    role="group"
                    aria-label={copy.tierLabel}
                  >
                    {([
                      ["all", copy.tierAll],
                      ["free", copy.tierFree],
                      ...(localTestMode
                        ? [["test", copy.tierTest] as [TierFilter, string]]
                        : [["pro", copy.tierPro] as [TierFilter, string]]),
                    ] as Array<[TierFilter, string]>).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={tierFilter === value}
                        onClick={() => setTierFilter(value)}
                        className={cn(
                          "r-sm min-h-8 px-3 text-[13px] font-semibold transition-colors lg:px-1",
                          tierFilter === value
                            ? "bg-primary text-primary-ink"
                            : "text-muted hover:text-ink",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </aside>

                <div className="min-w-0">
                  <div className="flex min-h-8 flex-wrap items-center gap-3">
                    {catalog && (
                      <p className="text-sm font-medium text-muted" aria-live="polite">
                        {copy.results(visibleItems.length)}
                      </p>
                    )}
                    {hasFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="r-sm inline-flex items-center gap-1 px-1.5 py-1 text-[13px] font-semibold text-primary transition-colors hover:bg-primary-soft"
                      >
                        <X size={13} aria-hidden />
                        {copy.clearAll}
                      </button>
                    )}
                  </div>

                  {catalog === null ? (
                    <div className="mt-3 grid items-start gap-4 md:grid-cols-2" role="status" aria-label={copy.catalogLoading}>
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="r-xl animate-pulse border border-line bg-surface p-4">
                          <div className="h-4 w-1/3 rounded bg-surface-2" />
                          <div className="mt-2.5 h-3.5 w-2/3 rounded bg-surface-2" />
                          <div className="mt-4 h-44 rounded-[12px] bg-surface-2" />
                        </div>
                      ))}
                    </div>
                  ) : items.length === 0 ? (
                    <div className="r-xl mt-3 border border-dashed border-line bg-surface px-6 py-12 text-center">
                      <Blocks size={30} className="mx-auto text-primary" />
                      <h3 className="mt-3 font-bold">{copy.comingTitle}</h3>
                      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{copy.comingSub}</p>
                    </div>
                  ) : visibleItems.length === 0 ? (
                    <div className="r-xl mt-3 border border-dashed border-line bg-surface px-6 py-12 text-center">
                      <SearchX size={30} className="mx-auto text-muted" />
                      <h3 className="mt-3 font-bold">{copy.emptyTitle}</h3>
                      <p className="mt-1 text-sm text-muted">{copy.emptySub}</p>
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="r-md mt-4 inline-flex h-10 items-center bg-primary px-4 text-sm font-semibold text-primary-ink transition-transform hover:-translate-y-0.5"
                      >
                        {copy.clearFilter}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 grid grid-flow-dense items-start gap-4 md:grid-cols-2">
                      {visibleItems.map(renderCard)}
                    </div>
                  )}
                </div>
              </div>
            </section>

          </>
        ) : route.name === "pages" ? (
          <>            {/* ---------- Full pages (Pro) ---------- */}
            <section className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                  <h1 className="flex flex-wrap items-center gap-2.5 text-[22px] font-bold tracking-tight">
                    {copy.pagesTitle}
                    <TierBadge tier="pro" copy={copy} />
                  </h1>
                  <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">{localTestMode ? (locale === "ar" ? "كل الصفحات الكاملة مفتوحة هنا مجانًا للاختبار المحلي. دي نسخة اختبار على جهازك فقط؛ كود Pro مش منشور على GitHub العام ولا داخل النسخة المجانية." : "Every full page is open here free for local testing. This is a test copy on your machine only; Pro source is not published on public GitHub or included in the free package.") : copy.pagesSub}</p>
                </div>
                <a
                  href={ROUTES.pricing}
                  className="r-md inline-flex h-10 shrink-0 items-center gap-1.5 border border-line bg-surface px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  <Crown size={15} className="text-gold" />
                  {copy.pagesCta}
                </a>
              </div>
              {catalog === null ? (
                <p className="py-10 text-center text-sm text-muted" role="status">
                  {copy.catalogLoading}
                </p>
              ) : (
                <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
                  {pageItems.map(renderCard)}
                </div>
              )}
            </section>
          </>
        ) : route.name === "themes" ? (
          <>            {/* ---------- Themes gallery + credit ---------- */}
            <section className="border-b border-line bg-surface">
              <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
                <h1 className="text-[22px] font-bold tracking-tight">{copy.themesTitle}</h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{copy.themesSub}</p>
                <div className="mt-4">
                  <CustomizeStrip
                    copy={copy}
                    theme={theme}
                    kitBrand={kitBrand}
                    setKitBrand={setKitBrand}
                    kitShape={kitShape}
                    setKitShape={setKitShape}
                  />
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {THEMES.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setTheme(name)}
                      aria-pressed={theme === name}
                      aria-label={`${copy.applyTheme}: ${copy.themeNames[name]}`}
                      className={cn(
                        "r-xl group border bg-paper p-3 text-start transition-all hover:-translate-y-0.5",
                        theme === name
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-line hover:border-primary/50",
                      )}
                    >
                      <span
                        aria-hidden
                        className="flex h-14 flex-col justify-between rounded-[10px] border border-line p-2.5"
                        style={{
                          background: THEME_SWATCH[name][1],
                          borderRadius:
                            name === "figma-counter" ? 20 : name === "figma-karoon" ? 8 : 12,
                        }}
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="h-2.5 w-10 rounded-full" style={{ background: THEME_SWATCH[name][0] }} />
                          <span className="h-2.5 w-6 rounded-full bg-black/15" />
                        </span>
                        <span className="flex items-center justify-between">
                          <span
                            className="px-2.5 py-1 text-[11px] font-bold text-white"
                            style={{
                              background: THEME_SWATCH[name][0],
                              borderRadius: name === "figma-counter" ? 999 : 7,
                            }}
                          >
                            Aa
                          </span>
                          <span
                            className="h-5 w-5 rounded-full border border-black/10"
                            style={{
                              background: `linear-gradient(135deg, ${THEME_SWATCH[name][0]} 50%, ${THEME_SWATCH[name][1]} 50%)`,
                            }}
                          />
                        </span>
                      </span>
                      <span className="mt-2.5 flex items-center gap-2 text-sm font-semibold">
                        {copy.themeNames[name]}
                        {theme === name && (
                          <span className="r-sm inline-flex items-center gap-1 bg-primary-soft px-1.5 py-0.5 text-[11px] font-bold text-primary">
                            <Check size={11} aria-hidden />
                            {copy.activeTheme}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">
                        {copy.themeDesc[name]}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="r-lg mt-5 border border-line bg-paper px-4 py-3">
                  <h3 className="text-[13px] font-bold">{copy.creditTitle} · CC BY 4.0</h3>
                  <p className="mt-1 max-w-4xl text-[13px] leading-relaxed text-muted">
                    {copy.creditBody}
                  </p>
                </div>
              </div>
            </section>

          </>
        ) : route.name === "docs" ? (
          <>            {/* ---------- Docs ---------- */}
            <section className="border-b border-line bg-surface">
              <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
                <h1 className="text-[22px] font-bold tracking-tight">{copy.docsTitle}</h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{copy.docsSub}</p>
                <div dir="ltr" className="gui-code r-md mt-4 flex h-10 w-fit max-w-full items-center gap-2 px-3">
                  <span className="font-mono text-sm font-semibold text-gold">$</span>
                  <code className="whitespace-nowrap font-mono text-[13px] font-medium">
                    {SETUP_COMMAND}
                  </code>
                  <CopyButton
                    text={SETUP_COMMAND}
                    label={copy.copy}
                    copiedLabel={copy.copied}
                    className="r-sm bg-white/10 px-2 py-0.5 text-[12.5px] text-white hover:bg-white/20"
                  />
                </div>
              </div>
            </section>
            {/* ---------- Setup steps ---------- */}
            <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
              <h2 className="text-[22px] font-bold tracking-tight">{copy.setupTitle}</h2>
              <ol className="mt-5 grid gap-3 md:grid-cols-3">
                {copy.setupSteps.map(([title, body], i) => (
                  <li key={title} className="r-xl border border-line bg-surface p-4">
                    <span className="r-md flex h-8 w-8 items-center justify-center bg-primary-soft text-sm font-bold text-primary">
                      {formatNumber(i + 1)}
                    </span>
                    <h3 className="mt-2.5 text-[15px] font-semibold">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                    {i === 0 && (
                      <p dir="ltr" className="mt-3 truncate font-mono text-[12.5px] text-muted">
                        $ {SETUP_COMMAND}
                      </p>
                    )}
                    {i === 1 && (
                      <p dir="ltr" className="mt-3 truncate font-mono text-[12.5px] text-muted">
                        $ npx gridui add resource-table
                      </p>
                    )}
                  </li>
                ))}
              </ol>
              <a
                href={ROUTES.catalog}
                className="r-md mt-5 inline-flex h-10 items-center gap-1.5 border border-line bg-surface px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
              >
                {copy.ctaBrowse}
                <ForwardIcon size={15} />
              </a>
            </section>
            <section className="mx-auto max-w-[1200px] px-4 pb-4 sm:px-6">
              <h2 className="text-[22px] font-bold tracking-tight">{copy.cliTitle}</h2>
              <div className="r-xl mt-4 divide-y divide-line overflow-hidden border border-line bg-surface">
                {copy.cliRows.map(([command, description]) => (
                  <div key={command} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                    <code dir="ltr" className="r-sm bg-surface-2 px-2 py-1 font-mono text-[12.5px] font-medium">
                      {command}
                    </code>
                    <p className="min-w-0 flex-1 text-sm leading-relaxed text-muted">{description}</p>
                    <CopyButton
                      text={command}
                      label={copy.copy}
                      copiedLabel={copy.copied}
                      iconOnly
                      className="r-sm h-8 w-8 justify-center border border-line text-muted hover:border-primary hover:text-primary"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="mx-auto max-w-[1200px] px-4 pb-16 pt-6 sm:px-6">
              <h2 className="text-[22px] font-bold tracking-tight">{copy.docsIndexTitle}</h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{copy.docsIndexSub}</p>
              {catalog === null ? (
                <p className="py-10 text-center text-sm text-muted" role="status">
                  {copy.catalogLoading}
                </p>
              ) : (
                categories.map((category) => (
                  <div key={category.id} className="mt-6">
                    <h3 className="text-[15px] font-bold text-primary">{category.label[locale]}</h3>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {items
                        .filter((item) => item.categoryId === category.id)
                        .map((item) => (
                          <li key={item.id}>
                            <a
                              href={ROUTES.component(item.id)}
                              className="r-lg flex items-center gap-2.5 border border-line bg-surface px-3.5 py-2.5 transition-colors hover:border-primary"
                            >
                              <BookOpen size={15} className="shrink-0 text-primary" aria-hidden />
                              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                                {item.title[locale]}
                              </span>
                              <TierBadge tier={item.tier} copy={copy} />
                            </a>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))
              )}
            </section>
          </>
        ) : route.name === "pricing" ? (
          <>            {/* ---------- Pricing: Free vs Pro, no invented price ---------- */}
            <section className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-6">
              <h1 className="text-[22px] font-bold tracking-tight">{copy.pricingTitle}</h1>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">{localTestMode ? (locale === "ar" ? "وضع الاختبار المحلي شغال: كل عناصر وصفحات Pro مفتوحة مجانًا هنا عشان تختبرها. ده مش نشر عام؛ كود Pro مش موجود على GitHub العام ولا في النسخة المجانية، ومفيش سعر أو بيع معلن." : "Local test mode is on: every Pro block and page is open free here for testing. This is not a public release; Pro source is not on public GitHub or in the free package, and no price or sale is announced.") : copy.pricingSub}</p>

              <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
                <article className="r-xl border border-primary/50 bg-surface p-5 ring-2 ring-primary/20">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold">{copy.freePlan}</h2>
                    <TierBadge tier="free" copy={copy} />
                  </div>
                  <p className="mt-2 text-[26px] font-bold leading-tight">{copy.freePlanPrice}</p>
                  <p className="mt-1 text-sm text-muted">{copy.freePlanSub}</p>
                  <ul className="mt-4 space-y-2 text-sm leading-relaxed">
                    {copy.freeFeatures.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check size={15} className="mt-1 shrink-0 text-primary" aria-hidden />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={ROUTES.catalog}
                    className="r-md mt-5 inline-flex h-10 items-center gap-1.5 bg-action px-4 text-sm font-semibold text-action-ink transition-transform hover:-translate-y-0.5"
                  >
                    {copy.ctaBrowse}
                    <ForwardIcon size={15} />
                  </a>
                </article>

                <article className="r-xl border border-line bg-surface p-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="flex items-center gap-2 text-lg font-bold">
                      <Crown size={18} className="text-gold" aria-hidden />
                      {copy.proPlan}
                    </h2>
                    <TierBadge tier={localTestMode ? "test" : "pro"} copy={copy} />
                  </div>
                  <p className="mt-2 text-[26px] font-bold leading-tight">{localTestMode ? copy.testBadge : copy.proPlanPrice}</p>
                  <p className="mt-1 text-sm text-muted">{localTestMode ? copy.testOpen : copy.proPlanSub}</p>
                  <ul className="mt-4 space-y-2 text-sm leading-relaxed">
                    {(localTestMode ? [
                      ...copy.proFeatures.slice(0, 2),
                      locale === "ar" ? "مفتوحة كلها هنا للاختبار المحلي بعلامة «مجاني للاختبار»" : "All open here for local testing, labelled “Free for testing”",
                      locale === "ar" ? "المصدر مش منشور على GitHub العام ولا داخل النسخة المجانية" : "Source is not published on public GitHub or included in the free package",
                    ] : copy.proFeatures).map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        {localTestMode ? <Sparkles size={14} className="mt-1 shrink-0 text-gold" aria-hidden /> : <Lock size={14} className="mt-1 shrink-0 text-gold" aria-hidden />}
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={ROUTES.pages}
                    className="r-md mt-5 inline-flex h-10 items-center gap-1.5 border border-line bg-paper px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                  >
                    {copy.navPages}
                    <ForwardIcon size={15} />
                  </a>
                </article>
              </div>

              <p className="r-lg mt-5 border border-gold/50 bg-gold-soft/60 px-4 py-3 text-sm font-semibold leading-relaxed">
                {copy.pricingNote}
              </p>

              {catalog !== null && proItems.length > 0 && (
                <>
                  <h2 className="mt-8 text-[18px] font-bold tracking-tight">{copy.proIncludedTitle}</h2>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {proItems.map((item) => (
                      <li key={item.id}>
                        <a
                          href={ROUTES.component(item.id)}
                          className="r-lg flex items-center gap-2.5 border border-line bg-surface px-3.5 py-2.5 transition-colors hover:border-primary"
                        >
                          {item.tier === "test" ? <Sparkles size={14} className="shrink-0 text-gold" aria-hidden /> : <Lock size={14} className="shrink-0 text-gold" aria-hidden />}
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                            {item.title[locale]}
                          </span>
                          <TierBadge tier={item.tier} copy={copy} />
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </>
        ) : (
          <>            {/* ---------- Not found ---------- */}
            <section className="mx-auto max-w-[1200px] px-4 py-16 text-center sm:px-6">
              <SearchX size={36} className="mx-auto text-muted" aria-hidden />
              <h1 className="mt-4 text-[22px] font-bold tracking-tight">{copy.notFoundTitle}</h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                {copy.notFoundSub}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={ROUTES.home}
                  className="r-md inline-flex h-10 items-center gap-1.5 bg-action px-4 text-sm font-semibold text-action-ink transition-transform hover:-translate-y-0.5"
                >
                  <Home size={15} />
                  {copy.backHome}
                </a>
                <a
                  href={ROUTES.catalog}
                  className="r-md inline-flex h-10 items-center gap-1.5 border border-line bg-surface px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  {copy.viewCatalog}
                </a>
              </div>
            </section>
          </>
        )}
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <Logo size={24} />
                <span className="text-[16px] font-bold tracking-tight" dir="ltr">
                  Grid<span className="text-primary">UI</span>
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{copy.footerTagline}</p>
            </div>
            <nav className="flex gap-12 text-sm font-medium text-muted" aria-label="GridUI">
              <div className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={link.active ? "page" : undefined}
                    className={cn(
                      "py-0.5 transition-colors hover:text-ink",
                      link.active && "font-bold text-primary",
                    )}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                {THEMES.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setTheme(name)}
                    aria-pressed={theme === name}
                    className={cn(
                      "py-0.5 text-start transition-colors hover:text-ink",
                      theme === name && "font-bold text-primary",
                    )}
                  >
                    {copy.themeNames[name]}
                  </button>
                ))}
              </div>
            </nav>
          </div>
          <div className="mt-6 border-t border-line pt-4 text-[13px] text-muted">
            <p>© {new Date().getFullYear()} {copy.footerRights}</p>
          </div>
        </div>
      </footer>

      {/* ---------- ⌘K palette ---------- */}
      {paletteOpen && catalog && (
        <CommandPalette
          catalog={catalog}
          locale={locale}
          copy={copy}
          matches={matches}
          onClose={() => setPaletteOpen(false)}
          onPick={jumpTo}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Command palette                                                     */
/* ------------------------------------------------------------------ */

function CommandPalette({
  catalog,
  locale,
  copy,
  matches,
  onClose,
  onPick,
}: {
  catalog: Catalog;
  locale: Locale;
  copy: Copy;
  matches: (item: Catalog["items"][number], q: string) => boolean;
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(
    () => catalog.items.filter((item) => matches(item, query)).slice(0, 9),
    [catalog.items, query, matches],
  );

  useEffect(() => {
    inputRef.current?.focus();
    setActive(0);
  }, [query]);

  const categoryLabel = (categoryId: string) =>
    catalog.categories.find((c) => c.id === categoryId)?.label[locale] ?? categoryId;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-4 pt-[8vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={copy.palettePlaceholder}
      onClick={onClose}
    >
      <div
        className="animate-pop shadow-card r-xl w-full max-w-lg overflow-hidden border border-line bg-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <label className="flex items-center gap-2.5 border-b border-line px-3.5 py-3">
          <Search size={18} className="shrink-0 text-primary" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.palettePlaceholder}
            aria-label={copy.palettePlaceholder}
            className="w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-muted"
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              }
              if (e.key === "Enter" && results[active]) onPick(results[active].id);
            }}
          />
          <kbd
            dir="ltr"
            className="r-sm shrink-0 border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted"
          >
            ESC
          </kbd>
        </label>

        {results.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted">{copy.paletteEmpty}</p>
        ) : (
          <ul className="max-h-[48vh] overflow-y-auto p-1.5">
            {results.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => onPick(item.id)}
                  className={cn(
                    "r-md flex w-full items-center gap-2.5 px-2.5 py-2 text-start transition-colors",
                    index === active && "bg-primary-soft",
                  )}
                >
                  <Blocks size={17} className="shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.title[locale]}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {item.description[locale]}
                    </span>
                  </span>
                  <span className="r-sm hidden shrink-0 bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted sm:inline">
                    {categoryLabel(item.categoryId)}
                  </span>
                  <TierBadge tier={item.tier} copy={copy} />
                  {index === active && (
                    <CornerDownLeft size={15} className="shrink-0 text-primary" aria-hidden />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        <p className="flex items-center gap-1.5 border-t border-line px-4 py-2.5 text-xs text-muted">
          <CornerDownLeft size={13} aria-hidden />
          {copy.paletteHint}
        </p>
      </div>
    </div>
  );
}
