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
  ChevronRight,
  Copy,
  CornerDownLeft,
  FileStack,
  Home,
  Languages,
  LayoutGrid,
  Menu,
  Palette,
  Search,
  ScrollText,
  SearchX,
  Sparkles,
  X,
} from "lucide-react";
import {
  KIT_BRANDS, KIT_SHAPES, THEMES, itemVariants, variantLabel, variantSearchText,
  type Catalog, type CatalogItem, type KitBrand, type KitShape, type Locale, type ThemeName,
} from "./types";
import { ROUTES, canonicalHash, parseRoute, routeKey, type Route } from "./router";
import { Logo, SidebarNav } from "./sidebar";

/** Per-item interactive docs — its own chunk, loaded on first open. */
const ItemDocs = lazy(() => import("./docs"));
import { cn, copyText, formatNumber } from "../lib/utils";

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

const SETUP_COMMAND = "git clone https://github.com/mohamed-haroun/grid-ui.git ../grid-ui && node ../grid-ui/bin/gridui.mjs init";

const t = {
  ar: {
    navHome: "الرئيسية",
    navComponents: "الكتالوج",
    navPages: "الصفحات الكاملة",
    navThemes: "الثيمات",
    navDocs: "التوثيق",
    navLicense: "الترخيص",
    navSetup: "البدء",
    crumb: "مسار التنقل",
    openMenu: "افتح القائمة",
    closeMenu: "اقفل القائمة",
    menu: "القائمة",
    featuredTitle: "ابدأ من العناصر الأساسية",
    featuredSub: "أول كروت الكتالوج هي اللبنات اليومية، وبعدها البلوكات المتصلة — كل كارت يودّيك لصفحة المكوّن بمعاينته الحية وتوثيقه.",
    storyTitle: "ثلاث طبقات، نظام واحد",
    storySub: "مش مكتبة أزرار وخلاص، ومش قوالب صفحات مقفولة. كل طبقة مبنية على اللي قبلها بنفس الثيم والاتجاه والكيبورد.",
    storyLayers: [
      ["١ · العناصر الأساسية", "Button وInput وDialog وTable وPagination وTooltip وأخواتها — اللبنات اللي هتلمسها في كل شاشة، بأسماء مألوفة وAPI موثقة."],
      ["٢ · بلوكات متصلة", "جداول بحث وترتيب وتحديد، نماذج بتحقق، موافقات، صلاحيات، استيراد CSV وتصدير — شغل حقيقي مش واجهة فاضية."],
      ["٣ · صفحات كاملة", "لوحة تحكم وطلبات وفاتورة وموافقات وإعدادات ودخول — مركبة من نفس العناصر والبلوكات، جاهزة للتوصيل ببياناتك."],
    ] as Array<[string, string]>,
    storyCounts: ["عنصر أساسي، كل واحد في صفحة لوحده", "بلوك أساسي", "صفحات كاملة"],
    recipesTitle: "وصفات جاهزة للتركيب",
    recipesSub: "أمثلة حقيقية لتركيب الطبقات الثلاث في أنظمة بتتبني كل يوم:",
    recipes: [
      ["لوحة طلبات متجر", "جدول طلبات ببحث وفلاتر، درج تفاصيل، إجراءات جماعية، وتنبيهات — فوق عناصر أساسية بنفس الثيم.", "OrdersTable · RowDrawer · BulkActions · Toast"],
      ["عيادة أو مركز تعليمي", "حجز بمواعيد، نموذج تسجيل، صلاحيات أدوار، وموافقات — عربي RTL من أول شاشة.", "Calendar · RegisterForm · PermissionGate · ApprovalQueue"],
      ["إدارة مالية وفواتير", "دفتر مدين ودائن برصيد جارٍ، صفحة فاتورة بطباعة، وتصدير CSV بعناوين عربي سليمة.", "FinanceTable · InvoicePage · ExportMenu"],
    ] as Array<[string, string, string]>,
    migrationTitle: "أسماء العناصر وأماكنها",
    migrationSub: "كل عنصر باسمه المألوف ومكانه في GridUI. الـAPI موثقة في صفحة كل مكوّن، فراجع الـprops قبل الاستخدام.",
    migrationHeaders: ["العنصر", "في GridUI", "ملحوظة"],
    migrationRows: [
      ["Button / Input / Select / Checkbox / Switch / Avatar / Card", "نفس الأسماء في primitives", "كل عنصر في صفحة لوحده بنسخه"],
      ["Badge / Alert / Label / Separator", "نفس الأسماء في ui-primitives", "درجات لون ونقاط حالة"],
      ["Dialog", "Dialog فوق Modal", "DialogTrigger وDialogContent بعنوان ووصف"],
      ["Sheet / Drawer", "Sheet أو Drawer", "side منطقي: end شمال في RTL"],
      ["DropdownMenu", "DropdownMenu بقواعد قوائم GridUI", "التريجر Prop، والعناصر DropdownMenuItem"],
      ["Tabs / Accordion", "Tabs وAccordion في extras", "وCollapsible للطيّ المفرد"],
      ["Calendar / Command", "Calendar وCommandPalette في extras", "بحث ⌘K وتنقل كيبورد"],
      ["Toast", "useToasts + ToastStack", "تراجع وPause عند الوقوف عليها"],
      ["Skeleton / Progress", "Skeleton في extras وProgressBar", "Progress اسم بديل لـProgressBar"],
      ["Table", "عناصر Table في ui-primitives", "وللشغل الكامل: resource-table وtable-suite"],
      ["Form", "Field + ResourceForm", "تحقق وملخص أخطاء قابل للضغط"],
      ["Pagination / Breadcrumb / Tooltip / Popover", "نفس الأسماء في ui-primitives", "PaginationBar جاهز بفجوات ذكية"],
      ["RadioGroup / Slider / Toggle / InputOTP / Carousel", "نفس الأسماء في ui-primitives", "متحكَّم فيه وغير متحكَّم، كيبورد كامل"],
    ] as Array<[string, string, string]>,
    migrationNote: "ابدأ بـ ui-primitives للعناصر اليومية، وبعدين ضيف البلوكات اللي تحتاجها — وكل مكوّن موثق في صفحته بالـprops والنسخ.",
    viewCatalog: "شوف الكتالوج كله",
    exploreTitle: "استكشف GridUI",
    explore: [
      ["الكتالوج", "كل المكوّنات بمعاينة حية وفلاتر وبحث."],
      ["الصفحات الكاملة", "لوحة تحكم وطلبات وفواتير وموافقات — صفحات كاملة جاهزة."],
      ["الثيمات", "ستة ثيمات كاملة: الأبيض النقي و٣ تصاميم Figma ودافي وليلي."],
      ["التوثيق", "البدء في ٣ خطوات وفهرس توثيق كل مكوّن."],
      ["الترخيص", "ترخيص MIT — استخدم وعدّل ووزّع."],
    ] as Array<[string, string]>,
    pagesTitle: "صفحات كاملة",
    pagesSub:
      "صفحات جاهزة مركبة من عناصر GridUI: لوحة تحكم وطلبات وفواتير وموافقات وإعدادات ودخول، والمصدر موجود في النسخة العامة بترخيص MIT.",
    pagesCta: "شوف الترخيص",
    docsTitle: "التوثيق",
    docsSub: "ابدأ من هنا، وبعدين افتح صفحة أي مكوّن لمعاينته الحية وأمر تثبيته وخصائصه.",
    docsIndexTitle: "فهرس المكوّنات",
    docsIndexSub: "كل مكوّن له صفحة مستقلة برابط مباشر تقدر تشاركه.",
    cliTitle: "أوامر CLI",
    cliRows: [
      ["node ../grid-ui/bin/gridui.mjs init", "يجهّز CSS الثيمات الستة وملف الإعداد ومجلد المكوّنات."],
      ["node ../grid-ui/bin/gridui.mjs add ui-primitives", "ينسخ العناصر الأساسية ومعاها ملف primitives اللي بتعتمد عليه."],
      ["node ../grid-ui/bin/gridui.mjs add resource-table", "ينسخ مصدر أي مكوّن في مشروعك — الكود بعدها ملكك."],
      ["node ../grid-ui/bin/gridui.mjs list", "يعرض كل البلوكات."],
      ["node ../grid-ui/bin/gridui.mjs info resource-table", "تفاصيل بلوك واحد قبل نسخه."],
    ] as Array<[string, string]>,
    licenseTitle: "الترخيص",
    licenseSub:
      "GridUI مرخّص بترخيص MIT: تقدر تستخدم الكود وتنسخه وتعدّله وتدمجه وتنشره وتوزّعه وتبيع نسخ منه، في مشاريع شخصية أو تجارية.",
    licenseCardTitle: "ترخيص MIT",
    licenseCardMark: "MIT",
    licenseCardSub: "للاستخدام الشخصي والتجاري، بشرط إبقاء إشعار حقوق النشر ونص الترخيص في النسخ أو الأجزاء الجوهرية.",
    licenseFeatures: [
      "كل البلوكات الأساسية + الإضافات",
      "٦ ثيمات كاملة (الأبيض النقي + ٣ تصاميم Figma + دافي وليلي)",
      "عربي RTL وإنجليزي LTR، React وVue",
      "الكود بيتنسخ في مشروعك وتعدّله على مزاجك",
    ],
    advancedCardTitle: "العناصر المتقدمة والصفحات",
    advancedCardMark: "MIT",
    advancedCardSub: "نفس شروط MIT تنطبق عليها، والمصدر موجود في النسخة العامة على GitHub وقابل للنسخ بالCLI.",
    advancedFeatures: [
      "٤ بلوكات متقدمة: طابور موافقات، صلاحيات، معالج استيراد، إعدادات وفوترة",
      "٦ صفحات كاملة: لوحة تحكم، طلبات، فاتورة، موافقات، إعدادات، دخول",
      "البرنامج يُقدَّم «كما هو» من غير أي ضمان من أي نوع",
      "أبقِ إشعار حقوق النشر والترخيص مع الكود المنسوخ",
    ],
    licenseNote:
      "أي أرقام أسعار جوه مكوّن الأسعار في الكتالوج دي أمثلة لشكل الكارت في تطبيقك — بدّلها بخططك وأسعارك.",
    includedTitle: "العناصر المتقدمة والصفحات الكاملة",
    notFoundTitle: "الصفحة دي مش موجودة",
    notFoundSub: "الرابط ممكن يكون قديم أو مكتوب غلط. ارجع للرئيسية أو ابحث عن مكوّن.",
    backHome: "ارجع للرئيسية",
    componentNotFound: "مفيش مكوّن بالاسم ده في الكتالوج.",
    loadingPage: "جاري التحميل…",
    search: "ابحث عن مكوّن…",
    heroBadge: "مكتبة واجهات عربية أولًا · React وVue",
    heroTitleA: "من زرار لصفحة كاملة،",
    heroTitleB: "في ",
    heroAccent: "نظام واحد",
    heroTitleC: " متكامل.",
    heroSub:
      "عناصر جاهزة وبلوكات متصلة وصفحات كاملة، تنسخها في مشروعك وتعدّلها براحتك. عربي RTL وإنجليزي من أول سطر، والكود ملكك بترخيص MIT.",
    ctaBrowse: "تصفح الكتالوج",
    heroPreview: "معاينة حية من الكتالوج",
    heroFeatures: ["ترخيص MIT", "React وVue", "TypeScript", "RTL من الأساس"],
    setupHint: "من جوه مشروعك: انسخ GridUI جنبه، والأمر يجهّز الثيمات وملف الإعداد ومجلد المكوّنات. لسه مش منشور على npm.",
    copied: "اتنسخ!",
    copy: "انسخ",
    statBlocks: "بلوك وصفحة جاهزة",
    statCore: "أساسي",
    statExtras: "إضافي",
    statPages: "صفحات كاملة",
    statCategories: "تصنيفات منظمة",
    statCategoriesSub: "من البيانات للصفحات الكاملة",
    statThemes: "ثيمات كاملة",
    statThemesSub: "الأبيض النقي + ٣ Figma + دافي وليلي",
    statLanguages: "عربي RTL وإنجليزي LTR",
    statLanguagesSub: "تبديل فوري من غير إعادة تحميل",
    catalogTitle: "الكتالوج",
    catalogSub: "معاينة حية كاملة لكل مكوّن — ابحث من القائمة الجانبية أو صفِّ بالتصنيف، وافتح أي كارت لتوثيقه الكامل.",
    all: "الكل",
    filterPlaceholder: "صفِّ بالاسم أو الوسم…",
    results: (n: number) => `${formatNumber(n)} عنصر`,
    categories: "التصنيفات",
    clearAll: "مسح كل الفلاتر",
    livePreview: "معاينة حية",
    featured: "مميّز",
    variants: "أشكال العرض",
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
    themesTitle: "ستة ثيمات مختلفة فعلًا",
    themesSub:
      "مش تبديل ألوان: كل ثيم له خطه وهندسته وكثافته. اختر واحدًا ويتغيّر الكتالوج كله فورًا.",
    activeTheme: "الثيم الحالي",
    applyTheme: "طبّق الثيم",
    creditTitle: "المصدر والترخيص",
    creditBody:
      "التصاميم الثلاثة مطبقة من قوالب Figma مرخصة CC BY 4.0: Design System Free UI Kit لـ Husnul Fajri Suhadi (القاعدة الأساسية: Manrope و٧ ألوان براند × ٣ أشكال زوايا)، وKaroon لـ interfacelogic Studio (قواعد RTL)، وCounter لـ DjectStudio (الهدوء الدافي). قيم الـtokens الدقيقة غير منشورة في ملفات Figma، فالقيم هنا إعادة بناء أمينة من الأوضاع والخطوط والوصف المنشور — لا نسخ أصول ولا ادعاء استخراج حرفي.",
    setupTitle: "ابدأ في ثلاث خطوات",
    setupSteps: [
      ["هيّئ المشروع", "أمر init يكتب CSS الثيمات الستة وملف الإعداد ومجلد المكوّنات."],
      ["انسخ العناصر ثم البلوكات", "ابدأ بـ ui-primitives للبنات اليومية، وبعدين أي بلوك متصل أو صفحة كاملة — الاعتماديات بتتنسخ معاها."],
      ["الكود ملكك", "عدّله واربطه ببياناتك بترخيص MIT — لا مكتبة تُثبَّت ولا قفل مورد."],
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
      pure: "الأبيض النقي",
      "figma-kit": "Figma Kit",
      "figma-karoon": "Karoon",
      "figma-counter": "Counter",
      warm: "دافي",
      dark: "ليلي",
    } as Record<ThemeName, string>,
    themeDesc: {
      pure: "هوية GridUI: أبيض نقي، بنفسجي، ولمسة وردية واحدة، وكروت ٢٠px وأزرار كبسولة.",
      "figma-kit": "قاعدة Husnul: Manrope، حدود واضحة، ٧ براندات × ٣ زوايا.",
      "figma-karoon": "RTL أصيل: Noto Sans Arabic، أزرق عميق، كثافة مدمجة.",
      "figma-counter": "هدوء دافي: حبر + برتقالي واحد، أرقام Mono، بطاقات ناعمة.",
      warm: "ورق دافي، زمردي عميق، وبرتقالي واحد للفعل الأساسي.",
      dark: "ليلي دافي بزمردي مضيء — مريح للعيون بالليل.",
    } as Record<ThemeName, string>,
  },
  en: {
    navHome: "Home",
    navComponents: "Catalog",
    navPages: "Full pages",
    navThemes: "Themes",
    navDocs: "Docs",
    navLicense: "License",
    navSetup: "Get started",
    crumb: "Breadcrumb",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menu: "Menu",
    featuredTitle: "Start with the primitives",
    featuredSub: "The first catalog cards are the everyday building blocks, then the connected blocks — every card opens the component's page with its live preview and docs.",
    storyTitle: "Three layers, one system",
    storySub: "Not just a button library, and not locked page templates. Each layer is built on the one before it, with the same theme, direction and keyboard rules.",
    storyLayers: [
      ["1 · Primitives", "Button, Input, Dialog, Table, Pagination, Tooltip and friends — the pieces you touch on every screen, under familiar names with a documented API."],
      ["2 · Connected blocks", "Searchable, sortable, selectable tables; validated forms; approvals; permissions; CSV import and export — real work, not an empty shell."],
      ["3 · Full pages", "Dashboard, orders, invoice, approvals, settings and login — composed from the same primitives and blocks, ready to wire to your data."],
    ] as Array<[string, string]>,
    storyCounts: ["primitives, one page each", "core blocks", "full pages"],
    recipesTitle: "Recipes, ready to compose",
    recipesSub: "Real ways the three layers combine into systems people build every day:",
    recipes: [
      ["Store orders dashboard", "An orders table with search and filters, a detail drawer, bulk actions and toasts — over primitives in the same theme.", "OrdersTable · RowDrawer · BulkActions · Toast"],
      ["Clinic or learning centre", "Appointment calendar, registration form, role permissions and approvals — Arabic RTL from the first screen.", "Calendar · RegisterForm · PermissionGate · ApprovalQueue"],
      ["Finance & invoicing", "A debit/credit ledger with running balance, a printable invoice page, and CSV export with clean Arabic headers.", "FinanceTable · InvoicePage · ExportMenu"],
    ] as Array<[string, string, string]>,
    migrationTitle: "Component names and where they live",
    migrationSub: "Every element under its familiar name, and where it lives in GridUI. The API is documented on each component page, so check the props before use.",
    migrationHeaders: ["Component", "In GridUI", "Note"],
    migrationRows: [
      ["Button / Input / Select / Checkbox / Switch / Avatar / Card", "Same names in primitives", "Each one on its own page, with its variants"],
      ["Badge / Alert / Label / Separator", "Same names in ui-primitives", "Tones and status dots"],
      ["Dialog", "Dialog over Modal", "DialogTrigger and DialogContent with title/description"],
      ["Sheet / Drawer", "Sheet or Drawer", "Logical side: end is left in RTL"],
      ["DropdownMenu", "DropdownMenu with GridUI menu rules", "Trigger is a prop; items are DropdownMenuItem"],
      ["Tabs / Accordion", "Tabs and Accordion in extras", "Plus Collapsible for a single fold"],
      ["Calendar / Command", "Calendar and CommandPalette in extras", "⌘K search, full keyboard flow"],
      ["Toast", "useToasts + ToastStack", "Undo action, pause on hover/focus"],
      ["Skeleton / Progress", "Skeleton in extras, ProgressBar", "Progress is an alias of ProgressBar"],
      ["Table", "Table primitives in ui-primitives", "For the full job: resource-table and table-suite"],
      ["Form", "Field + ResourceForm", "Validation and a clickable error summary"],
      ["Pagination / Breadcrumb / Tooltip / Popover", "Same names in ui-primitives", "PaginationBar ready-made with smart gaps"],
      ["RadioGroup / Slider / Toggle / InputOTP / Carousel", "Same names in ui-primitives", "Controlled and uncontrolled, full keyboard"],
    ] as Array<[string, string, string]>,
    migrationNote: "Start with ui-primitives for the everyday pieces, then add the blocks you need — every component is documented on its own page with props and variants.",
    viewCatalog: "View the full catalog",
    exploreTitle: "Explore GridUI",
    explore: [
      ["Catalog", "Every component with a live preview, filters and search."],
      ["Full pages", "Dashboard, orders, invoices and approvals — ready-made pages."],
      ["Themes", "Six complete themes: Pure White, 3 licensed Figma designs, warm and dark."],
      ["Docs", "Start in three steps, plus the docs index for every component."],
      ["License", "MIT license — use, modify and distribute."],
    ] as Array<[string, string]>,
    pagesTitle: "Full pages",
    pagesSub:
      "Complete pages composed from GridUI blocks: dashboard, orders, invoice, approvals, settings and login, with source in the public package under the MIT license.",
    pagesCta: "See the license",
    docsTitle: "Documentation",
    docsSub: "Start here, then open any component's page for its live preview, install command and props.",
    docsIndexTitle: "Component index",
    docsIndexSub: "Every component has its own page with a direct, shareable link.",
    cliTitle: "CLI commands",
    cliRows: [
      ["node ../grid-ui/bin/gridui.mjs init", "Writes the six themes' CSS, config and blocks folder."],
      ["node ../grid-ui/bin/gridui.mjs add ui-primitives", "Copies the primitives plus the primitives foundation they depend on."],
      ["node ../grid-ui/bin/gridui.mjs add resource-table", "Copies any component's source into your project — you own it."],
      ["node ../grid-ui/bin/gridui.mjs list", "Lists every block."],
      ["node ../grid-ui/bin/gridui.mjs info resource-table", "Details for one block before you copy it."],
    ] as Array<[string, string]>,
    licenseTitle: "License",
    licenseSub:
      "GridUI is MIT-licensed: use, copy, modify, merge, publish, distribute, sublicense and sell copies of the code, in personal or commercial projects.",
    licenseCardTitle: "MIT License",
    licenseCardMark: "MIT",
    licenseCardSub: "For personal and commercial use, provided the copyright notice and license text stay in all copies or substantial portions.",
    licenseFeatures: [
      "All core blocks + extras",
      "6 complete themes (Pure White + 3 Figma designs + warm & dark)",
      "Arabic RTL & English LTR, React & Vue",
      "Code copies into your project, yours to edit",
    ],
    advancedCardTitle: "Advanced blocks & pages",
    advancedCardMark: "MIT",
    advancedCardSub: "The same MIT terms cover them; source is in the public GitHub package and copyable with the CLI.",
    advancedFeatures: [
      "4 advanced blocks: approval queue, permissions, import wizard, settings & billing",
      "6 full pages: dashboard, orders, invoice, approvals, settings, login",
      "The software is provided \u201cas is\u201d, without warranty of any kind",
      "Keep the copyright and license notice with the copied code",
    ],
    licenseNote:
      "Any prices inside the Pricing component in the catalog illustrate the card for your app — swap in your own plans and prices.",
    includedTitle: "Advanced blocks & full pages",
    notFoundTitle: "This page does not exist",
    notFoundSub: "The link may be old or mistyped. Go home, or search for a component.",
    backHome: "Back to home",
    componentNotFound: "No component with that name in the catalog.",
    loadingPage: "Loading…",
    search: "Search components…",
    heroBadge: "Arabic-first UI library · React & Vue",
    heroTitleA: "From a button to a full page,",
    heroTitleB: "in ",
    heroAccent: "one complete",
    heroTitleC: " system.",
    heroSub:
      "Ready primitives, connected blocks and complete pages — copy them into your project and edit freely. Arabic RTL and English from the first line, and the code is yours under MIT.",
    ctaBrowse: "Browse the catalog",
    heroPreview: "Live from the catalog",
    heroFeatures: ["MIT licensed", "React & Vue", "TypeScript", "RTL built in"],
    setupHint: "From inside your app: clone GridUI beside it and initialise themes, config and the blocks folder. Not on npm yet.",
    copied: "Copied!",
    copy: "Copy",
    statBlocks: "ready blocks & pages",
    statCore: "core",
    statExtras: "extras",
    statPages: "full pages",
    statCategories: "organised categories",
    statCategoriesSub: "data to complete pages",
    statThemes: "complete themes",
    statThemesSub: "Pure White + 3 Figma + warm & dark",
    statLanguages: "Arabic RTL & English LTR",
    statLanguagesSub: "instant switch, no reload",
    catalogTitle: "Catalog",
    catalogSub:
      "A complete live preview of every component — search from the sidebar or filter by category, and open any card for its full docs.",
    all: "All",
    filterPlaceholder: "Filter by name or tag…",
    results: (n: number) => `${formatNumber(n)} items`,
    categories: "Categories",
    clearAll: "Clear all filters",
    livePreview: "Live preview",
    featured: "Featured",
    variants: "Variants",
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
    themesTitle: "Six themes, genuinely different personalities",
    themesSub:
      "Not a colour swap: each theme has its own type, geometry, density and borders. Pick one and the whole site and catalog change instantly.",
    activeTheme: "Current theme",
    applyTheme: "Apply theme",
    creditTitle: "Source & licence",
    creditBody:
      "The three designs are applied from Figma templates licensed CC BY 4.0: Design System Free UI Kit by Husnul Fajri Suhadi (the base: Manrope, 7 brand colours × 3 corner shapes), Karoon by interfacelogic Studio (RTL rules), and Counter by DjectStudio (warm calm). Exact token values are not published in the Figma files, so values here are faithful reconstructions from the published modes, fonts and descriptions — no copied assets, no claim of literal token extraction.",
    setupTitle: "Start in three steps",
    setupSteps: [
      ["Initialise", "The init command writes the six themes' CSS, config and blocks folder."],
      ["Copy primitives, then blocks", "Start with ui-primitives for the everyday pieces, then any connected block or full page — dependencies copy along."],
      ["You own the code", "Edit it and wire your data under MIT — no installed library, no vendor lock-in."],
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
      pure: "Pure White",
      "figma-kit": "Figma Kit",
      "figma-karoon": "Karoon",
      "figma-counter": "Counter",
      warm: "Warm",
      dark: "Dark",
    } as Record<ThemeName, string>,
    themeDesc: {
      pure: "The GridUI identity: pure white, violet, one pink touch, 20px cards and pill buttons.",
      "figma-kit": "The Husnul base: Manrope, clear borders, 7 brands × 3 shapes.",
      "figma-karoon": "RTL-native: Noto Sans Arabic, deep blue, compact density.",
      "figma-counter": "Warm calm: ink + one orange, mono numerals, soft cards.",
      warm: "Warm paper, deep emerald, one orange action.",
      dark: "Warm dark with glowing emerald — easy on the eyes at night.",
    } as Record<ThemeName, string>,
  },
} as const;

type Copy = (typeof t)["ar"] | (typeof t)["en"];

const THEME_SWATCH: Record<ThemeName, [string, string]> = {
  pure: ["#5B4BDB", "#FFFFFF"],
  "figma-kit": ["#2563eb", "#ffffff"],
  "figma-karoon": ["#1e40af", "#dbeafe"],
  "figma-counter": ["#1c1917", "#fdeadd"],
  warm: ["#0B6B4F", "#FAF7F0"],
  dark: ["#2fbf9b", "#0d1411"],
};

const KIT_BRAND_SWATCH: Record<KitBrand, string> = {
  blue: "#2563eb", indigo: "#4f46e5", violet: "#7c3aed", green: "#15803d",
  teal: "#0f766e", orange: "#c2410c", rose: "#be123c",
};

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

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
      <div className="flex max-w-4xl items-center gap-3 rounded-[20px] border border-line bg-surface px-5 py-4 shadow-card">
        <Palette size={18} className="shrink-0 text-primary" />
        <p className="text-[15px] leading-relaxed">
          <strong className="font-bold">{copy.themeNames[theme]}</strong>
          <span className="text-muted"> — {copy.themeDesc[theme]}</span>
        </p>
      </div>
    );
  }
  return (
    <div
      className="rounded-[20px] border border-line bg-surface px-5 py-4 shadow-card"
      role="group"
      aria-label={copy.kitModes}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <span className="flex items-center gap-2 text-[15px] font-bold">
          <Palette size={18} className="text-primary" />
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
                "flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-110",
                kitBrand === brand && "ring-2 ring-primary ring-offset-2 ring-offset-surface",
              )}
            >
              <span
                aria-hidden
                className="rounded-full border border-line"
                style={{ background: KIT_BRAND_SWATCH[brand], width: 20, height: 20 }}
              />
            </button>
          ))}
        </div>
        <p className="hidden min-w-0 flex-1 text-[14px] leading-relaxed text-muted xl:block">
          {copy.themeDesc["figma-kit"]}
        </p>
        <div
          className="ms-auto flex items-center gap-1 rounded-full border border-line bg-paper p-1"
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
                "min-h-9 rounded-full px-4 text-[14px] font-semibold transition-colors",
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

export function DemoShell({ catalog }: { catalog: Catalog | null }) {
  // `catalog` is null while its lazy chunk loads (see App.tsx); the
  // shell (hero, themes, locale, search) renders immediately.
  const items = catalog?.items ?? [];
  const categories = catalog?.categories ?? [];
  const [locale, setLocale] = useState<Locale>(
    () => fromUrl("lang", ["ar", "en"] as const) ?? stored("gridui-locale", ["ar", "en"] as const, "ar"),
  );
  const [theme, setTheme] = useState<ThemeName>(
    () => fromUrl("theme", THEMES) ?? stored("gridui-theme-v3", THEMES, "pure"),
  );
  const [kitBrand, setKitBrand] = useState<KitBrand>(
    () => fromUrl("brand", KIT_BRANDS) ?? stored("gridui-kit-brand", KIT_BRANDS, "blue"),
  );
  const [kitShape, setKitShape] = useState<KitShape>(
    () => fromUrl("shape", KIT_SHAPES) ?? stored("gridui-kit-shape", KIT_SHAPES, "rounded"),
  );
  const [activeCategory, setActiveCategory] = useState<string>("all");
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
      license: copy.navLicense,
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
      window.localStorage.setItem("gridui-theme-v3", theme);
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
  // #/pages, #/themes, #/docs, #/license. Legacy single-page hashes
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
    (id: string, variant?: string) => navigate(ROUTES.component(id, variant)),
    [navigate],
  );

  const matches = useCallback((item: Catalog["items"][number], q: string) => {
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    return [
      item.id, item.title.ar, item.title.en, item.description.ar,
      item.description.en, ...(item.tags ?? []), variantSearchText(item),
    ]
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
            matches(item, query),
        )
        .sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false)),
    [items, activeCategory, query, matches],
  );

  const countFor = (categoryId: string) =>
    items.filter((item) => item.categoryId === categoryId).length;

  /** Search (⌘K) goes straight to the component's own page. */
  const jumpTo = useCallback(
    (id: string, variant?: string) => {
      setPaletteOpen(false);
      openComponent(id, variant);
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

  const hasFilters = activeCategory !== "all" || query.trim() !== "";
  const clearFilters = () => {
    setQuery("");
    setActiveCategory("all");
  };

  const componentItem =
    route.name === "component" ? items.find((item) => item.id === route.id) : undefined;
  const pageItems = items.filter((item) => item.categoryId === "pages");
  const advancedItems = items.filter((item) => ["approval-queue","permission-gate","import-wizard","settings-billing"].includes(item.id) || item.categoryId === "pages");
  const featuredItems = items.filter((item) => item.featured).slice(0, 4);
  const heroPreviewItems = ["button", "input", "pagination"]
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is CatalogItem => Boolean(item));
  // Honest layer counts for the home story, straight from the catalog.
  const storyCounts = [
    items.filter((item) => item.categoryId === "primitives").length,
    counts?.core ?? 0,
    counts?.pages ?? pageItems.length,
  ];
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
    { href: ROUTES.license, label: copy.navLicense, icon: ScrollText, active: route.name === "license" },
  ];

  /** One catalog card — shared by home (featured), catalog and pages.
   *  "wide" items span two grid columns (tables/forms stay readable);
   *  on the pages grid every card is one column so complete pages sit
   *  side by side on wide screens instead of stretching full-width. */
  const renderCard = (item: CatalogItem, layout: "wide" | "page" = "wide") => {
    const variants = itemVariants(item);
    const category = categories.find((c) => c.id === item.categoryId);
    return (
      <article
        key={item.id}
        id={`catalog-${item.id}`}
        className={cn(
          "gui-catalog-card flex h-full min-w-0 scroll-mt-24 flex-col overflow-hidden border border-line bg-surface transition-colors hover:border-primary/50",
          layout === "wide" && item.span === "full" && "md:col-span-2",
        )}
      >
        <header className="px-6 pb-4 pt-6">
          <p className="text-[13px] font-bold text-primary">
            {category?.label[locale]}
            {item.featured && <span className="text-muted"> · {copy.featured}</span>}
          </p>
          <h3 className="mt-1.5 truncate text-[18px] font-bold leading-snug">
            <a
              href={ROUTES.component(item.id)}
              className="transition-colors hover:text-primary"
              title={item.title[locale]}
            >
              {item.title[locale]}
            </a>
          </h3>
          <p className="mt-1.5 line-clamp-2 min-h-[52px] text-[15px] leading-relaxed text-muted">
            {item.description[locale]}
          </p>
          {variants.length > 0 && (
            <p className="mt-2.5 text-[14px] font-medium text-muted">
              <a
                href={ROUTES.component(item.id)}
                className="transition-colors hover:text-primary"
                aria-label={`${copy.variants}: ${item.title[locale]}`}
              >
                {formatNumber(variants.length)} {copy.variants}
              </a>
            </p>
          )}
        </header>

        {/* Controlled live preview: one fixed stage height for every
            card, scrolling inside itself — wide tables sideways,
            tall pages vertically. Nothing explodes, nothing clips. */}
        <div
          tabIndex={0}
          aria-label={`${copy.livePreview}: ${item.title[locale]}`}
          className={cn(
            "gui-preview-stage min-w-0 border-t border-line bg-surface-2 px-5 py-5",
            layout === "page" && "gui-preview-stage--page",
          )}
        >
          <div className="min-w-0">{item.render({ locale, dir, theme })}</div>
        </div>

        <footer className="mt-auto flex items-center gap-3 px-6 py-4">
          {item.installCommand ? (
            <span dir="ltr" className="flex min-w-0 flex-1 items-center gap-2">
              <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-muted">
                <span className="font-semibold text-primary">$ </span>
                {item.installCommand}
              </code>
              <CopyButton
                text={item.installCommand}
                label={copy.copy}
                copiedLabel={copy.copied}
                iconOnly
                className="h-9 w-9 justify-center rounded-full border border-line text-muted hover:border-primary hover:text-primary"
              />
            </span>
          ) : (
            <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-muted" dir="ltr">
              MIT
            </span>
          )}
          <a
            href={ROUTES.component(item.id)}
            aria-label={`${copy.docs}: ${item.title[locale]}`}
            className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-bold text-primary transition-colors hover:text-ink"
          >
            {copy.docs}
            <ForwardIcon size={15} aria-hidden />
          </a>
        </footer>
      </article>
    );
  };


  /** Detailed side navigation lives on internal pages only — the home
   *  page keeps a light topbar with plain links, no sidebar at all. */
  const showSidebar = ["catalog", "component", "pages", "themes", "docs", "license"].includes(route.name);
  const isHome = route.name === "home";

  // Mobile drawer (internal pages): Esc closes, page scroll locks.
  useEffect(() => {
    if (!menuOpen || !showSidebar) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [menuOpen, showSidebar]);

  const componentCategory = componentItem
    ? categories.find((c) => c.id === componentItem.categoryId)
    : undefined;
  const crumbs: Array<{ label: string; href?: string }> =
    route.name === "component"
      ? [
          componentItem?.categoryId === "pages"
            ? { label: copy.navPages, href: ROUTES.pages }
            : { label: copy.navComponents, href: ROUTES.catalog },
          ...(componentCategory && componentItem?.categoryId !== "pages"
            ? [{ label: componentCategory.label[locale] }]
            : []),
          { label: componentItem?.title[locale] ?? route.id },
        ]
      : route.name === "catalog"
        ? [{ label: copy.navHome, href: ROUTES.home }, { label: copy.navComponents }]
        : route.name === "pages"
          ? [{ label: copy.navHome, href: ROUTES.home }, { label: copy.navPages }]
          : route.name === "themes"
            ? [{ label: copy.navHome, href: ROUTES.home }, { label: copy.navThemes }]
            : route.name === "docs"
              ? [{ label: copy.navHome, href: ROUTES.home }, { label: copy.navDocs }]
              : route.name === "license"
                ? [{ label: copy.navHome, href: ROUTES.home }, { label: copy.navLicense }]
                : [{ label: copy.navHome, href: ROUTES.home }, { label: copy.notFoundTitle }];

  return (
    <div className="gui-demo min-h-screen bg-paper text-ink">
      <div className="flex min-h-screen w-full items-stretch">
        {showSidebar && (
          <aside className="gui-sidebar sticky top-0 hidden h-dvh w-[300px] shrink-0 flex-col border-e border-line bg-surface lg:flex">
            <SidebarNav
              locale={locale}
              route={route}
              categories={categories}
              items={items}
              catalogLoaded={catalog !== null}
              idPrefix="side"
              query={query}
              onQueryChange={setQuery}
            />
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* ---------- Topbar: logo, nav inside a soft capsule,
              breadcrumb on internal pages, language + start CTA ---------- */}
          <header className="gui-shell-header glass sticky top-0 z-40 border-b border-line">
            <div className="flex h-[72px] w-full items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-10">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls={showSidebar ? "mobile-drawer" : "mobile-nav"}
                aria-label={menuOpen ? copy.closeMenu : copy.openMenu}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface transition-colors hover:border-primary lg:hidden"
              >
                {menuOpen && !showSidebar ? <X size={17} /> : <Menu size={17} />}
              </button>

              {!showSidebar && (
                <a href={ROUTES.home} className="flex shrink-0 items-center gap-2" aria-label="GridUI">
                  <Logo size={34} />
                  <span className="text-[19px] font-extrabold sm:text-[20px]" dir="ltr">
                    GridUI
                  </span>
                </a>
              )}

              <nav
                aria-label={copy.menu}
                className={cn(
                  "gui-top-nav hidden items-center gap-1 text-[15px] font-semibold text-muted",
                  isHome ? "ms-4 lg:flex" : "mx-auto xl:flex",
                )}
              >
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={link.active ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap rounded-full px-3 py-1.5 transition-colors hover:text-ink",
                      link.active && "font-extrabold text-ink",
                    )}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              {!isHome && (
                <nav aria-label={copy.crumb} className="min-w-0 xl:order-first">
                  <ol className="flex min-w-0 items-center gap-2 text-[15px]">
                    {crumbs.map((crumb, i) => {
                      const last = i === crumbs.length - 1;
                      return (
                        <li
                          key={`${crumb.label}-${i}`}
                          className={cn("min-w-0 items-center gap-1.5", last ? "flex" : "hidden sm:flex")}
                        >
                          {i > 0 && (
                            <ChevronRight size={14} aria-hidden className="shrink-0 text-muted rtl:rotate-180" />
                          )}
                          {crumb.href && !last ? (
                            <a href={crumb.href} className="shrink-0 font-medium text-muted transition-colors hover:text-primary">
                              {crumb.label}
                            </a>
                          ) : (
                            <span
                              aria-current={last ? "page" : undefined}
                              className={cn("truncate", last ? "font-bold" : "font-medium text-muted")}
                            >
                              {crumb.label}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              )}

              <div className="ms-auto flex shrink-0 items-center gap-2 sm:gap-3">
                {!showSidebar && (
                  <button
                    type="button"
                    onClick={() => setPaletteOpen(true)}
                    aria-label={copy.search}
                    className="flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-[15px] text-muted transition-colors hover:border-primary hover:text-ink"
                  >
                    <Search size={17} className="shrink-0" />
                    <kbd
                      dir="ltr"
                      className="hidden shrink-0 font-mono text-[12px] font-semibold text-muted md:inline"
                    >
                      ⌘K
                    </kbd>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
                  className="flex h-10 items-center gap-2 rounded-full px-3 text-[15px] font-bold text-muted transition-colors hover:text-ink"
                  aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
                >
                  <Languages size={17} className="text-primary" />
                  {locale === "ar" ? "EN" : "عربي"}
                </button>

                <a
                  href={ROUTES.docs}
                  className="hidden h-11 items-center rounded-full bg-primary px-6 text-[15px] font-bold text-primary-ink transition-colors hover:brightness-110 md:inline-flex"
                >
                  {copy.navSetup}
                </a>
              </div>
            </div>

            {/* Home / not-found mobile menu: plain page links, no sidebar */}
            {!showSidebar && menuOpen && (
              <nav
                id="mobile-nav"
                aria-label={copy.menu}
                className="border-t border-line bg-surface px-4 py-3 sm:px-6 lg:hidden"
              >
                <ul className="grid grid-cols-2 gap-1">
                  {navLinks.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        aria-current={link.active ? "page" : undefined}
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          "flex min-h-11 items-center gap-2.5 rounded-[12px] px-3.5 text-[15px] font-semibold transition-colors",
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

          <main id="top" className="min-w-0 flex-1">
        {route.name === "component" ? (
          componentItem ? (
            <Suspense
              fallback={
                <p className="w-full px-4 py-20 text-center text-[15px] text-muted sm:px-6 lg:px-10">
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
                variant={route.name === "component" ? route.variant : undefined}
                onVariantChange={(variant) =>
                  navigate(ROUTES.component(componentItem.id, variant))
                }
              />
            </Suspense>
          ) : catalog === null ? (
            <p
              className="w-full px-4 py-20 text-center text-[15px] text-muted sm:px-6 lg:px-10"
              role="status"
            >
              {copy.loadingPage}
            </p>
          ) : (
            <>            {/* ---------- Not found ---------- */}
            <section className="w-full px-4 py-20 text-center sm:px-6 lg:px-10">
              <SearchX size={36} className="mx-auto text-muted" aria-hidden />
              <h1 className="mt-4 text-[20px] font-bold tracking-tight lg:text-[23px]">{copy.notFoundTitle}</h1>
              <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-muted">
                {copy.componentNotFound}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={ROUTES.home}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-action px-6 text-[15px] font-bold text-action-ink transition-colors hover:brightness-105"
                >
                  <Home size={15} />
                  {copy.backHome}
                </a>
                <a
                  href={ROUTES.catalog}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-6 text-[15px] font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  {copy.viewCatalog}
                </a>
              </div>
            </section>
            </>
          )
        ) : route.name === "home" ? (
          <>
            {/* ---------- Home hero: centered, gradient word, real preview panel ---------- */}
            <section className="gui-hero">
              <div className="w-full px-4 pb-16 pt-14 text-center sm:px-6 lg:px-10 lg:pb-20 lg:pt-[72px]">
                <span className="gui-hero-badge inline-block rounded-full border border-line bg-surface px-5 py-2 text-[14.5px] font-bold text-muted">
                  {copy.heroBadge}
                </span>
                <h1 className="gui-hero-title mx-auto mt-7 max-w-4xl text-[38px] font-extrabold leading-[1.3] sm:text-[52px] lg:text-[68px] lg:leading-[1.25]">
                  {copy.heroTitleA}
                  <br />
                  {copy.heroTitleB}<span className="gui-hero-accent">{copy.heroAccent}</span>{copy.heroTitleC}
                </h1>
                <p className="mx-auto mt-6 max-w-[760px] text-[18px] leading-[1.9] text-muted sm:text-[20px]">
                  {copy.heroSub}
                </p>
                <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                  <a
                    href={ROUTES.catalog}
                    className="gui-hero-cta inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-primary px-8 text-[16px] font-bold text-primary-ink transition-colors"
                  >
                    {copy.ctaBrowse}
                    <ForwardIcon size={17} aria-hidden />
                  </a>
                  <a
                    href={ROUTES.pages}
                    className="gui-hero-ghost inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-line bg-surface px-8 text-[16px] font-bold transition-colors hover:border-primary hover:text-primary"
                  >
                    {copy.navPages}
                  </a>
                </div>
                <div
                  dir="ltr"
                  className="gui-code mx-auto mt-8 flex h-[52px] w-full max-w-xl items-center gap-2.5 overflow-hidden rounded-[14px] px-5 text-start"
                >
                  <span className="font-mono text-[15px] font-semibold" style={{ color: "#B9AEFF" }}>$</span>
                  <code className="min-w-0 flex-1 truncate whitespace-nowrap font-mono text-[13.5px] font-medium">
                    {SETUP_COMMAND}
                  </code>
                  <CopyButton
                    text={SETUP_COMMAND}
                    label={copy.copy}
                    copiedLabel={copy.copied}
                    className="shrink-0 rounded-full bg-white/10 px-3.5 py-1.5 text-[14px] text-white hover:bg-white/20"
                  />
                </div>
                <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-muted">{copy.setupHint}</p>
                <p className="mt-4 text-[14px] font-medium text-muted">
                  {copy.heroFeatures.join("  ·  ")}
                </p>

                <dl className="mt-12 flex flex-wrap items-start justify-center gap-x-14 gap-y-7">
                  {stats.map((stat) => (
                    <div key={stat.label} className="min-w-0">
                      <dd className="gui-stat-value text-[30px] font-extrabold leading-none">{stat.value}</dd>
                      <dt className="mt-2 text-[15px] font-semibold text-muted">{stat.label}</dt>
                      {stat.sub && <dd className="mt-1 text-[13.5px] leading-relaxed text-muted">{stat.sub}</dd>}
                    </div>
                  ))}
                </dl>

                {/* Real catalog previews in one big panel */}
                <div className="gui-hero-preview mx-auto mt-14 min-w-0 max-w-[1180px] overflow-hidden rounded-[20px] border border-line bg-surface text-start shadow-card">
                  <p className="border-b border-line px-6 py-4 text-[14px] font-bold text-muted">
                    {copy.heroPreview}
                  </p>
                  {catalog === null ? (
                    <p className="px-6 py-14 text-center text-[15px] text-muted" role="status">
                      {copy.catalogLoading}
                    </p>
                  ) : (
                    <div className="divide-y divide-line">
                      {heroPreviewItems.map((item) => (
                        <div key={item.id} className="px-6 py-6 sm:px-8">
                          <p className="mb-3 text-[13px] font-bold text-primary">
                            <a href={ROUTES.component(item.id)} className="hover:text-ink">
                              {item.title[locale]}
                            </a>
                          </p>
                          <div className="min-w-0">
                            {item.render({ locale, dir, theme })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* ---------- Home: three layers story ---------- */}
            <section className="w-full px-4 sm:px-6 lg:px-10 pb-4 pt-16">
              <h2 className="gui-section-title">{copy.storyTitle}</h2>
              <p className="gui-lede mt-2 max-w-3xl">{copy.storySub}</p>
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {copy.storyLayers.map(([title, body], i) => (
                  <article key={title} className="rounded-[20px] border border-line bg-surface p-6 shadow-card">
                    <h3 className="text-[17px] font-bold">{title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
                    {catalog !== null && storyCounts[i] > 0 && (
                      <p className="mt-4 text-[15px] font-bold text-primary">
                        {formatNumber(storyCounts[i])} {copy.storyCounts[i]}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* ---------- Home: featured + explore ---------- */}
            <section className="w-full px-4 sm:px-6 lg:px-10 pb-4 pt-16">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="gui-section-title">{copy.featuredTitle}</h2>
                  <p className="gui-lede mt-2 max-w-2xl">{copy.featuredSub}</p>
                </div>
                <a
                  href={ROUTES.catalog}
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-6 text-[15px] font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  {copy.viewCatalog}
                  <ForwardIcon size={15} />
                </a>
              </div>
              {catalog === null ? (
                <p className="py-14 text-center text-[15px] text-muted" role="status">
                  {copy.catalogLoading}
                </p>
              ) : (
                <div className="mt-6 grid grid-flow-dense gap-5 md:grid-cols-2 min-[1600px]:grid-cols-4">
                  {featuredItems.map((item) => renderCard(item))}
                </div>
              )}
            </section>

            {/* ---------- Home: recipes ---------- */}
            <section className="w-full px-4 sm:px-6 lg:px-10 pb-4 pt-16">
              <h2 className="gui-section-title">{copy.recipesTitle}</h2>
              <p className="gui-lede mt-2 max-w-3xl">{copy.recipesSub}</p>
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {copy.recipes.map(([title, body, parts]) => (
                  <article key={title} className="rounded-[20px] border border-line bg-surface p-6 shadow-card">
                    <h3 className="text-[17px] font-bold">{title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
                    <p dir="ltr" className="mt-4 text-start font-mono text-[13px] leading-relaxed text-primary">{parts}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="w-full px-4 sm:px-6 lg:px-10 pb-20 pt-16">
              <h2 className="gui-section-title">{copy.exploreTitle}</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
                {[ROUTES.catalog, ROUTES.pages, ROUTES.themes, ROUTES.docs, ROUTES.license].map(
                  (href, i) => (
                    <a
                      key={href}
                      href={href}
                      className="group rounded-[20px] border border-line bg-surface p-6 shadow-card transition-colors hover:border-primary/60"
                    >
                      <span className="flex items-center justify-between gap-2 text-[17px] font-bold">
                        {copy.explore[i][0]}
                        <ForwardIcon
                          size={15}
                          className="shrink-0 text-primary transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5"
                        />
                      </span>
                      <span className="mt-2 block text-[15px] leading-relaxed text-muted">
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
            {/* ---------- Catalog ---------- */}
            <section id="catalog" className="w-full scroll-mt-20 px-4 pb-20 pt-12 sm:px-6 lg:px-10">
              <h1 className="gui-page-title">{copy.catalogTitle}</h1>
              <p className="gui-lede mt-2 max-w-2xl">{copy.catalogSub}</p>

              <nav
                aria-label={copy.categories}
                className="scrollbar-none -mx-4 mt-9 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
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
                      "flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-5 py-2 text-[15px] transition-colors",
                      activeCategory === cat.id
                        ? "border-ink bg-ink font-bold text-paper"
                        : "border-line bg-surface font-semibold text-muted hover:border-primary hover:text-ink",
                    )}
                  >
                    <span className="whitespace-nowrap">{cat.label}</span>
                    <span
                      className={cn(
                        "text-[13px] font-medium tabular-nums",
                        activeCategory === cat.id ? "text-paper/70" : "text-muted",
                      )}
                    >
                      {formatNumber(cat.count)}
                    </span>
                  </button>
                ))}
              </nav>

              <div className="mt-5 flex min-h-8 flex-wrap items-center gap-4">
                {catalog && (
                  <p className="text-[15px] font-medium text-muted" aria-live="polite">
                    {copy.results(visibleItems.length)}
                  </p>
                )}
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[14px] font-semibold text-primary transition-colors hover:bg-primary-soft"
                  >
                    <X size={14} aria-hidden />
                    {copy.clearAll}
                  </button>
                )}
              </div>

              {catalog === null ? (
                <div className="mt-5 grid gap-5 md:grid-cols-2 2xl:grid-cols-3 min-[2100px]:grid-cols-4" role="status" aria-label={copy.catalogLoading}>
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-[410px] animate-pulse rounded-[20px] border border-line bg-surface p-6">
                      <div className="h-4 w-1/3 rounded bg-surface-2" />
                      <div className="mt-3 h-5 w-2/3 rounded bg-surface-2" />
                      <div className="mt-6 h-64 rounded-[14px] bg-surface-2" />
                    </div>
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="mt-5 rounded-[20px] border border-dashed border-line bg-surface px-6 py-16 text-center">
                  <Blocks size={32} className="mx-auto text-primary" />
                  <h3 className="mt-4 text-[18px] font-bold">{copy.comingTitle}</h3>
                  <p className="mx-auto mt-2 max-w-md text-[15px] text-muted">{copy.comingSub}</p>
                </div>
              ) : visibleItems.length === 0 ? (
                <div className="mt-5 rounded-[20px] border border-dashed border-line bg-surface px-6 py-16 text-center">
                  <SearchX size={32} className="mx-auto text-muted" />
                  <h3 className="mt-4 text-[18px] font-bold">{copy.emptyTitle}</h3>
                  <p className="mt-2 text-[15px] text-muted">{copy.emptySub}</p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-[15px] font-semibold text-primary-ink transition-colors hover:brightness-110"
                  >
                    {copy.clearFilter}
                  </button>
                </div>
              ) : (
                <div className="mt-5 grid grid-flow-dense gap-5 md:grid-cols-2 2xl:grid-cols-3 min-[2100px]:grid-cols-4">
                  {visibleItems.map((item) => renderCard(item))}
                </div>
              )}
            </section>

          </>
        ) : route.name === "pages" ? (
          <>            {/* ---------- Full pages ---------- */}
            <section className="w-full px-4 sm:px-6 lg:px-10 pb-20 pt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                  <h1 className="gui-page-title">{copy.pagesTitle}</h1>
                  <p className="gui-lede mt-2 max-w-3xl">{copy.pagesSub}</p>
                </div>
                <a
                  href={ROUTES.license}
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-6 text-[15px] font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  <ScrollText size={16} className="text-primary" />
                  {copy.pagesCta}
                </a>
              </div>
              {catalog === null ? (
                <p className="py-14 text-center text-[15px] text-muted" role="status">
                  {copy.catalogLoading}
                </p>
              ) : (
                <div className="mt-8 grid gap-5 xl:grid-cols-2">
                  {pageItems.map((item) => renderCard(item, "page"))}
                </div>
              )}
            </section>
          </>
        ) : route.name === "themes" ? (
          <>            {/* ---------- Themes gallery + credit ---------- */}
            <section>
              <div className="w-full px-4 py-12 sm:px-6 lg:px-10">
                <h1 className="gui-page-title">{copy.themesTitle}</h1>
                <p className="gui-lede mt-2 max-w-2xl">{copy.themesSub}</p>
                <div className="mt-8">
                  <CustomizeStrip
                    copy={copy}
                    theme={theme}
                    kitBrand={kitBrand}
                    setKitBrand={setKitBrand}
                    kitShape={kitShape}
                    setKitShape={setKitShape}
                  />
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {THEMES.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setTheme(name)}
                      aria-pressed={theme === name}
                      aria-label={`${copy.applyTheme}: ${copy.themeNames[name]}`}
                      className={cn(
                        "group rounded-[20px] border bg-surface p-5 text-start shadow-card transition-colors",
                        theme === name
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-line hover:border-primary/50",
                      )}
                    >
                      <span
                        aria-hidden
                        className="flex h-20 flex-col justify-between border border-line p-3.5"
                        style={{
                          background: THEME_SWATCH[name][1],
                          borderRadius:
                            name === "pure" ? 20 : name === "figma-counter" ? 18 : name === "figma-karoon" ? 12 : 14,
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
                              borderRadius: name === "pure" || name === "figma-counter" ? 999 : 7,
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
                      <span className="mt-4 flex items-center gap-2 text-[16px] font-bold">
                        {copy.themeNames[name]}
                        {theme === name && (
                          <span className="inline-flex items-center gap-1 text-[13px] font-bold text-primary">
                            <Check size={14} aria-hidden />
                            {copy.activeTheme}
                          </span>
                        )}
                      </span>
                      <span className="mt-1.5 block text-[14px] leading-relaxed text-muted">
                        {copy.themeDesc[name]}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-8 rounded-[20px] border border-line bg-surface px-6 py-5">
                  <h3 className="text-[15px] font-bold">{copy.creditTitle} · CC BY 4.0</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted xl:columns-2 xl:gap-12">
                    {copy.creditBody}
                  </p>
                </div>
              </div>
            </section>

          </>
        ) : route.name === "docs" ? (
          <>            {/* ---------- Docs ---------- */}
            <section>
              <div className="w-full px-4 pb-2 pt-12 sm:px-6 lg:px-10">
                <h1 className="gui-page-title">{copy.docsTitle}</h1>
                <p className="gui-lede mt-2 max-w-2xl">{copy.docsSub}</p>
                <div dir="ltr" className="gui-code mt-7 flex h-12 w-full max-w-4xl items-center gap-2.5 overflow-hidden rounded-[14px] px-4">
                  <span className="font-mono text-[15px] font-semibold" style={{ color: "#B9AEFF" }}>$</span>
                  <code className="min-w-0 flex-1 truncate whitespace-nowrap font-mono text-[13.5px] font-medium">
                    {SETUP_COMMAND}
                  </code>
                  <CopyButton
                    text={SETUP_COMMAND}
                    label={copy.copy}
                    copiedLabel={copy.copied}
                    className="shrink-0 rounded-full bg-white/10 px-3.5 py-1.5 text-[14px] text-white hover:bg-white/20"
                  />
                </div>
              </div>
            </section>
            {/* ---------- Setup steps ---------- */}
            <section className="w-full px-4 py-12 sm:px-6 lg:px-10">
              <h2 className="gui-section-title">{copy.setupTitle}</h2>
              <ol className="mt-6 grid gap-5 md:grid-cols-3">
                {copy.setupSteps.map(([title, body], i) => (
                  <li key={title} className="rounded-[20px] border border-line bg-surface p-6 shadow-card">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-[15px] font-bold text-primary">
                      {formatNumber(i + 1)}
                    </span>
                    <h3 className="mt-4 text-[17px] font-bold">{title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
                    {i === 0 && (
                      <p dir="ltr" className="mt-4 truncate font-mono text-[13px] text-muted">
                        $ {SETUP_COMMAND}
                      </p>
                    )}
                    {i === 1 && (
                      <p dir="ltr" className="mt-4 truncate font-mono text-[13px] text-muted">
                        $ node ../grid-ui/bin/gridui.mjs add ui-primitives
                      </p>
                    )}
                  </li>
                ))}
              </ol>
              <a
                href={ROUTES.catalog}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-6 text-[15px] font-semibold transition-colors hover:border-primary hover:text-primary"
              >
                {copy.ctaBrowse}
                <ForwardIcon size={15} />
              </a>
            </section>
            <section className="w-full px-4 pb-4 sm:px-6 lg:px-10">
              <h2 className="gui-section-title">{copy.cliTitle}</h2>
              <div className="mt-6 divide-y divide-line overflow-hidden rounded-[20px] border border-line bg-surface shadow-card">
                {copy.cliRows.map(([command, description]) => (
                  <div key={command} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-4">
                    <code dir="ltr" className="rounded-[12px] bg-paper px-3 py-1.5 font-mono text-[13px] font-medium">
                      {command}
                    </code>
                    <p className="min-w-0 flex-1 text-[15px] leading-relaxed text-muted">{description}</p>
                    <CopyButton
                      text={command}
                      label={copy.copy}
                      copiedLabel={copy.copied}
                      iconOnly
                      className="h-9 w-9 justify-center rounded-full border border-line text-muted hover:border-primary hover:text-primary"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="w-full px-4 pb-4 pt-16 sm:px-6 lg:px-10">
              <h2 className="gui-section-title">{copy.migrationTitle}</h2>
              <p className="gui-lede mt-2 max-w-3xl">{copy.migrationSub}</p>
              <div className="mt-6 overflow-x-auto rounded-[20px] border border-line bg-surface shadow-card">
                <table className="w-full min-w-[640px] border-collapse text-start text-[15px]">
                  <thead>
                    <tr className="border-b border-line bg-surface-2/70">
                      {copy.migrationHeaders.map((h) => (
                        <th key={h} scope="col" className="px-5 py-3.5 text-start font-bold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {copy.migrationRows.map(([common, grid, note]) => (
                      <tr key={common} className="border-b border-line last:border-0">
                        <th scope="row" dir="ltr" className="px-5 py-4 text-start align-top font-mono text-[13px] font-semibold">{common}</th>
                        <td className="px-5 py-4 align-top leading-relaxed">{grid}</td>
                        <td className="px-5 py-4 align-top leading-relaxed text-muted">{note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-5 rounded-[20px] border border-line bg-surface px-6 py-4 text-[15px] font-semibold leading-relaxed">
                {copy.migrationNote}
              </p>
            </section>

            <section className="w-full px-4 pb-20 pt-16 sm:px-6 lg:px-10">
              <h2 className="gui-section-title">{copy.docsIndexTitle}</h2>
              <p className="gui-lede mt-2 max-w-2xl">{copy.docsIndexSub}</p>
              {catalog === null ? (
                <p className="py-14 text-center text-[15px] text-muted" role="status">
                  {copy.catalogLoading}
                </p>
              ) : (
                categories.map((category) => (
                  <div key={category.id} className="mt-9">
                    <h3 className="text-[17px] font-bold text-primary">{category.label[locale]}</h3>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                      {items
                        .filter((item) => item.categoryId === category.id)
                        .map((item) => (
                          <li key={item.id}>
                            <a
                              href={ROUTES.component(item.id)}
                              className="flex min-h-12 items-center gap-2.5 rounded-[14px] border border-line bg-surface px-4 py-3 transition-colors hover:border-primary"
                            >
                              <BookOpen size={17} className="shrink-0 text-primary" aria-hidden />
                              <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                                {item.title[locale]}
                              </span>
                            </a>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))
              )}
            </section>
          </>
        ) : route.name === "license" ? (
          <>            {/* ---------- License: MIT ---------- */}
            <section className="w-full px-4 sm:px-6 lg:px-10 pb-20 pt-12">
              <h1 className="gui-page-title">{copy.licenseTitle}</h1>
              <p className="gui-lede mt-2 max-w-3xl">{copy.licenseSub}</p>

              <div className="mt-10 grid gap-5 md:grid-cols-2">
                <article className="flex flex-col rounded-[20px] border border-primary/40 bg-surface p-7 shadow-card">
                  <h2 className="flex items-center gap-2.5 text-[19px] font-bold">
                    <ScrollText size={18} className="text-primary" aria-hidden />
                    {copy.licenseCardTitle}
                  </h2>
                  <p className="mt-4 text-start text-[30px] font-bold leading-tight text-primary">{copy.licenseCardMark}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{copy.licenseCardSub}</p>
                  <ul className="mb-7 mt-6 grid gap-x-6 gap-y-3 text-[15px] leading-relaxed xl:grid-cols-2">
                    {copy.licenseFeatures.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check size={17} className="mt-1 shrink-0 text-primary" aria-hidden />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={ROUTES.catalog}
                    className="mt-auto inline-flex h-11 items-center gap-2 self-start rounded-full bg-action px-6 text-[15px] font-bold text-action-ink transition-colors hover:brightness-105"
                  >
                    {copy.ctaBrowse}
                    <ForwardIcon size={15} />
                  </a>
                </article>

                <article className="flex flex-col rounded-[20px] border border-line bg-surface p-7 shadow-card">
                  <h2 className="flex items-center gap-2.5 text-[19px] font-bold">
                    <Sparkles size={19} className="text-primary" aria-hidden />
                    {copy.advancedCardTitle}
                  </h2>
                  <p className="mt-4 text-start text-[30px] font-bold leading-tight text-primary">{copy.advancedCardMark}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{copy.advancedCardSub}</p>
                  <ul className="mb-7 mt-6 grid gap-x-6 gap-y-3 text-[15px] leading-relaxed xl:grid-cols-2">
                    {copy.advancedFeatures.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check size={17} className="mt-1 shrink-0 text-primary" aria-hidden />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={ROUTES.pages}
                    className="mt-auto inline-flex h-11 items-center gap-2 self-start rounded-full border border-line bg-paper px-6 text-[15px] font-semibold transition-colors hover:border-primary hover:text-primary"
                  >
                    {copy.navPages}
                    <ForwardIcon size={15} />
                  </a>
                </article>
              </div>

              <p className="mt-6 rounded-[20px] border border-line bg-surface px-6 py-4 text-[15px] font-semibold leading-relaxed">
                {copy.licenseNote}
              </p>

              {catalog !== null && advancedItems.length > 0 && (
                <>
                  <h2 className="gui-section-title mt-12">{copy.includedTitle}</h2>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                    {advancedItems.map((item) => (
                      <li key={item.id}>
                        <a
                          href={ROUTES.component(item.id)}
                          className="flex min-h-12 items-center gap-2.5 rounded-[14px] border border-line bg-surface px-4 py-3 transition-colors hover:border-primary"
                        >
                          <Sparkles size={16} className="shrink-0 text-primary" aria-hidden />
                          <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                            {item.title[locale]}
                          </span>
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
            <section className="w-full px-4 py-20 text-center sm:px-6 lg:px-10">
              <SearchX size={36} className="mx-auto text-muted" aria-hidden />
              <h1 className="mt-4 text-[20px] font-bold tracking-tight lg:text-[23px]">{copy.notFoundTitle}</h1>
              <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-muted">
                {copy.notFoundSub}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={ROUTES.home}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-action px-6 text-[15px] font-bold text-action-ink transition-colors hover:brightness-105"
                >
                  <Home size={15} />
                  {copy.backHome}
                </a>
                <a
                  href={ROUTES.catalog}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-6 text-[15px] font-semibold transition-colors hover:border-primary hover:text-primary"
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
            <div className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-7 sm:px-6 lg:px-10">
              <div className="flex items-center gap-2.5">
                <Logo size={22} />
                <span className="text-[16px] font-extrabold" dir="ltr">
                  GridUI
                </span>
                <span className="text-[14px] text-muted">{copy.footerTagline}</span>
              </div>
              <nav aria-label={copy.menu} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[15px] font-semibold">
                {navLinks.map((link) => (
                  <a key={link.href} href={link.href} className="transition-colors hover:text-primary">
                    {link.label}
                  </a>
                ))}
              </nav>
              <p className="text-[14px] text-muted">
                © {new Date().getFullYear()} {copy.footerRights}
              </p>
            </div>
          </footer>
        </div>
      </div>

      {/* ---------- Mobile drawer: same detailed nav, internal pages only ---------- */}
      {showSidebar && menuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={copy.menu}
        >
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-black/45 backdrop-blur-[2px]"
          />
          <div
            id="mobile-drawer"
            className="gui-drawer gui-sidebar absolute inset-y-0 start-0 flex w-[min(300px,88vw)] flex-col border-e border-line bg-surface shadow-card"
          >
            <SidebarNav
              locale={locale}
              route={route}
              categories={categories}
              items={items}
              catalogLoaded={catalog !== null}
              idPrefix="drawer"
              query={query}
              onQueryChange={setQuery}
              onNavigate={() => setMenuOpen(false)}
              onClose={() => setMenuOpen(false)}
              closeLabel={copy.closeMenu}
            />
          </div>
        </div>
      )}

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
  onPick: (id: string, variant?: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Rows are elements, plus one row per variant the query matches —
  // picking a variant row opens the element page on that variant.
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows: Array<{ item: CatalogItem; variant?: string }> = [];
    for (const item of catalog.items) {
      if (!matches(item, query)) continue;
      rows.push({ item });
      if (needle) {
        for (const variant of itemVariants(item)) {
          const text =
            `${variant.name} ${variant.label?.ar ?? variantLabel("ar", variant.name)} ${variant.label?.en ?? variantLabel("en", variant.name)}`.toLowerCase();
          if (text.includes(needle)) rows.push({ item, variant: variant.name });
        }
      }
      if (rows.length >= 9) break;
    }
    return rows.slice(0, 9);
  }, [catalog.items, query, matches]);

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
        className="animate-pop w-full max-w-xl overflow-hidden rounded-[20px] border border-line bg-surface shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <label className="flex items-center gap-3 border-b border-line px-5 py-4">
          <Search size={18} className="shrink-0 text-primary" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.palettePlaceholder}
            aria-label={copy.palettePlaceholder}
            className="w-full min-w-0 bg-transparent text-[16px] outline-none placeholder:text-muted"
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
              if (e.key === "Enter" && results[active])
                onPick(results[active].item.id, results[active].variant);
            }}
          />
          <kbd
            dir="ltr"
            className="shrink-0 font-mono text-[12px] font-semibold text-muted"
          >
            ESC
          </kbd>
        </label>

        {results.length === 0 ? (
          <p className="px-5 py-10 text-center text-[15px] text-muted">{copy.paletteEmpty}</p>
        ) : (
          <ul className="max-h-[48vh] overflow-y-auto p-2">
            {results.map(({ item, variant }, index) => (
              <li key={`${item.id}-${variant ?? ""}`}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => onPick(item.id, variant)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[12px] px-3.5 py-3 text-start transition-colors",
                    index === active && "bg-primary-soft",
                  )}
                >
                  <Blocks size={17} className="shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">
                      {item.title[locale]}
                      {variant && (
                        <span className="font-medium text-primary">
                          {" · "}
                          {variantLabel(locale, variant)}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-[14px] text-muted">
                      {item.description[locale]}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-[13px] font-medium text-muted sm:inline">
                    {categoryLabel(item.categoryId)}
                  </span>
                  {index === active && (
                    <CornerDownLeft size={15} className="shrink-0 text-primary" aria-hidden />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        <p className="flex items-center gap-2 border-t border-line px-5 py-3 text-[13px] text-muted">
          <CornerDownLeft size={13} aria-hidden />
          {copy.paletteHint}
        </p>
      </div>
    </div>
  );
}
