import { useState, type ReactNode } from "react";
import { variantLabel, type Catalog, type CatalogItem, type Locale } from "./types";
import {
  ResourceTable, FilterBar, SavedViews, BulkActions, RowDrawer, ResourceForm,
  AsyncSelect, DateRange, MoneyField, PhoneField, ErrorSummaryDemo, ConfirmAction,
  ApprovalCard, ActivityTimeline, StatusBadgeShowcase, ExportMenu, GRIDUI_BLOCKS,
  OrdersTable, EmployeesTable, ProductsTable, FinanceTable, EditableTable, TreeTable,
  RegisterForm, LoginForm, MultiStepForm, UploadForm, PaymentForm, SettingsForm, DashboardOverview, ReportsOverview, SettingsOverview,
} from "../registry/gridui";
import * as X from "../registry/gridui/extras";

/**
 * Pro blocks are LOCKED PREVIEWS in the public/free demo.
 *
 * A private, gitignored local overlay may be present on the owner's disk
 * for testing. It is discovered by glob rather than a static import, so
 * the public repository/build contains no overlay and remains locked.
 * When present locally, Pro items are labelled "free for testing"; this
 * does not make their source public or MIT-licensed.
 */
type LocalProModule = {
  localProRenderers: Record<string, (locale: "ar" | "en") => ReactNode>;
};
const localProModules = import.meta.glob<LocalProModule>(
  "../local-pro/catalog-local.tsx",
  { eager: true },
);
const localProRenderers =
  Object.values(localProModules)[0]?.localProRenderers ?? {};
export const localProTestMode = Object.keys(localProRenderers).length > 0;
const withLocalTest = (item: CatalogItem): CatalogItem => {
  const renderLocal = localProRenderers[item.id];
  if (!renderLocal) return item;
  return {
    ...item,
    tier: "test",
    tags: [...(item.tags ?? []).filter((tag) => tag !== "pro"), "test"],
    installCommand: undefined,
    usage: [
      "// Local test preview only — open this item in the demo to try it.",
      "// Pro source is not published on public GitHub or in the free package.",
    ].join("\n"),
    render: ({ locale }) => renderLocal(locale),
  };
};
type Bilingual = { ar: string; en: string };

function LockedPreview({ locale, features }: { locale: "ar" | "en"; features: Bilingual[] }) {
  const ar = locale === "ar";
  return (
    <div className="r-lg border border-dashed border-line bg-surface p-4">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-paper" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </span>
        <p className="text-sm font-bold">{ar ? "معاينة مقفولة — نسخة مدفوعة" : "Pro — Locked preview"}</p>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {ar
          ? "الكود مش موجود في النسخة المجانية ولا في المعاينة دي، وبيتوفر مع التوزيع المرخص."
          : "A Pro block: its source is not included in the free package or this demo; it ships with the licensed Pro distribution."}
      </p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {features.map((f) => (
          <li key={f.en} className="flex items-start gap-2">
            <span aria-hidden="true" className="mt-0.5 font-bold text-gold">✓</span>
            <span>{ar ? f.ar : f.en}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PRO_FEATURES: Record<string, Bilingual[]> = {
  "approval-queue": [
    { ar: "تبويب عاجل وفرز حسب الأولوية ومستوى الخدمة", en: "Urgent tab, priority + SLA triage" },
    { ar: "موافقة جماعية مع تقدم", en: "Bulk approve with progress" },
    { ar: "تنقل واعتماد بالكيبورد J/K/A/R", en: "J/K/A/R keyboard flow" },
  ],
  "permission-gate": [
    { ar: "حجب حسب الدور: قفل أو إخفاء أو رسالة", en: "Role gating: lock, hide, or message" },
    { ar: "طلب صلاحية من داخل الواجهة", en: "In-UI access requests" },
    { ar: "مصفوفة صلاحيات كاملة للأدوار", en: "Full role permission matrix" },
  ],
  "import-wizard": [
    { ar: "قراءة CSV حقيقية وربط أعمدة تلقائي", en: "Real CSV parsing, auto column mapping" },
    { ar: "تحقق لكل صف وتقرير أخطاء", en: "Per-row validation + error report" },
    { ar: "معاينة قبل الاستيراد وتقدم التنفيذ", en: "Pre-import preview and progress" },
  ],
  "settings-billing": [
    { ar: "خطط شهرية/سنوية وحساب مقاعد", en: "Monthly/yearly plans, seat maths" },
    { ar: "عدّادات استخدام وفواتير", en: "Usage meters and invoices" },
    { ar: "نموذج بطاقة ومسار إلغاء", en: "Card form and cancel flow" },
  ],
};

function Variants({ locale, options, children }: { locale: Locale; options: string[]; children: (v: string) => ReactNode }) {
  const [v, setV] = useState(options[0]);
  return (
    <div className="min-w-0">
      <div className="r-md mb-3 inline-flex max-w-full flex-wrap gap-0.5 border border-line bg-surface p-0.5" role="tablist" aria-label={locale === "ar" ? "أشكال العرض" : "Variants"}>
        {options.map((o) => (
          <button key={o} role="tab" aria-selected={v === o} onClick={() => setV(o)}
            title={o}
            className={`r-sm min-h-8 px-2.5 py-1 text-[13px] font-semibold transition-colors ${v === o ? "bg-primary text-primary-ink" : "text-muted hover:text-ink"}`}>
            {variantLabel(locale, o)}
          </button>
        ))}
      </div>
      {children(v)}
    </div>
  );
}

const coreRender: Record<string, (lang: "ar" | "en") => ReactNode> = {
  "resource-table": (l) => <Variants locale={l} options={["connected", "compact", "cards"]}>{(v) => <ResourceTable lang={l} variant={v as never} />}</Variants>,
  "filter-bar": (l) => <Variants locale={l} options={["horizontal", "chips", "sidebar"]}>{(v) => <FilterBar lang={l} variant={v as never} />}</Variants>,
  "saved-views": (l) => <div className="max-w-lg"><SavedViews lang={l} /></div>,
  "bulk-actions": (l) => <BulkActions lang={l} variant="inline" />,
  "row-drawer": (l) => <div className="max-w-lg"><RowDrawer lang={l} /></div>,
  "resource-form": (l) => <Variants locale={l} options={["two-column", "single", "steps"]}>{(v) => <ResourceForm lang={l} variant={v as never} />}</Variants>,
  "async-select": (l) => <div className="max-w-md"><AsyncSelect lang={l} /></div>,
  "date-range": (l) => <div className="max-w-md"><DateRange lang={l} /></div>,
  "money-field": (l) => <div className="max-w-md"><MoneyField lang={l} /></div>,
  "phone-field": (l) => <div className="max-w-md"><PhoneField lang={l} /></div>,
  "error-summary": (l) => <ErrorSummaryDemo lang={l} />,
  "confirm-action": (l) => <Variants locale={l} options={["dialog", "inline"]}>{(v) => <ConfirmAction lang={l} variant={v as never} />}</Variants>,
  "approval-card": (l) => <ApprovalCard lang={l} />,
  "activity-timeline": (l) => <ActivityTimeline lang={l} />,
  "status-badge": (l) => <StatusBadgeShowcase lang={l} />,
  "export-menu": (l) => <Variants locale={l} options={["menu", "panel"]}>{(v) => <div className="max-w-lg"><ExportMenu lang={l} variant={v as never} /></div>}</Variants>,
};

const catId: Record<string, string> = { Data: "data", Forms: "forms", Workflow: "workflow", Feedback: "feedback", Pages: "pages" };

const tableItem = (
  id: string,
  ar: string,
  en: string,
  dAr: string,
  dEn: string,
  component: string,
  render: CatalogItem["render"],
): CatalogItem => ({
  id,
  categoryId: "data",
  title: { ar, en },
  description: { ar: dAr, en: dEn },
  tags: [id, "free"],
  span: "full",
  featured: id === "table-orders" || id === "table-products",
  tier: "free",
  installCommand: "npx gridui add table-suite",
  usage: [
    `import { ${component} } from "@/components/gridui/table-suite";`,
    "",
    `export default function Example() {`,
    `  return <${component} lang="ar" />;`,
    `}`,
  ].join("\n"),
  props: [
    { name: "lang", type: '"ar" | "en"', default: '"ar"', description: { ar: "لغة الواجهة واتجاهها.", en: "UI language and direction." } },
    { name: "rows", type: "Row[]", description: { ar: "بياناتك بدل البيانات التجريبية.", en: "Your rows instead of the demo data." } },
    { name: "state", type: '"ready" | "loading" | "empty" | "error"', default: '"ready"', description: { ar: "حالة العرض: جاهز أو تحميل أو فراغ أو خطأ.", en: "Ready, loading, empty or error state." } },
    { name: "pageSize", type: "number", description: { ar: "عدد الصفوف في الصفحة.", en: "Rows per page." } },
    { name: "onBulkAction / onRowClick", type: "callbacks", description: { ar: "ربط الإجراءات والصفوف بالباك إند.", en: "Wire bulk actions and row clicks to your backend." } },
  ],
  render,
});

const tableItems: CatalogItem[] = [
  tableItem("table-orders", "جدول طلبات", "Orders table",
    "تنفيذ ودفع منفصلين، تقدم مراحل، تفاصيل بنود وشحن، إجراءات جماعية وبطاقات موبايل.",
    "Fulfilment and payment kept separate, stage progress, line/shipping detail, bulk actions and mobile cards.",
    "OrdersTable", ({ locale }) => <OrdersTable lang={locale} />),
  tableItem("table-employees", "جدول موظفين", "Employees table",
    "قسم وفرع وحضور اليوم وأداء ومرتب وتواصل حقيقي، مع نقل جماعي وكشف حضور.",
    "Department, branch, today's attendance, performance, salary and real contact links, with bulk transfer and attendance export.",
    "EmployeesTable", ({ locale }) => <EmployeesTable lang={locale} />),
  tableItem("table-products", "جدول منتجات بصور", "Products table with images",
    "بلاطات منتج مولّدة، سعر وخصم وهامش وصحة مخزون ومبيعات وتقييم ونشر/إخفاء.",
    "Generated product tiles, price/discount/margin, stock health, sales, rating and publish/hide.",
    "ProductsTable", ({ locale }) => <ProductsTable lang={locale} />),
  tableItem("table-finance", "جدول مالي", "Finance table",
    "قيود مدين ودائن ورصيد جارٍ وإجماليات وتوازن وتسوية، من غير ما الترتيب يبوّظ الرصيد.",
    "Debit/credit journal, running balance, totals, balance check and reconciliation — sorting never corrupts the balance.",
    "FinanceTable", ({ locale }) => <FinanceTable lang={locale} />),
  tableItem("table-editable", "جدول قابل للتحرير", "Editable table",
    "تحرير inline بتحقق عربي/إنجليزي، تتبع تعديلات، حفظ وتراجع وتنقل كيبورد زي الجداول الحسابية.",
    "Inline editing with Arabic/English validation, change tracking, save/undo and spreadsheet-style keyboard flow.",
    "EditableTable", ({ locale }) => <EditableTable lang={locale} />),
  tableItem("table-tree", "جدول شجري", "Tree table",
    "شجرة تصنيفات ثلاث مستويات بتجميعات وحصة وبحث يفتح الأسلاف وتحديد متسلسل وكيبورد RTL صح.",
    "Three-level category tree with rollups, share, ancestor-revealing search, cascading selection and correct RTL keyboard flow.",
    "TreeTable", ({ locale }) => <TreeTable lang={locale} />),
];

const appItem = (id:string, ar:string,en:string,dAr:string,dEn:string,comp:string,cat:string,render:CatalogItem["render"]):CatalogItem=>({id,categoryId:cat,title:{ar,en},description:{ar:dAr,en:dEn},tags:[id,"free"],span:"full",featured:["form-register","dashboard-overview","reports-overview"].includes(id),tier:"free",installCommand:"npx gridui add app-suite",usage:`import { ${comp} } from "@/components/gridui/app-suite";\n\nexport default function Example(){ return <${comp} lang="ar" />; }`,props:[{name:"lang",type:'"ar" | "en"',default:'"ar"',description:{ar:"لغة الواجهة واتجاهها.",en:"UI language and direction."}},{name:"state",type:'"ready"|"loading"|"empty"|"error"|"success"',default:'"ready"',description:{ar:"حالة العرض.",en:"Display state."}},{name:"onSubmit / callbacks",type:"callbacks",description:{ar:"ربط الإجراءات بالباك إند.",en:"Wire actions to your backend."}}],render});
const appItems:CatalogItem[]=[
 appItem("form-register","نموذج تسجيل","Register form","نوع حساب وقوة كلمة سر وموبايل مصري وشروط.","Account type, password strength, Egyptian phone and terms.","RegisterForm","forms",({locale})=><div className="mx-auto max-w-xl"><RegisterForm lang={locale}/></div>),
 appItem("form-login","نموذج دخول","Login form","بريد أو موبايل وتنبيه Caps Lock وسوشيال.","Email or phone, Caps Lock warning and social.","LoginForm","forms",({locale})=><div className="mx-auto max-w-xl"><LoginForm lang={locale}/></div>),
 appItem("form-multi-step","نموذج متعدد الخطوات","Multi-step form","أربع خطوات بتحقق ومراجعة وتعديل.","Four steps with validation, review and edit.","MultiStepForm","forms",({locale})=><MultiStepForm lang={locale}/>),
 appItem("form-upload","نموذج رفع ملفات","Upload form","سحب وإفلات وتحقق وتقدم وإعادة محاولة.","Drag-drop, validation, progress and retry.","UploadForm","forms",({locale})=><UploadForm lang={locale}/>),
 appItem("form-payment","نموذج دفع","Payment form","بطاقة ومحفظة وكاش وملخص طلب.","Card, wallet, cash and order summary.","PaymentForm","forms",({locale})=><PaymentForm lang={locale}/>),
 appItem("form-settings","نموذج إعدادات","Settings form","تتبع تعديلات وحفظ وتراجع.","Dirty tracking, save and undo.","SettingsForm","forms",({locale})=><SettingsForm lang={locale}/>),
 appItem("dashboard-overview","داشبورد","Dashboard overview","مؤشرات ورسم ومهام وأحدث طلبات وتصدير.","KPIs, chart, tasks, latest orders and export.","DashboardOverview","pages",({locale})=><DashboardOverview lang={locale}/>),
 appItem("reports-overview","تقارير","Reports overview","أنواع تقارير وفترة وترتيب وتصدير CSV.","Report types, range, sorting and CSV export.","ReportsOverview","pages",({locale})=><ReportsOverview lang={locale}/>),
 appItem("settings-overview","إعدادات عامة","Settings overview","ملف وتنبيهات وأمان وفوترة ومنطقة خطر.","Profile, notifications, security, billing and danger zone.","SettingsOverview","pages",({locale})=><SettingsOverview lang={locale}/>),
];
const coreItems: CatalogItem[] = GRIDUI_BLOCKS.filter((b) => b.name !== "table-suite" && b.name !== "app-suite").map((b) => ({
  id: b.name,
  categoryId: catId[b.category] ?? "data",
  title: b.title,
  description: b.description,
  tags: [b.name, b.tier, ...b.variants],
  span: b.tier === "pro" ? "half" : ["resource-table", "filter-bar", "bulk-actions", "resource-form", "approval-card", "activity-timeline", "status-badge"].includes(b.name) ? "full" : "half",
  featured: ["resource-table", "resource-form", "import-wizard"].includes(b.name),
  tier: b.tier,
  // Pro cards get no install command: the free CLI cannot copy them.
  installCommand: b.tier === "pro" ? undefined : `npx gridui add ${b.name}`,
  render: ({ locale }) => b.tier === "pro"
    ? <LockedPreview locale={locale} features={PRO_FEATURES[b.name] ?? []} />
    : coreRender[b.name]?.(locale) ?? null,
}));

const extra = (id: string, ar: string, en: string, dAr: string, dEn: string, render: CatalogItem["render"], span: CatalogItem["span"] = "half", featured = false): CatalogItem => ({
  id, categoryId: "extras", title: { ar, en }, description: { ar: dAr, en: dEn },
  tags: [id, "free"], span, featured, tier: "free", installCommand: "npx gridui add extras", render,
});

const extraItems: CatalogItem[] = [
  extra("stat-card", "بطاقة مؤشر", "Stat card", "ثلاث نسخ مع رسم مصغر واتجاه.", "Three variants with sparkline and delta.", ({ locale }) => (
    <Variants locale={locale} options={["plain", "gradient", "compact"]}>{(v) => <X.StatCard locale={locale} variant={v as never} label={locale === "ar" ? "مبيعات اليوم" : "Today's sales"} value={locale === "ar" ? "٤٨٬٢٩٠ ج.م" : "EGP 48,290"} delta={12.4} spark={[4, 6, 5, 8, 7, 10, 12]} />}</Variants>)),
  extra("chart", "رسوم بيانية", "Charts", "أعمدة وخط ودائري — رسوم خفيفة.", "Lightweight SVG bar, line and donut charts.", ({ locale }) => (
    <Variants locale={locale} options={["bar", "line", "donut"]}>{(v) => <X.Chart locale={locale} type={v as never} data={(locale === "ar" ? ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"]).map((label, i) => ({ label, value: [42, 58, 51, 74, 66, 89][i] }))} />}</Variants>), "full", true),
  extra("calendar", "تقويم", "Calendar", "تنقل شهري وأحداث.", "Month navigation with events.", ({ locale }) => <div className="max-w-md"><X.Calendar locale={locale} /></div>),
  extra("tabs-accordion", "تبويبات وأكورديون", "Tabs & accordion", "نسخ متعددة وتنقل كيبورد.", "Multiple variants, keyboard friendly.", ({ locale }) => (
    <div className="space-y-4">
      <X.Tabs locale={locale} tabs={[{ id: "a", label: locale === "ar" ? "نظرة عامة" : "Overview", content: <p className="text-sm text-muted">{locale === "ar" ? "ملخص سريع لحالة النظام." : "A quick summary of the system."}</p> }, { id: "b", label: locale === "ar" ? "النشاط" : "Activity", content: <p className="text-sm text-muted">{locale === "ar" ? "آخر نشاط في الحساب." : "Recent account activity."}</p> }]} />
      <X.Accordion items={[{ title: locale === "ar" ? "إزاي أثبّت؟" : "How do I install?", body: "npx gridui add resource-table" }, { title: locale === "ar" ? "الكود ملكي؟" : "Do I own the code?", body: locale === "ar" ? "أيوه، بيتنسخ في مشروعك." : "Yes, it is copied into your project." }]} />
    </div>)),
  extra("kanban", "كانبان", "Kanban board", "سحب وإفلات وأزرار نقل وإضافة.", "Drag and drop, move buttons, add card.", ({ locale }) => (
    <X.Kanban locale={locale} initial={[
      { id: "todo", title: locale === "ar" ? "لسه" : "To do", cards: [{ id: "1", title: locale === "ar" ? "مراجعة طلبات اليوم" : "Review today's orders", tag: locale === "ar" ? "تشغيل" : "Ops" }, { id: "2", title: locale === "ar" ? "تحديث الأسعار" : "Update prices" }] },
      { id: "doing", title: locale === "ar" ? "شغال" : "Doing", cards: [{ id: "3", title: locale === "ar" ? "تجهيز شحنة القاهرة" : "Pack Cairo shipment" }] },
      { id: "done", title: locale === "ar" ? "خلص" : "Done", cards: [{ id: "4", title: locale === "ar" ? "إغلاق فواتير أمس" : "Close yesterday's invoices" }] },
    ]} />), "full", true),
  extra("chat", "محادثة دعم", "Support chat", "مؤشر كتابة وردود سريعة.", "Typing indicator and quick replies.", ({ locale }) => (
    <X.Chat locale={locale} title={locale === "ar" ? "دعم العملاء" : "Customer support"}
      initial={[{ id: "1", from: "them", text: locale === "ar" ? "طلبى وصل فين؟" : "Where is my order?", name: locale === "ar" ? "منى" : "Mona" }]}
      quickReplies={locale === "ar" ? ["في الطريق", "هيوصل النهاردة"] : ["On its way", "Arriving today"]} />)),
  extra("command-palette", "لوحة أوامر", "Command palette", "بحث ⌘K وتنقل كامل بالكيبورد.", "⌘K search with full keyboard flow.", ({ locale }) => <X.CommandPalette locale={locale} commands={[{ id: "1", label: locale === "ar" ? "طلب جديد" : "New order", run: () => {} }, { id: "2", label: locale === "ar" ? "تصدير" : "Export", run: () => {} }]} />),
  extra("pricing", "أسعار (معاينة)", "Pricing (preview)", "معاينة تصميم بتبديل شهري وسنوي — الأرقام توضيحية لشكل الكارت، مش أسعار GridUI ولا عرض بيع.", "Design preview with monthly/yearly toggle — numbers illustrate the card only; they are not GridUI prices or an offer.", ({ locale }) => (
    <div>
      <p className="r-md mb-3 border border-gold/50 bg-gold-soft/60 px-3.5 py-2.5 text-sm font-bold leading-relaxed">
        {locale === "ar" ? "معاينة فقط: الأسعار اللي تحت أرقام توضيحية، والنسخة المدفوعة لسه من غير سعر ولا بيع." : "Preview only: the numbers below are illustrative — GridUI Pro has no price and nothing is sold yet."}
      </p>
      <X.Pricing locale={locale} plans={[
      { name: locale === "ar" ? "مجاني" : "Free", monthly: 0, yearly: 0, cta: locale === "ar" ? "ابدأ مجانًا" : "Start free", features: [{ label: locale === "ar" ? "١٧ بلوك أساسي + الإضافات" : "17 core blocks + extras", included: true }, { label: locale === "ar" ? "ترخيص MIT" : "MIT", included: true }] },
      { name: locale === "ar" ? "مدفوع" : "Pro", monthly: 149, yearly: 1490, featured: true, cta: locale === "ar" ? "اشترك" : "Go Pro", features: [{ label: locale === "ar" ? "صفحات كاملة" : "Complete pages", included: true }, { label: locale === "ar" ? "نسخ متقدمة" : "Advanced variants", included: true }] },
      { name: locale === "ar" ? "فريق" : "Team", monthly: 499, yearly: 4990, cta: locale === "ar" ? "كلّمنا" : "Contact us", features: [{ label: locale === "ar" ? "فريق كامل" : "Whole team", included: true }, { label: locale === "ar" ? "دعم أولوية" : "Priority support", included: true }] },
      ]} />
    </div>), "full"),
  extra("progress-stepper", "تقدم وخطوات", "Progress & stepper", "حلقة تقدم وخطوات وأعضاء.", "Progress ring, stepper and avatars.", ({ locale }) => (
    <div className="flex flex-wrap items-center gap-6">
      <X.ProgressRing locale={locale} value={72} label={locale === "ar" ? "اكتمل" : "Done"} />
      <X.Stepper current={1} steps={[{ label: locale === "ar" ? "البيانات" : "Details" }, { label: locale === "ar" ? "الدفع" : "Payment" }, { label: locale === "ar" ? "تأكيد" : "Confirm" }]} />
      <X.AvatarStack locale={locale} names={locale === "ar" ? ["منى عادل", "كريم سامي", "نور الدين", "سارة فتحي", "عمر خليل"] : ["Mona Adel", "Karim Samy", "Nour ElDin", "Sara Fathy", "Omar Khalil"]} />
    </div>)),
  extra("empty-skeleton", "حالات الفراغ والتحميل", "Empty & skeleton", "حالات فراغ وهياكل تحميل بأربع نسخ: سطور وبطاقة وجدول ومؤشر.", "Empty states plus Skeleton placeholders in four variants: lines, card, table and stat.", ({ locale }) => (
    <div className="space-y-5">
      <Variants locale={locale} options={["inbox", "search", "error", "success"]}>{(v) => <X.EmptyState locale={locale} variant={v as never} />}</Variants>
      <div>
        <p className="mb-2 text-sm font-bold">{locale === "ar" ? "هيكل التحميل" : "Skeleton"}</p>
        <Variants locale={locale} options={["lines", "card", "table", "stat"]}>{(v) => <X.Skeleton locale={locale} variant={v as never} rows={4} />}</Variants>
      </div>
    </div>)),
];

const page = (id: string, ar: string, en: string, features: Bilingual[]): CatalogItem => ({
  id, categoryId: "pages", title: { ar, en },
  description: { ar: "صفحة كاملة مركبة من عناصر GridUI، جاهزة للنسخ والتوصيل ببياناتك.", en: "A complete page composed from GridUI blocks, ready to copy and wire to your data." },
  tags: [id, "pro", "page"], span: "half", featured: id === "page-dashboard",
  tier: "pro",
  render: ({ locale }) => <LockedPreview locale={locale} features={features} />,
});

const pageItems: CatalogItem[] = [
  page("page-dashboard", "صفحة لوحة تحكم", "Dashboard page", [
    { ar: "مؤشرات مبيعات ورسم بياني بفترات", en: "Sales stats + range chart" },
    { ar: "أحدث الطلبات وحالاتها", en: "Latest orders with statuses" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ]),
  page("page-orders", "صفحة طلبات", "Orders page", [
    { ar: "بحث وفلاتر حالة للطلبات", en: "Order search + status filters" },
    { ar: "شحن الطلبات المدفوعة من القائمة", en: "Ship paid orders from the list" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ]),
  page("page-invoice", "صفحة فاتورة", "Invoice page", [
    { ar: "بنود قابلة للتعديل وخصم وضريبة", en: "Editable lines, discount + VAT" },
    { ar: "إجماليات حية وختم مدفوعة وطباعة", en: "Live totals, paid stamp, print" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ]),
  page("page-approvals", "صفحة موافقات", "Approvals page", [
    { ar: "قائمة موافقات بقرارات ورفض بسبب", en: "Approval queue, reject with reason" },
    { ar: "سجل قرارات وتواصل فوري", en: "Decision log + instant feedback" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ]),
  page("page-settings", "صفحة إعدادات", "Settings page", [
    { ar: "تبويبات ملف وإشعارات وفوترة وأمان", en: "Profile, notifications, billing, security tabs" },
    { ar: "مفاتيح تبديل وحفظ مع تأكيد", en: "Toggles + save confirmation" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ]),
  page("page-login", "صفحة دخول", "Login page", [
    { ar: "تحقق بريد وكلمة سر وإظهار/إخفاء", en: "Email/password validation, show/hide" },
    { ar: "حالة نجاح وربط بـcallback", en: "Success state + login callback" },
    { ar: "عربي RTL وإنجليزي", en: "Arabic RTL + English" },
  ]),
];

export const catalog: Catalog = {
  categories: [
    { id: "data", label: { ar: "بيانات وجداول", en: "Data" } },
    { id: "forms", label: { ar: "نماذج وحقول", en: "Forms" } },
    { id: "workflow", label: { ar: "سير عمل", en: "Workflow" } },
    { id: "feedback", label: { ar: "تنبيهات وحالات", en: "Feedback" } },
    { id: "extras", label: { ar: "إضافات مجانية", en: "Extras · Free" } },
    { id: "pages", label: { ar: localProTestMode ? "صفحات كاملة · مجانية للاختبار" : "صفحات مدفوعة", en: localProTestMode ? "Pages · Free for testing" : "Pages · Pro" } },
  ],
  items: [...coreItems.map(withLocalTest), ...tableItems, ...appItems, ...extraItems, ...pageItems.map(withLocalTest)],
  // 21 core blocks (17 free + 4 Pro; table-suite is one block with six
  // table pages) + 15 extra components + 6 pages. Hero shows 42 blocks.
  counts: { core: GRIDUI_BLOCKS.length, extras: 15, pages: pageItems.length },
};
