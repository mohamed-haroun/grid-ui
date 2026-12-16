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
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Blocks,
  BookOpen,
  Check,
  Copy,
  CornerDownLeft,
  Expand,
  Languages,
  LayoutDashboard,
  Lock,
  Palette,
  Search,
  SearchX,
  Settings,
  Sparkles,
  Terminal,
  Users,
  Wallet,
  X,
} from "lucide-react";
import {
  KIT_BRANDS, KIT_SHAPES, THEMES,
  type Catalog, type KitBrand, type KitShape, type Locale, type ThemeName,
} from "./types";

/** Per-item interactive docs — its own chunk, loaded on first open. */
const ItemDocs = lazy(() => import("./docs"));
import { cn, copyText, formatNumber } from "../lib/utils";

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

const SETUP_COMMAND = "npx gridui@latest init";

const t = {
  ar: {
    navComponents: "المكوّنات",
    navThemes: "الثيمات",
    navSetup: "البدء",
    search: "ابحث عن مكوّن…",
    heroBadge: "مكوّنات React تُنسخ في مشروعك — لا مكتبة تُثبَّت",
    heroTitleA: "لوحات تحكم عربية",
    heroTitleB: "جاهزة من أول نسخة.",
    heroSub:
      "بلوكات متصلة ببعضها للأنظمة الداخلية: جداول وفواتير وصلاحيات وتقارير — بالعربي وRTL من الأساس، وتملك الكود بعد نسخه.",
    ctaBrowse: "تصفّح المكوّنات",
    heroFeatures: ["نواة مجانية MIT", "React وVue", "TypeScript", "RTL من الأساس"],
    setupHint: "أمر واحد يكتب CSS الثيمات وملف الإعداد وينشئ مجلد البلوكات في مشروعك.",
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
    proLocked: "معاينة مقفولة — بلا أمر تثبيت",
    catalogTitle: "الكتالوج",
    catalogSub: "كل مكوّن معروض حيًّا — بدّل الثيم أو اللغة وشاهده يتغيّر فورًا. افتح التوثيق للمعاينة الكاملة والاستخدام.",
    all: "الكل",
    tierAll: "الكل",
    tierFree: "مجاني",
    tierPro: "Pro",
    filterPlaceholder: "صفِّ بالاسم أو الوسم…",
    results: (n: number) => `${formatNumber(n)} عنصر`,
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
    themesTitle: "خمسة ثيمات، شخصيات مختلفة فعلًا",
    themesSub:
      "مش تبديل ألوان: كل ثيم له خطه وهندسته وكثافته وحدوده. اختر واحدًا وسيتغيّر الموقع والكتالوج كله فورًا.",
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
    navComponents: "Components",
    navThemes: "Themes",
    navSetup: "Get started",
    search: "Search components…",
    heroBadge: "Copy-in React components — not another installed library",
    heroTitleA: "Arabic-first dashboards,",
    heroTitleB: "world-class, ready to paste.",
    heroSub:
      "Connected back-office blocks — tables, invoices, permissions, reports — with Arabic RTL built in, and you own the code once you copy it.",
    ctaBrowse: "Browse components",
    heroFeatures: ["Free MIT core", "React & Vue", "TypeScript", "RTL built in"],
    setupHint: "One command writes the theme CSS + config and creates the blocks folder in your project.",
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
    proLocked: "Locked preview — no install command",
    catalogTitle: "Catalog",
    catalogSub:
      "Every component is live — switch theme or language and watch it change. Open the docs for the full preview and usage.",
    all: "All",
    tierAll: "All",
    tierFree: "Free",
    tierPro: "Pro",
    filterPlaceholder: "Filter by name or tag…",
    results: (n: number) => `${formatNumber(n)} items`,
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

function TierBadge({ tier, copy }: { tier: "free" | "pro"; copy: Copy }) {
  return (
    <span
      className={cn(
        "r-sm inline-flex shrink-0 items-center gap-1 px-2 py-0.5 text-[11px] font-extrabold leading-5",
        tier === "pro" ? "bg-ink text-paper" : "bg-primary-soft text-primary",
      )}
    >
      {tier === "pro" && <Lock size={11} aria-hidden />}
      {tier === "pro" ? copy.proBadge : copy.freeBadge}
    </span>
  );
}

/**
 * Real dashboard preview for the hero: browser chrome + sidebar +
 * stat tiles + chart + invoice rows, all in theme tokens so every
 * theme/brand/shape switch is visible immediately.
 */
function HeroPreview({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const nav = [
    { icon: LayoutDashboard, label: ar ? "نظرة عامة" : "Overview", active: true },
    { icon: Wallet, label: ar ? "الفواتير" : "Invoices", active: false },
    { icon: Users, label: ar ? "العملاء" : "Customers", active: false },
    { icon: Settings, label: ar ? "الإعدادات" : "Settings", active: false },
  ];
  const rows = ar
    ? [
        ["فاتورة #1042", "مدفوعة", "12,400", true],
        ["فاتورة #1041", "قيد المراجعة", "8,750", false],
        ["فاتورة #1040", "مدفوعة", "21,300", true],
      ]
    : [
        ["Invoice #1042", "Paid", "12,400", true],
        ["Invoice #1041", "In review", "8,750", false],
        ["Invoice #1040", "Paid", "21,300", true],
      ];
  return (
    <div aria-hidden className="gui-hero-preview shadow-card r-xl overflow-hidden border border-line bg-surface">
      {/* Browser chrome */}
      <div className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-2.5">
        <span className="flex gap-1.5" dir="ltr">
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
        </span>
        <span
          dir="ltr"
          className="r-sm mx-auto flex items-center gap-1.5 bg-surface px-3 py-1 font-mono text-[11px] font-medium text-muted"
        >
          <Lock size={11} className="text-primary" />
          app.gridui.dev/dashboard
        </span>
        <span className="r-sm bg-gold-soft px-2 py-0.5 text-[11px] font-bold text-ink">
          {ar ? "RTL ✓" : "LTR ✓"}
        </span>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="hidden w-40 shrink-0 flex-col gap-1 border-e border-line p-3 sm:flex">
          <div className="mb-3 flex items-center gap-2 px-1.5">
            <Logo size={22} />
            <span className="gui-num text-sm font-bold text-ink" dir="ltr">GridUI</span>
          </div>
          {nav.map((item) => (
            <span
              key={item.label}
              className={cn(
                "r-sm flex items-center gap-2 px-2.5 py-2 text-[13px] font-semibold",
                item.active ? "bg-primary-soft text-primary" : "text-muted",
              )}
            >
              <item.icon size={15} />
              {item.label}
            </span>
          ))}
          <span className="r-sm mt-auto flex items-center gap-2 bg-surface-2 px-2.5 py-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-ink">
              {ar ? "م" : "M"}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12px] font-bold leading-4 text-ink">
                {ar ? "محمد هارون" : "Mohamed Haroun"}
              </span>
              <span className="block truncate text-[11px] leading-4 text-muted">
                {ar ? "مدير النظام" : "Admin"}
              </span>
            </span>
          </span>
        </div>

        {/* Main */}
        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {[
              [ar ? "الإيراد" : "Revenue", "EGP 482k", "+12.4%"],
              [ar ? "طلبات" : "Orders", "1,284", "+8.1%"],
              [ar ? "تحويل" : "Conversion", "4.9%", "+0.6%"],
            ].map(([label, value, delta]) => (
              <div key={label} className="gui-preview-tile r-md bg-surface-2 p-3">
                <p className="truncate text-[11px] font-medium text-muted">{label}</p>
                <p className="gui-num mt-0.5 truncate text-[15px] font-bold text-ink sm:text-lg">
                  {value}
                </p>
                <p className="gui-num text-[11px] font-bold text-primary"><span dir="ltr">{delta}</span></p>
              </div>
            ))}
          </div>

          <svg viewBox="0 0 440 64" className="mt-4 w-full" role="presentation">
            <defs>
              <linearGradient id="gridui-spark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,52 C50,45 80,56 120,40 C160,24 200,36 240,27 C280,18 320,30 360,16 C395,4 420,10 440,5 L440,64 L0,64 Z"
              fill="url(#gridui-spark)"
            />
            <path
              d="M0,52 C50,45 80,56 120,40 C160,24 200,36 240,27 C280,18 320,30 360,16 C395,4 420,10 440,5"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="360" cy="16" r="4.5" fill="var(--gold)" stroke="var(--surface)" strokeWidth="2" />
          </svg>

          <div className="mt-2 divide-y divide-line">
            {rows.map(([name, status, amount, paid]) => (
              <div key={name as string} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                <span className="truncate font-medium text-ink">{name}</span>
                <span
                  className={cn(
                    "r-sm shrink-0 px-2 py-0.5 text-[11px] font-semibold",
                    paid ? "bg-primary-soft text-primary" : "bg-gold-soft text-ink",
                  )}
                >
                  {status}
                </span>
                <span className="gui-num shrink-0 font-bold text-ink" dir="ltr">{amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Theme customiser strip under the hero preview (kit modes live here,
 *  next to the thing they change — not as a bar above the hero). */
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
      <div className="r-lg mt-3 flex items-center gap-3 border border-line bg-surface px-4 py-3">
        <Palette size={17} className="shrink-0 text-primary" />
        <p className="text-sm leading-relaxed">
          <strong className="font-bold">{copy.themeNames[theme]}</strong>
          <span className="text-muted"> — {copy.themeDesc[theme]}</span>
        </p>
      </div>
    );
  }
  return (
    <div
      className="r-lg mt-3 border border-line bg-surface px-4 py-3"
      role="group"
      aria-label={copy.kitModes}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <span className="flex items-center gap-2 text-[13px] font-extrabold">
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
                "flex h-9 w-7 items-center justify-center rounded-full transition-transform hover:scale-110",
                kitBrand === brand && "ring-2 ring-primary ring-offset-2 ring-offset-surface",
              )}
            >
              <span
                aria-hidden
                className="rounded-full border border-line"
                style={{ background: KIT_BRAND_SWATCH[brand], width: 18, height: 18 }}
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
                "r-sm min-h-9 px-3 text-[13px] font-bold transition-colors",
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

type TierFilter = "all" | "free" | "pro";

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
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [docsId, setDocsId] = useState<string | null>(null);

  const dir = locale === "ar" ? "rtl" : "ltr";
  const copy = t[locale];

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    root.dataset.theme = theme;
    root.dataset.brand = kitBrand;
    root.dataset.shape = kitShape;
    document.title =
      locale === "ar"
        ? "GridUI — مكوّنات React بالعربي، جاهزة للنسخ"
        : "GridUI — Copy-in React components, Arabic RTL built in";
    try {
      window.localStorage.setItem("gridui-locale", locale);
      window.localStorage.setItem("gridui-theme", theme);
      window.localStorage.setItem("gridui-kit-brand", kitBrand);
      window.localStorage.setItem("gridui-kit-shape", kitShape);
    } catch {
      /* private mode — shell still works */
    }
  }, [locale, dir, theme, kitBrand, kitShape]);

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

  // Docs deep links: #docs/<item-id>. Opening/closing writes the hash,
  // so the browser back button and shared links both work.
  useEffect(() => {
    const syncFromHash = () => {
      const match = window.location.hash.match(/^#docs\/(.+)$/);
      setDocsId(match ? decodeURIComponent(match[1]) : null);
      if (!match && ["#catalog", "#setup", "#top", "#theme-gallery"].includes(window.location.hash)) {
        const target = window.location.hash.slice(1);
        window.setTimeout(() => {
          document.getElementById(target)?.scrollIntoView({ behavior: "smooth" });
        }, 60);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const openDocs = useCallback((id: string) => {
    window.location.hash = `docs/${encodeURIComponent(id)}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const closeDocs = useCallback((backToId: string | null) => {
    window.location.hash = backToId ? `catalog-${backToId}` : "catalog";
    if (backToId) {
      window.setTimeout(() => {
        document
          .getElementById(`catalog-${backToId}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    }
  }, []);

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

  const jumpTo = useCallback((id: string) => {
    setPaletteOpen(false);
    setActiveCategory("all");
    setTierFilter("all");
    setQuery("");
    setHighlightedId(id);
    window.setTimeout(() => {
      document
        .getElementById(`catalog-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
    window.setTimeout(() => setHighlightedId(null), 2400);
  }, []);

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

  const docsItem = docsId ? items.find((item) => item.id === docsId) : undefined;
  const ForwardIcon = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* ---------- Header ---------- */}
      <header className="gui-shell-header glass sticky top-0 z-40 border-b border-line">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-2 px-4 sm:gap-4 sm:px-6">
          <a href="#top" className="flex shrink-0 items-center gap-2" aria-label="GridUI">
            <Logo size={28} />
            <span className="hidden text-[17px] font-extrabold tracking-tight min-[430px]:inline" dir="ltr">
              Grid<span className="text-primary">UI</span>
            </span>
          </a>

          <nav className="ms-1 hidden items-center gap-1 text-sm font-medium text-muted lg:flex">
            {[
              ["#catalog", copy.navComponents],
              ["#theme-gallery", copy.navThemes],
              ["#setup", copy.navSetup],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="r-sm px-2.5 py-1.5 transition-colors hover:bg-surface-2 hover:text-ink"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label={copy.search}
              className="r-md flex h-9 items-center gap-2 border border-line bg-surface px-2.5 text-sm text-muted transition-colors hover:border-primary hover:text-ink sm:w-64 sm:px-3"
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
              className="r-md flex items-center gap-0.5 border border-line bg-surface p-1"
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
                    "flex h-7 w-7 items-center justify-center rounded-full transition-transform hover:scale-110",
                    theme === name && "ring-2 ring-primary ring-offset-1 ring-offset-surface",
                  )}
                >
                  <span
                    aria-hidden
                    className="rounded-full border border-line"
                    style={{
                      background: `linear-gradient(135deg, ${THEME_SWATCH[name][0]} 50%, ${THEME_SWATCH[name][1]} 50%)`,
                      width: 16,
                      height: 16,
                    }}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
              className="r-md flex h-9 items-center gap-1.5 border border-line bg-surface px-2.5 text-sm font-bold transition-colors hover:border-primary sm:px-3"
              aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            >
              <Languages size={16} className="text-primary" />
              {locale === "ar" ? "EN" : "عربي"}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {docsItem ? (
          <Suspense
            fallback={
              <p className="mx-auto max-w-5xl px-4 py-24 text-center text-muted sm:px-6">
                {copy.docsLoading}
              </p>
            }
          >
            <ItemDocs
              key={docsItem.id}
              item={docsItem}
              category={categories.find((c) => c.id === docsItem.categoryId)}
              items={items}
              locale={locale}
              dir={dir}
              theme={theme}
              onBack={() => closeDocs(docsItem.id)}
              onOpen={openDocs}
            />
          </Suspense>
        ) : (
          <>
            {/* ---------- Hero (compact) ---------- */}
            <section className="gui-hero hero-glow relative overflow-hidden border-b border-line">
              <div className="relative mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 pb-10 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-12 lg:pb-12 lg:pt-14">
                <div className="min-w-0">
                  <p className="gui-hero-badge animate-fade-up r-md inline-flex max-w-full items-center gap-2 border border-line bg-surface px-3 py-1.5 text-[13px] font-semibold">
                    <Sparkles size={14} className="shrink-0 text-gold" />
                    <span className="min-w-0 truncate">{copy.heroBadge}</span>
                  </p>

                  <h1
                    className="gui-hero-title animate-fade-up mt-5 text-[34px] font-extrabold leading-[1.18] tracking-tight sm:text-[40px] xl:text-[44px] sm:leading-[1.15]"
                    style={{ animationDelay: "60ms" }}
                  >
                    {copy.heroTitleA}
                    <br />
                    <span className="gui-hero-accent">{copy.heroTitleB}</span>
                  </h1>

                  <p
                    className="animate-fade-up mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]"
                    style={{ animationDelay: "120ms" }}
                  >
                    {copy.heroSub}
                  </p>

                  <div
                    className="animate-fade-up mt-7 flex flex-wrap items-center gap-3"
                    style={{ animationDelay: "180ms" }}
                  >
                    <a
                      href="#catalog"
                      className="gui-hero-cta r-md inline-flex min-h-11 flex-1 items-center justify-center gap-2 bg-action px-5 py-2.5 font-bold text-action-ink transition-transform hover:-translate-y-0.5 sm:flex-none"
                    >
                      {copy.ctaBrowse}
                      <ArrowDown size={17} />
                    </a>
                    <div
                      id="setup"
                      dir="ltr"
                      className="gui-code r-md flex min-h-11 flex-1 scroll-mt-24 items-center justify-between gap-2.5 px-4 py-2 sm:flex-none sm:justify-start"
                    >
                      <span className="font-mono text-sm font-semibold text-gold">$</span>
                      <code className="min-w-0 truncate whitespace-nowrap font-mono text-[13px] font-medium sm:text-sm">
                        {SETUP_COMMAND}
                      </code>
                      <CopyButton
                        text={SETUP_COMMAND}
                        label={copy.copy}
                        copiedLabel={copy.copied}
                        className="r-sm bg-white/10 px-2.5 py-1 text-[13px] text-white hover:bg-white/20"
                      />
                    </div>
                  </div>
                  <p className="animate-fade-up mt-3 text-sm text-muted" style={{ animationDelay: "220ms" }}>
                    {copy.setupHint}
                  </p>
                  <ul className="animate-fade-up mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold" style={{ animationDelay: "260ms" }}>
                    {copy.heroFeatures.map((feature) => (
                      <li key={feature} className="flex items-center gap-1.5">
                        <Check size={15} className="shrink-0 text-primary" aria-hidden />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="animate-fade-up min-w-0" style={{ animationDelay: "140ms" }}>
                  <HeroPreview locale={locale} />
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

              {/* Stats: numbers with their meaning attached */}
              <div className="relative border-t border-line bg-surface/70">
                <dl className="mx-auto grid max-w-[1280px] grid-cols-2 px-4 sm:px-6 lg:grid-cols-4">
                  {stats.map((stat, i) => (
                    <div
                      key={stat.label}
                      className={cn(
                        "px-1 py-4 sm:px-4",
                        i > 0 && "border-s border-line",
                        i === 2 && "max-lg:border-s-0 max-lg:border-t max-lg:border-line",
                        i === 3 && "max-lg:border-t max-lg:border-line",
                      )}
                    >
                      <dd className="gui-stat-value text-[22px] font-extrabold leading-none">
                        {stat.value}
                      </dd>
                      <dt className="mt-1.5 text-sm font-semibold">{stat.label}</dt>
                      {stat.sub && <dd className="mt-0.5 text-[13px] text-muted">{stat.sub}</dd>}
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            {/* ---------- Catalog ---------- */}
            <section id="catalog" className="mx-auto max-w-[1280px] scroll-mt-16 px-4 pb-20 pt-12 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-[28px] font-extrabold tracking-tight">{copy.catalogTitle}</h2>
                  <p className="mt-1.5 max-w-2xl leading-relaxed text-muted">{copy.catalogSub}</p>
                </div>
                <label className="r-md flex h-11 w-full max-w-sm items-center gap-2 border border-line bg-surface px-3.5 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25">
                  <Search size={17} className="shrink-0 text-muted" />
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
                      <X size={16} />
                    </button>
                  )}
                </label>
              </div>

              {/* Toolbar: categories + tier + count */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <nav
                  aria-label={copy.catalogTitle}
                  className="scrollbar-none -mx-4 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0"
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
                        "r-md inline-flex min-h-10 shrink-0 items-center gap-1.5 border px-3 py-2 text-[13px] font-semibold transition-colors",
                        activeCategory === cat.id
                          ? "border-primary bg-primary text-primary-ink"
                          : "border-line bg-surface text-muted hover:border-primary hover:text-ink",
                      )}
                    >
                      {cat.label}
                      <span
                        className={cn(
                          "r-sm px-1.5 py-0.5 text-[11px] font-bold leading-4",
                          activeCategory === cat.id
                            ? "bg-primary-ink/20 text-primary-ink"
                            : "bg-surface-2 text-muted",
                        )}
                      >
                        {formatNumber(cat.count)}
                      </span>
                    </button>
                  ))}
                </nav>

                <div
                  className="r-md flex shrink-0 items-center gap-0.5 border border-line bg-surface p-0.5"
                  role="group"
                  aria-label={`${copy.tierFree} / ${copy.tierPro}`}
                >
                  {([
                    ["all", copy.tierAll],
                    ["free", copy.tierFree],
                    ["pro", copy.tierPro],
                  ] as Array<[TierFilter, string]>).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={tierFilter === value}
                      onClick={() => setTierFilter(value)}
                      className={cn(
                        "r-sm min-h-9 px-3 text-[13px] font-bold transition-colors",
                        tierFilter === value
                          ? "bg-primary text-primary-ink"
                          : "text-muted hover:text-ink",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {catalog && (
                  <p className="shrink-0 text-sm font-medium text-muted" aria-live="polite">
                    {copy.results(visibleItems.length)}
                  </p>
                )}
              </div>

              {/* Grid */}
              {catalog === null ? (
                <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3" role="status" aria-label={copy.catalogLoading}>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="shadow-card r-xl animate-pulse border border-line bg-surface p-5">
                      <div className="h-5 w-1/3 rounded bg-surface-2" />
                      <div className="mt-3 h-4 w-2/3 rounded bg-surface-2" />
                      <div className="mt-5 h-48 rounded-[14px] bg-surface-2" />
                    </div>
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="r-xl mt-6 border border-dashed border-line bg-surface px-6 py-16 text-center">
                  <Blocks size={36} className="mx-auto text-primary" />
                  <h3 className="mt-4 text-lg font-bold">{copy.comingTitle}</h3>
                  <p className="mx-auto mt-1.5 max-w-md text-muted">{copy.comingSub}</p>
                </div>
              ) : visibleItems.length === 0 ? (
                <div className="r-xl mt-6 border border-dashed border-line bg-surface px-6 py-16 text-center">
                  <SearchX size={36} className="mx-auto text-muted" />
                  <h3 className="mt-4 text-lg font-bold">{copy.emptyTitle}</h3>
                  <p className="mt-1.5 text-muted">{copy.emptySub}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setActiveCategory("all");
                      setTierFilter("all");
                    }}
                    className="r-md mt-5 min-h-11 bg-primary px-5 py-2.5 font-bold text-primary-ink transition-transform hover:-translate-y-0.5"
                  >
                    {copy.clearFilter}
                  </button>
                </div>
              ) : (
                <div className="mt-6 grid grid-flow-dense gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {visibleItems.map((item) => {
                    const tags = (item.tags ?? []).filter(
                      (tag) => tag !== item.id && tag !== item.tier,
                    );
                    return (
                      <article
                        key={item.id}
                        id={`catalog-${item.id}`}
                        className={cn(
                          "gui-catalog-card card-lift shadow-card r-xl flex min-w-0 scroll-mt-24 flex-col overflow-hidden border bg-surface",
                          item.span === "full" && "md:col-span-2",
                          highlightedId === item.id
                            ? "border-gold ring-4 ring-gold/30"
                            : "border-line hover:border-primary/50",
                        )}
                      >
                        <header className="px-5 pb-3 pt-4">
                          <div className="flex items-start gap-2">
                            <h3 className="min-w-0 flex-1 truncate text-[15px] font-bold leading-6">
                              <button
                                type="button"
                                onClick={() => openDocs(item.id)}
                                className="max-w-full truncate text-start transition-colors hover:text-primary"
                                title={item.title[locale]}
                              >
                                {item.title[locale]}
                              </button>
                            </h3>
                            {item.featured && (
                              <span className="r-sm inline-flex shrink-0 items-center gap-1 bg-gold-soft px-2 py-0.5 text-[11px] font-bold leading-5 text-ink">
                                <Sparkles size={11} className="text-gold" aria-hidden />
                                {copy.featured}
                              </span>
                            )}
                            <TierBadge tier={item.tier} copy={copy} />
                          </div>
                          <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
                            {item.description[locale]}
                          </p>
                          {tags.length > 0 && (
                            <ul className="mt-2 flex flex-wrap items-center gap-1">
                              {tags.slice(0, 3).map((tag) => (
                                <li
                                  key={tag}
                                  className="r-sm bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] font-medium leading-4 text-muted"
                                  dir="auto"
                                >
                                  {tag}
                                </li>
                              ))}
                              {tags.length > 3 && (
                                <li className="px-1 text-[11px] font-semibold text-muted">
                                  +{formatNumber(tags.length - 3)}
                                </li>
                              )}
                            </ul>
                          )}
                        </header>

                        {/* Capped live preview: uniform card height, fade
                            signals there is more in the docs page. */}
                        <div
                          className={cn(
                            "relative mx-4 overflow-hidden rounded-[14px] border border-line bg-paper",
                            item.span === "full" ? "h-[340px]" : "h-[280px]",
                          )}
                        >
                          <div className="p-4">{item.render({ locale, dir, theme })}</div>
                          <div className="preview-fade pointer-events-none absolute inset-x-0 bottom-0 h-14" aria-hidden />
                          <button
                            type="button"
                            onClick={() => openDocs(item.id)}
                            aria-label={`${copy.openDocs}: ${item.title[locale]}`}
                            title={copy.openDocs}
                            className="r-sm absolute bottom-2.5 end-2.5 inline-flex h-9 w-9 items-center justify-center border border-line bg-surface text-muted shadow-card transition-colors hover:border-primary hover:text-primary"
                          >
                            <Expand size={15} />
                          </button>
                        </div>

                        <footer className="mt-auto flex items-center gap-2.5 px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => openDocs(item.id)}
                            aria-label={`${copy.docs}: ${item.title[locale]}`}
                            className="r-md inline-flex min-h-10 shrink-0 items-center gap-1.5 bg-primary px-3.5 py-2 text-sm font-bold text-primary-ink transition-transform hover:-translate-y-0.5"
                          >
                            <BookOpen size={15} />
                            {copy.docs}
                          </button>
                          {item.installCommand ? (
                            <span dir="ltr" className="flex min-w-0 flex-1 items-center gap-2 font-mono text-[12.5px]">
                              <code className="min-w-0 flex-1 truncate text-muted">
                                <span className="font-semibold text-gold">$ </span>
                                {item.installCommand}
                              </code>
                              <CopyButton
                                text={item.installCommand}
                                label={copy.copy}
                                copiedLabel={copy.copied}
                                iconOnly
                                className="r-sm h-9 w-9 justify-center border border-line text-muted hover:border-primary hover:text-primary"
                              />
                            </span>
                          ) : (
                            <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate text-[13px] font-medium text-muted">
                              <Lock size={13} className="shrink-0" aria-hidden />
                              {copy.proLocked}
                            </span>
                          )}
                        </footer>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* ---------- Themes gallery + credit ---------- */}
            <section id="theme-gallery" className="scroll-mt-16 border-y border-line bg-surface">
              <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6">
                <h2 className="text-[28px] font-extrabold tracking-tight">{copy.themesTitle}</h2>
                <p className="mt-1.5 max-w-2xl leading-relaxed text-muted">{copy.themesSub}</p>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {THEMES.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setTheme(name)}
                      aria-pressed={theme === name}
                      aria-label={`${copy.applyTheme}: ${copy.themeNames[name]}`}
                      className={cn(
                        "r-xl group border bg-paper p-4 text-start transition-all hover:-translate-y-0.5",
                        theme === name
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-line hover:border-primary/50",
                      )}
                    >
                      <span
                        aria-hidden
                        className="flex h-20 flex-col justify-between rounded-[12px] border border-line p-3"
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
                      <span className="mt-3.5 flex items-center gap-2 font-bold">
                        {copy.themeNames[name]}
                        {theme === name && (
                          <span className="r-sm inline-flex items-center gap-1 bg-primary-soft px-2 py-0.5 text-[11px] font-extrabold text-primary">
                            <Check size={11} aria-hidden />
                            {copy.activeTheme}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted">
                        {copy.themeDesc[name]}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="r-lg mt-8 border border-line bg-paper px-5 py-4">
                  <h3 className="text-sm font-extrabold">{copy.creditTitle} · CC BY 4.0</h3>
                  <p className="mt-1.5 max-w-4xl text-sm leading-relaxed text-muted">
                    {copy.creditBody}
                  </p>
                </div>
              </div>
            </section>

            {/* ---------- Setup steps ---------- */}
            <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6">
              <h2 className="text-[28px] font-extrabold tracking-tight">{copy.setupTitle}</h2>
              <ol className="mt-8 grid gap-4 md:grid-cols-3">
                {copy.setupSteps.map(([title, body], i) => (
                  <li key={title} className="shadow-card r-xl border border-line bg-surface p-5">
                    <span className="r-md flex h-9 w-9 items-center justify-center bg-primary-soft text-[15px] font-extrabold text-primary">
                      {formatNumber(i + 1)}
                    </span>
                    <h3 className="mt-3.5 font-bold">{title}</h3>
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
                href="#catalog"
                className="r-md mt-8 inline-flex min-h-11 items-center gap-2 border border-line bg-surface px-5 py-2.5 font-bold transition-colors hover:border-primary hover:text-primary"
              >
                {copy.ctaBrowse}
                <ForwardIcon size={17} />
              </a>
            </section>
          </>
        )}
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <Logo size={28} />
                <span className="text-[17px] font-extrabold tracking-tight" dir="ltr">
                  Grid<span className="text-primary">UI</span>
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{copy.footerTagline}</p>
            </div>
            <nav className="flex gap-12 text-sm font-medium text-muted" aria-label="GridUI">
              <div className="flex flex-col gap-2">
                <a href="#catalog" className="py-0.5 transition-colors hover:text-ink">{copy.navComponents}</a>
                <a href="#theme-gallery" className="py-0.5 transition-colors hover:text-ink">{copy.navThemes}</a>
                <a href="#setup" className="py-0.5 transition-colors hover:text-ink">{copy.navSetup}</a>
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
          <div className="mt-8 border-t border-line pt-5 text-[13px] leading-relaxed text-muted">
            <p>© {new Date().getFullYear()} {copy.footerRights}</p>
            <p className="mt-1 max-w-4xl">{copy.creditBody}</p>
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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-4 pt-[10vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={copy.palettePlaceholder}
      onClick={onClose}
    >
      <div
        className="animate-pop shadow-card r-xl w-full max-w-xl overflow-hidden border border-line bg-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <label className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search size={18} className="shrink-0 text-primary" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.palettePlaceholder}
            aria-label={copy.palettePlaceholder}
            className="w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted"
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
          <p className="px-5 py-10 text-center text-muted">{copy.paletteEmpty}</p>
        ) : (
          <ul className="max-h-[48vh] overflow-y-auto p-1.5">
            {results.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => onPick(item.id)}
                  className={cn(
                    "r-md flex w-full items-center gap-3 px-3 py-2.5 text-start transition-colors",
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
