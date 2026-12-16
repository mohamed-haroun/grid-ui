/**
 * GridUI registry — every block is MIT-licensed, including the
 * approval queue, permission gate, import wizard, settings & billing and
 * the complete pages pack. This barrel is for the demo/repo only and is
 * excluded from registry items and the CLI (`gridui add index` is refused).
 * Arabic-first (lang="ar" default, RTL), English via lang="en" (or locale=),
 * themed entirely through --gui-* CSS variables (see primitives.tsx GUI_CSS).
 * Every block renders realistic demo data with zero props, and accepts
 * controlled props + callbacks to wire a real API.
 */
export * from "./primitives";
export * from "./ui-primitives";
export * from "./status-badge";
export * from "./resource-table";
export * from "./table-suite";
export * from "./app-suite";
export * from "./filter-bar";
export * from "./saved-views";
export * from "./bulk-actions";
export * from "./row-drawer";
export * from "./resource-form";
export * from "./async-select";
export * from "./date-range";
export * from "./money-field";
export * from "./phone-field";
export * from "./error-summary";
export * from "./confirm-action";
export * from "./approval-card";
export * from "./approval-queue";
export * from "./permission-gate";
export * from "./import-wizard";
export * from "./settings-billing";
export { AppShell, DashboardPage, OrdersPage, InvoicePage, LoginPage, SettingsPage, ApprovalsPage, StatusPill } from "./pages";
export type { DashboardProduct, DashboardStats, OrdersPageOrder, InvoicePageLine, SettingsProfile, ApprovalItem } from "./pages";
export * from "./activity-timeline";
export * from "./export-menu";

/* Sibling block pack (namespaced: it exports its own Avatar/t/fmt* helpers). */
export * as extras from "./extras";

export type GridUiCategory = "Primitives" | "Data" | "Forms" | "Workflow" | "Feedback" | "Pages";
export interface GridUiBlockMeta {
  name: string;
  title: { en: string; ar: string };
  category: GridUiCategory;
  variants: string[];
  description: { en: string; ar: string };
}

export const GRIDUI_BLOCKS: GridUiBlockMeta[] = [
  { name: "ui-primitives", title: { en: "UI primitives — the everyday building blocks", ar: "العناصر الأساسية — لبنات كل يوم" },
    category: "Primitives",
    variants: ["actions", "forms", "feedback", "overlays", "navigation", "data"],
    description: { en: "Badge, Alert, Label, Separator, RadioGroup, Slider, Toggle, ToggleGroup, Breadcrumb, Pagination, Tooltip, Popover, Collapsible, Table primitives, AspectRatio, ScrollArea, InputOTP and Carousel — plus Dialog, Sheet and DropdownMenu under the names you already know. Keyboard, focus and ARIA handled, Arabic RTL and English LTR, controlled and uncontrolled. Start here, then compose the connected blocks and full pages on top.",
      ar: "شارة وتنبيه وتسمية وفاصل وراديو وسلايدر وتبديل ومسار تنقل وصفحات وتلميح وبوب أوفر وطيّ وجدول أساسي ونسبة أبعاد ومنطقة تمرير ورمز تحقق وكاروسيل — وDialog وSheet وDropdownMenu بالأسماء المألوفة. كيبورد وتركيز وARIA، عربي RTL وإنجليزي LTR، متحكَّم فيه وغير متحكَّم. ابدأ من هنا، وبعدين ركّب البلوكات المتصلة والصفحات الكاملة فوقها." } },
  { name: "resource-table", title: { en: "Connected resource table", ar: "جدول بيانات متصل" },
    category: "Data", variants: ["connected", "compact", "cards"],
    description: { en: "Search, status chips, sorting, selection, column picker, CSV export, pagination, loading/empty/error.",
      ar: "بحث وفلاتر حالة وترتيب وتحديد وإظهار أعمدة وتصدير CSV وصفحات وحالات تحميل/فراغ/خطأ." } },
  { name: "table-suite", title: { en: "Table suite — six professional tables", ar: "مجموعة جداول — ستة جداول احترافية" },
    category: "Data",
    variants: ["orders", "employees", "products", "finance", "editable", "tree"],
    description: { en: "Orders (fulfilment + payment + channel), employees (department, attendance, performance, contact), products (art tiles, stock health, margin), finance ledger (debit/credit, running balance, reconciliation, totals), inline-editable price list (validation, dirty tracking, save/undo) and a collapsible tree table (rollups, ancestor-aware search, cascading selection). Tolerant Arabic search, filters, sorting, bulk actions, loading/empty/error, pagination, mobile cards or safe scrolling, keyboard support, RTL/LTR.",
      ar: "طلبات (تنفيذ ودفع وقناة)، موظفون (قسم وحضور وأداء وتواصل)، منتجات (بلاطات فنية وصحة مخزون وهامش)، دفتر مالي (مدين ودائن ورصيد جارٍ وتسوية وإجماليات)، جدول تحرير مباشر (تحقق وتتبع تعديلات وحفظ وتراجع)، وجدول شجري قابل للطي (تجميعات وبحث يفتح الأسلاف وتحديد متسلسل). بحث عربي متسامح وفلاتر وترتيب وإجراءات جماعية وحالات تحميل/فراغ/خطأ وصفحات وبطاقات موبايل أو تمرير آمن ودعم كيبورد وRTL/LTR." } },
  { name: "app-suite", title: { en: "App suite — forms, dashboard, reports, settings", ar: "مجموعة التطبيق — نماذج وداشبورد وتقارير وإعدادات" },
    category: "Pages",
    variants: ["register", "login", "multi-step", "upload", "payment", "settings-form", "dashboard", "reports", "settings"],
    description: { en: "Register, login, multi-step, upload, payment and settings forms plus dashboard, reports and settings overviews. Arabic RTL/English, keyboard, mobile, loading/empty/error/success.",
      ar: "نماذج تسجيل ودخول ومتعدد خطوات ورفع ودفع وإعدادات، وداشبورد وتقارير وإعدادات عامة. عربي RTL وإنجليزي وكيبورد وموبايل وحالات كاملة." } },
  { name: "filter-bar", title: { en: "Filter bar", ar: "شريط فلاتر" },
    category: "Data", variants: ["horizontal", "sidebar", "chips"],
    description: { en: "Faceted filters with counts, amount slider, date presets and removable active pills.",
      ar: "فلاتر متعددة بعدّادات وسلايدر مبلغ وفترات تاريخ وحبوب فلاتر مفعّلة قابلة للإزالة." } },
  { name: "saved-views", title: { en: "Saved views", ar: "عروض محفوظة" },
    category: "Data", variants: ["tabs", "create", "rename", "pin", "default"],
    description: { en: "Named filter presets with icons, counts, pinning, defaults and dirty-state saving.",
      ar: "فلاتر محفوظة بأسماء وأيقونات وعدّادات وتثبيت وافتراضي وتنبيه تغييرات غير محفوظة." } },
  { name: "bulk-actions", title: { en: "Bulk actions bar", ar: "شريط إجراءات جماعية" },
    category: "Data", variants: ["floating", "inline"],
    description: { en: "Assign/tag/export/archive/delete for selected rows, with progress and undo toasts.",
      ar: "تعيين ووسم وتصدير وأرشفة وحذف للصفوف المحددة مع تقدم وتراجع." } },
  { name: "row-drawer", title: { en: "Row detail drawer", ar: "درج تفاصيل الصف" },
    category: "Data", variants: ["details", "items", "activity"],
    description: { en: "Slide-over with status editing, payment collection, delivery info, line items and activity.",
      ar: "درج جانبي بتعديل حالة وتحصيل دفع وبيانات توصيل ومنتجات وسجل نشاط." } },
  { name: "resource-form", title: { en: "Resource form", ar: "نموذج إدخال كامل" },
    category: "Forms", variants: ["single", "two-column", "steps"],
    description: { en: "Validated order form composing async-select, money, phone and error-summary, with live summary.",
      ar: "نموذج طلب بتحقق كامل يركّب الاختيار البحثي والفلوس والموبايل وملخص الأخطاء مع ملخص حي." } },
  { name: "async-select", title: { en: "Async select", ar: "اختيار بحثي من API" },
    category: "Forms", variants: ["single", "multiple", "create-new"],
    description: { en: "Debounced server search, keyboard navigation, match highlighting, loading/error/retry.",
      ar: "بحث خادم مؤجل وتنقل بالكيبورد وتمييز المطابقة وحالات تحميل وخطأ وإعادة." } },
  { name: "date-range", title: { en: "Date range picker", ar: "نطاق تاريخ" },
    category: "Forms", variants: ["presets", "two-month-calendar"],
    description: { en: "Presets plus a two-month range calendar with hover preview and day count.",
      ar: "فترات جاهزة وتقويم شهرين لاختيار النطاق مع معاينة وعدّاد أيام." } },
  { name: "money-field", title: { en: "Money field", ar: "حقل فلوس" },
    category: "Forms", variants: ["EGP", "multi-currency", "quick-amounts", "amount-in-words"],
    description: { en: "Formatted amount with currency picker, steppers, VAT shortcut and Arabic amount-in-words.",
      ar: "مبلغ منسّق بعملات وخطوات واختصار ضريبة والمبلغ مكتوبًا بالحروف." } },
  { name: "phone-field", title: { en: "Egyptian phone field", ar: "حقل موبايل مصري" },
    category: "Forms", variants: ["operator-detection", "whatsapp", "bidi-safe"],
    description: { en: "Normalises +20/0020/0, detects Vodafone/Etisalat/Orange/WE, validates and deep-links WhatsApp.",
      ar: "بيوحّد الصيغ وبيكتشف الشبكة وبيتحقق ويربط واتساب مباشرة." } },
  { name: "error-summary", title: { en: "Error summary", ar: "ملخص أخطاء" },
    category: "Feedback", variants: ["error", "success", "grouped"],
    description: { en: "Grouped, clickable errors that scroll to and flash the offending field.",
      ar: "أخطاء مجمعة قابلة للضغط تنقلك للحقل وتومض حوله." } },
  { name: "confirm-action", title: { en: "Confirm action", ar: "تأكيد إجراء" },
    category: "Feedback", variants: ["dialog", "inline", "type-to-confirm"],
    description: { en: "Danger confirmation with consequences, type-to-confirm, reason capture and async state.",
      ar: "تأكيد إجراءات خطرة بالعواقب وكتابة للتأكيد وسبب وحالة تنفيذ." } },
  { name: "approval-card", title: { en: "Approval card", ar: "بطاقة موافقة" },
    category: "Workflow", variants: ["pending", "decided", "sla"],
    description: { en: "Diff view, attachments, live SLA countdown, approve/reject/request-changes with comments.",
      ar: "عرض فروقات ومرفقات وعدّاد SLA حي وموافقة/رفض/طلب تعديلات بتعليق." } },
  { name: "approval-queue", title: { en: "Approval queue", ar: "قائمة موافقات" },
    category: "Workflow", variants: ["tabs", "bulk-approve", "keyboard"],
    description: { en: "Triage queue with urgent tab, bulk approve, progress and J/K/A/R keyboard flow.",
      ar: "قائمة فرز بتبويب عاجل وموافقة جماعية وتقدم وتنقل بالكيبورد." } },
  { name: "activity-timeline", title: { en: "Activity timeline", ar: "سجل نشاط" },
    category: "Workflow", variants: ["grouped-by-day", "filters", "composer"],
    description: { en: "Day-grouped events with kind filters, relative times and a note composer.",
      ar: "أحداث مجمعة بالأيام وفلاتر نوع وأوقات نسبية وكتابة ملحوظات." } },
  { name: "status-badge", title: { en: "Status badge system", ar: "نظام حالات وشارات" },
    category: "Feedback", variants: ["dot", "soft", "solid", "select"],
    description: { en: "17 built-in statuses in 6 tones, three shapes, pulse, icons and a click-to-change select.",
      ar: "١٧ حالة جاهزة في ٦ درجات وثلاثة أشكال ونبض وأيقونات وتغيير بالضغط." } },
  { name: "permission-gate", title: { en: "Permission gate", ar: "بوابة صلاحيات" },
    category: "Workflow", variants: ["lock", "hide", "message", "matrix"],
    description: { en: "Role-based gating with blurred lock preview, access requests and a full permission matrix.",
      ar: "حجب حسب الدور بمعاينة مقفولة وطلب صلاحية ومصفوفة صلاحيات كاملة." } },
  { name: "import-wizard", title: { en: "Import wizard", ar: "معالج استيراد" },
    category: "Data", variants: ["csv-upload", "column-mapping", "validation-report"],
    description: { en: "Real CSV parsing, auto column mapping, per-row validation, error report and progress.",
      ar: "قراءة CSV حقيقية وربط أعمدة تلقائي وتحقق لكل صف وتقرير أخطاء وتقدم." } },
  { name: "export-menu", title: { en: "Export menu", ar: "قائمة تصدير" },
    category: "Data", variants: ["menu", "panel"],
    description: { en: "CSV/Excel/JSON/print downloads with scope and column selection, Arabic UTF-8 headers.",
      ar: "تنزيل CSV وExcel وJSON وطباعة بنطاق وأعمدة مختارة وعناوين عربي سليمة." } },
  { name: "settings-billing", title: { en: "Settings & billing", ar: "إعدادات وفوترة" },
    category: "Pages", variants: ["plans", "usage", "invoices", "cancel-flow"],
    description: { en: "Plans with monthly/yearly pricing, seat maths, usage meters, card form and invoices.",
      ar: "خطط بأسعار شهرية وسنوية وحساب مقاعد وعدّادات استخدام وبطاقة وفواتير." } },
];

export const gridUiMetadata = GRIDUI_BLOCKS;
export default GRIDUI_BLOCKS;
