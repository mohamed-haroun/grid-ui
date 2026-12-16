/**
 * Demo site data: every GridUI Vue component gets one catalog entry
 * and one page at #/components/<id>. Advanced blocks/pages are named on the
 * license page only — their MIT source lives in the React package.
 */
export type CategoryId = "primitives" | "core" | "extras";

export interface CatalogItem {
  id: string;
  /** Exported component name(s), shown as code. */
  name: string;
  category: CategoryId;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
  keywords: string;
  /** Template usage line; defaults to `<Name :lang="lang" />`. */
  usage?: string;
  /** Real, linkable versions of this component (>= 2, see VARIANTS). */
  variants: VariantDef[];
}

export const CATEGORIES: Array<{
  id: CategoryId; ar: string; en: string; descAr: string; descEn: string;
}> = [
  {
    id: "primitives", ar: "الأساسيات", en: "Primitives",
    descAr: "أزرار وحقول ومفاتيح وقوائم ومودال وحالات — الأساس اللي كل بلوك مبني عليه.",
    descEn: "Buttons, fields, toggles, menus, modal and states — the foundation every block is built on.",
  },
  {
    id: "core", ar: "البلوكات الأساسية", en: "Core blocks",
    descAr: "بلوكات لوحات تحكم مترابطة: جدول موارد وجداول متخصصة ونماذج وفلاتر وموافقات وتصدير.",
    descEn: "Connected back-office blocks: resource table, specialised tables, forms, filters, approvals and export.",
  },
  {
    id: "extras", ar: "إضافات", en: "Extras",
    descAr: "رسوم وتقويم وكانبان وشات وأسعار والحاجات الصغيرة اللي كل لوحة تحكم محتاجاها.",
    descEn: "Charts, calendar, kanban, chat, pricing and the small pieces every back office needs.",
  },
];

/* ---------- variants: every component has >=2 real versions ----------
 * Each variant is linkable (#/components/<id>/<variant>) and changes the
 * live preview (prop, state, layout or data) — never just a label. */
export interface VariantDef {
  id: string;
  ar: string;
  en: string;
  /** Extra search words (Arabic + English). */
  keywords: string;
}
const variant = (id: string, ar: string, en: string, keywords = ""): VariantDef =>
  ({ id, ar, en, keywords });

const stateVariants = (): VariantDef[] => [
  variant("ready", "جاهز", "Ready", "ready data جاهز بيانات"),
  variant("loading", "تحميل", "Loading", "loading skeleton تحميل هيكل"),
  variant("empty", "فاضي", "Empty", "empty no data فاضي فارغ"),
  variant("error", "خطأ", "Error", "error retry خطأ إعادة"),
];
const appStateVariants = (): VariantDef[] => [
  ...stateVariants(),
  variant("success", "نجاح", "Success", "success done نجاح تم"),
];

const VARIANTS: Record<string, VariantDef[]> = {
  /* primitives */
  "gui-root": [
    variant("ar-rtl", "عربي RTL", "Arabic RTL", "arabic rtl عربي يمين"),
    variant("en-ltr", "إنجليزي LTR", "English LTR", "english ltr إنجليزي شمال"),
  ],
  "gui-button": [
    variant("primary", "أساسي", "Primary", "primary main أساسي رئيسي"),
    variant("accent", "مميّز", "Accent", "accent مميز"),
    variant("soft", "خفيف", "Soft", "soft light خفيف"),
    variant("ghost", "شفاف بحدود", "Ghost", "ghost outline شفاف حدود"),
    variant("danger-soft", "خطر خفيف", "Danger soft", "danger delete خطر حذف"),
    variant("quiet", "هادي", "Quiet", "quiet هادي"),
  ],
  "gui-icon-button": [
    variant("notifications", "إشعارات", "Notifications", "bell notifications جرس إشعارات"),
    variant("settings", "إعدادات", "Settings", "settings gear إعدادات ترس"),
    variant("add", "إضافة", "Add", "add plus إضافة زائد"),
  ],
  "gui-card": [
    variant("plain", "بطاقة بسيطة", "Plain card", "plain simple بسيطة"),
    variant("with-action", "بطاقة بإجراء", "Card with action", "action button إجراء زرار"),
  ],
  "gui-field": [
    variant("with-hint", "بتلميح ومطلوب", "With hint + required", "hint required تلميح مطلوب"),
    variant("with-error", "برسالة خطأ", "With error", "error message خطأ رسالة"),
  ],
  "gui-input": [
    variant("text", "نص عادي", "Text", "text name نص اسم"),
    variant("search", "بحث", "Search", "search بحث"),
    variant("disabled", "معطّل", "Disabled", "disabled معطل مقفول"),
  ],
  "gui-textarea": [
    variant("notes", "ملحوظات طويلة", "Long notes", "notes long ملحوظات طويلة"),
    variant("compact", "مضغوط", "Compact", "compact short مضغوط قصير"),
    variant("disabled", "معطّل", "Disabled", "disabled معطل"),
  ],
  "gui-select": [
    variant("cities", "مدن", "Cities", "city cairo مدينة القاهرة"),
    variant("payment", "وسائل دفع", "Payment methods", "payment cash card دفع كاش كارت"),
    variant("disabled", "معطّل", "Disabled", "disabled معطل"),
  ],
  "gui-checkbox": [
    variant("checked", "محدد", "Checked", "checked on محدد"),
    variant("unchecked", "غير محدد بتلميح", "Unchecked with hint", "unchecked hint غير محدد تلميح"),
    variant("indeterminate", "جزئي", "Indeterminate", "indeterminate partial جزئي"),
    variant("disabled", "معطّل", "Disabled", "disabled معطل"),
  ],
  "gui-switch": [
    variant("on", "شغّال", "On", "on enabled شغال مفتوح"),
    variant("off", "مقفول", "Off", "off disabled مقفول"),
    variant("disabled", "معطّل", "Disabled", "disabled معطل"),
  ],
  "gui-avatar": [
    variant("large", "كبير", "Large", "large big كبير"),
    variant("medium", "متوسط", "Medium", "medium متوسط"),
    variant("small", "صغير", "Small", "small صغير"),
  ],
  "gui-avatar-stack": [
    variant("with-counter", "بعدّاد الباقيين", "With +N counter", "counter overflow عداد باقيين"),
    variant("all-shown", "الكل ظاهر", "Everyone shown", "all shown الكل ظاهر"),
    variant("large", "مقاس كبير", "Large size", "large size كبير مقاس"),
  ],
  "gui-progress-bar": [
    variant("in-progress", "قيد التقدم", "In progress", "progress uploading تقدم رفع"),
    variant("complete", "مكتمل", "Complete", "complete done مكتمل خلص"),
    variant("low", "نسبة قليلة", "Low value", "low goal قليلة هدف"),
  ],
  "gui-spinner": [
    variant("inline", "جنب نص", "Inline with label", "inline label نص"),
    variant("in-button", "جوه زرار", "Inside a button", "button saving زرار حفظ"),
    variant("large", "كبير لوحده", "Large standalone", "large standalone كبير"),
  ],
  "loading-state": [
    variant("rows", "صفوف كتير", "Many rows", "rows skeleton صفوف هيكل"),
    variant("compact", "صفوف قليلة", "Few rows", "compact few قليلة مضغوط"),
  ],
  "empty-state": [
    variant("default", "افتراضي", "Default", "default افتراضي"),
    variant("compact", "مضغوط", "Compact", "compact مضغوط"),
    variant("custom", "نص مخصص", "Custom text", "custom title مخصص عنوان"),
  ],
  "error-state": [
    variant("retryable", "بزر إعادة", "With retry", "retry إعادة محاولة"),
    variant("compact", "مضغوط", "Compact", "compact مضغوط"),
    variant("plain", "من غير زر", "Plain", "plain بسيط"),
  ],
  "async-boundary": stateVariants(),
  "gui-dropdown": [
    variant("align-start", "محاذاة البداية", "Align start", "align start بداية يمين"),
    variant("align-end", "محاذاة النهاية", "Align end", "align end نهاية شمال"),
  ],
  "gui-menu-item": [
    variant("default", "عادي", "Default", "default normal عادي"),
    variant("checked", "مثبّت/محدد", "Checked", "checked pinned محدد مثبت"),
    variant("disabled", "معطّل", "Disabled", "disabled معطل"),
    variant("danger", "خطر (حذف)", "Danger (delete)", "danger delete خطر حذف"),
  ],
  "gui-modal": [
    variant("standard", "قياسي", "Standard", "standard قياسي"),
    variant("wide", "عريض", "Wide", "wide عريض واسع"),
  ],
  "gui-drawer": [
    variant("details", "تفاصيل", "Details", "details تفاصيل"),
    variant("form", "نموذج تعديل", "Edit form", "form edit نموذج تعديل"),
  ],
  "toast-stack": [
    variant("success", "نجاح", "Success", "success saved نجاح حفظ"),
    variant("info", "معلومة", "Info", "info معلومة"),
    variant("danger", "خطر", "Danger", "danger error خطر خطأ"),
  ],
  "segmented-control": [
    variant("period", "فترة زمنية", "Time period", "period day week month فترة يوم أسبوع شهر"),
    variant("view", "طريقة عرض", "View mode", "view grid list عرض شبكة قائمة"),
  ],
  "gui-badge": [
    variant("default", "أساسية", "Default", "default أساسية"),
    variant("secondary", "خفيفة", "Secondary", "secondary خفيفة"),
    variant("outline", "محيطية", "Outline", "outline محيطية حدود"),
    variant("success", "نجاح بنقطة", "Success with dot", "success paid نجاح مدفوع"),
    variant("warning", "تحذير بنقطة", "Warning with dot", "warning pending تحذير انتظار"),
    variant("info", "معلومة بنقطة", "Info with dot", "info shipped معلومة شحن"),
    variant("destructive", "خطر", "Destructive", "destructive overdue خطر متأخر"),
  ],
  "gui-alert": [
    variant("warning", "تحذير قابل للإغلاق", "Warning, dismissible", "warning stock تحذير مخزون"),
    variant("success", "نجاح", "Success", "success payout نجاح تحويل"),
    variant("destructive", "خطأ", "Destructive", "destructive failed خطأ فشل"),
    variant("info", "معلومة", "Info", "info feature معلومة جديد"),
    variant("default", "افتراضي", "Default", "default افتراضي"),
  ],
  "gui-label": [
    variant("required", "مطلوب", "Required", "required مطلوب نجمة"),
    variant("plain", "عادية", "Plain", "plain عادية"),
    variant("disabled", "معطّلة", "Disabled", "disabled معطلة مقفولة"),
  ],
  "gui-separator": [
    variant("horizontal", "أفقي", "Horizontal", "horizontal أفقي"),
    variant("vertical", "عمودي", "Vertical", "vertical عمودي"),
  ],
  "gui-radio-group": [
    variant("vertical", "عمودي", "Vertical", "vertical عمودي"),
    variant("horizontal", "أفقي", "Horizontal", "horizontal أفقي"),
  ],
  "gui-slider": [
    variant("amount", "مبلغ بالجنيه", "Amount in EGP", "amount egp مبلغ جنيه"),
    variant("percent", "نسبة مئوية", "Percentage", "percent نسبة مئوية"),
  ],
  "gui-toggle": [
    variant("default", "افتراضي", "Default", "default افتراضي"),
    variant("outline", "بحدود", "Outline", "outline حدود"),
    variant("small", "صغير بحدود", "Small outline", "small صغير"),
  ],
  "gui-toggle-group": [
    variant("multiple", "اختيار متعدد", "Multiple selection", "multiple days متعدد أيام"),
    variant("single", "اختيار واحد", "Single selection", "single view واحد عرض"),
  ],
  "gui-breadcrumb": [
    variant("short", "مسار قصير", "Short trail", "short قصير"),
    variant("long", "مسار طويل مختصر", "Long trail with …", "long ellipsis طويل مختصر"),
  ],
  "gui-pagination": [
    variant("many", "صفحات كتير", "Many pages", "many ellipsis كتير اختصار"),
    variant("few", "صفحات قليلة", "Few pages", "few قليلة"),
    variant("disabled", "معطّل", "Disabled", "disabled معطل"),
  ],
  "gui-tooltip": [
    variant("top", "فوق", "Top", "top فوق"),
    variant("bottom", "تحت", "Bottom", "bottom تحت"),
  ],
  "gui-popover": [
    variant("start", "محاذاة البداية", "Align start", "align start بداية"),
    variant("center", "في النص", "Align center", "align center نص وسط"),
    variant("end", "محاذاة النهاية", "Align end", "align end نهاية"),
  ],
  "gui-collapsible": [
    variant("open", "مفتوح", "Open", "open expanded مفتوح"),
    variant("closed", "مقفول", "Closed", "closed collapsed مقفول"),
    variant("disabled", "معطّل", "Disabled", "disabled معطل"),
  ],
  "gui-table": [
    variant("full", "كامل بتذييل ومحدد", "Full: footer + selected row", "footer selected تذييل محدد مجموع"),
    variant("simple", "بسيط", "Simple", "simple بسيط"),
  ],
  "gui-aspect-ratio": [
    variant("video", "فيديو 16/9", "Video 16/9", "video 16/9 فيديو بانر"),
    variant("photo", "صورة 4/3", "Photo 4/3", "photo 4/3 صورة منتج"),
    variant("square", "مربع 1/1", "Square 1/1", "square 1/1 مربع"),
  ],
  "gui-scroll-area": [
    variant("vertical", "رأسي", "Vertical", "vertical رأسي"),
    variant("horizontal", "أفقي", "Horizontal", "horizontal أفقي"),
    variant("both", "اتجاهين", "Both directions", "both اتجاهين"),
  ],
  "gui-input-otp": [
    variant("six", "٦ خانات", "6 boxes", "six 6 ست خانات"),
    variant("four", "٤ خانات", "4 boxes", "four 4 أربع خانات"),
    variant("invalid", "كود غلط", "Invalid code", "invalid error غلط خطأ"),
  ],
  "gui-carousel": [
    variant("stats", "شرائح مؤشرات", "Stat slides", "stats kpi مؤشرات"),
    variant("offers", "شرائح عروض", "Offer slides", "offers promo عروض خصم"),
  ],
  "gui-aliases": [
    variant("dialog", "Dialog", "Dialog", "dialog modal مودال"),
    variant("sheet", "Sheet", "Sheet", "sheet drawer درج"),
    variant("dropdown", "DropdownMenu", "DropdownMenu", "dropdown menu قائمة"),
  ],
  /* core blocks */
  "resource-table": [
    variant("connected", "مترابط", "Connected", "connected مترابط كامل"),
    variant("compact", "مضغوط", "Compact", "compact مضغوط"),
    variant("cards", "بطاقات", "Cards", "cards بطاقات"),
  ],
  "table-orders": stateVariants(),
  "table-employees": stateVariants(),
  "table-products": stateVariants(),
  "table-finance": stateVariants(),
  "table-editable": stateVariants(),
  "table-tree": stateVariants(),
  "form-register": appStateVariants(),
  "form-login": appStateVariants(),
  "form-multi-step": appStateVariants(),
  "form-upload": appStateVariants(),
  "form-payment": appStateVariants(),
  "form-settings": appStateVariants(),
  "dashboard-overview": appStateVariants(),
  "reports-overview": appStateVariants(),
  "settings-overview": appStateVariants(),
  "filter-bar": [
    variant("horizontal", "أفقي", "Horizontal", "horizontal أفقي"),
    variant("sidebar", "جانبي", "Sidebar", "sidebar جانبي"),
    variant("chips", "شرائح", "Chips", "chips شرائح"),
  ],
  "saved-views": [
    variant("dirty", "فيه تعديلات مش محفوظة", "With unsaved changes", "dirty unsaved تعديلات حفظ"),
    variant("clean", "نضيف", "Clean", "clean نضيف محفوظ"),
  ],
  "bulk-actions": [
    variant("inline", "داخلي", "Inline", "inline داخلي"),
    variant("floating", "عائم", "Floating", "floating عائم"),
  ],
  "row-drawer": [
    variant("order-1042", "طلب ORD-1042", "Order ORD-1042", "order 1042 طلب"),
    variant("order-1041", "طلب ORD-1041", "Order ORD-1041", "order 1041 طلب"),
  ],
  "resource-form": [
    variant("single", "عمود واحد", "Single column", "single column عمود واحد"),
    variant("two-column", "عمودان", "Two columns", "two column عمودان"),
    variant("steps", "خطوات", "Steps", "steps wizard خطوات"),
  ],
  "async-select": [
    variant("multiple", "متعدد مع إنشاء", "Multiple + create", "multiple create متعدد إنشاء"),
    variant("single", "اختيار واحد", "Single", "single واحد"),
    variant("error", "حالة خطأ", "Error state", "error خطأ"),
  ],
  "date-range": [
    variant("with-summary", "مع ملخص", "With summary", "summary ملخص"),
    variant("field-only", "حقل بس", "Field only", "field حقل"),
    variant("disabled", "معطّل", "Disabled", "disabled معطل"),
  ],
  "money-field": [
    variant("full", "كامل بالمبلغ مكتوب", "Full, amount in words", "words vat مكتوب ضريبة"),
    variant("fixed-currency", "عملة ثابتة", "Fixed currency", "fixed currency عملة ثابتة"),
    variant("compact", "مضغوط من غير كلمات", "Compact, no words", "compact مضغوط"),
  ],
  "phone-field": [
    variant("with-actions", "بأزرار واتساب واتصال", "With WhatsApp/call actions", "whatsapp call actions واتساب اتصال"),
    variant("without-actions", "من غير أزرار", "Without actions", "plain بسيط"),
    variant("invalid", "رقم غلط", "Invalid number", "invalid error غلط خطأ"),
  ],
  "error-summary": [
    variant("error", "أخطاء", "Errors", "error validation أخطاء تحقق"),
    variant("success", "نجاح", "Success", "success نجاح"),
  ],
  "confirm-action": [
    variant("dialog", "حوار بكتابة النص", "Dialog, type to confirm", "dialog type confirm حوار كتابة"),
    variant("inline", "تأكيد داخلي", "Inline confirm", "inline داخلي أرشفة"),
  ],
  "approval-card": [
    variant("full", "كاملة بالمرفقات", "Full with attachments", "full attachments كاملة مرفقات"),
    variant("compact", "مضغوطة", "Compact", "compact مضغوطة"),
  ],
  "activity-timeline": [
    variant("composer", "بكتابة ملحوظة", "With note composer", "composer note ملحوظة كتابة"),
    variant("readonly", "قراءة بس", "Read-only", "readonly قراءة"),
    variant("loading", "تحميل", "Loading", "loading تحميل"),
  ],
  "status-badge": [
    variant("dot", "نقطة", "Dot", "dot نقطة"),
    variant("soft", "خفيفة", "Soft", "soft خفيفة"),
    variant("solid", "ممتلئة", "Solid", "solid ممتلئة"),
  ],
  "export-menu": [
    variant("menu", "قائمة", "Menu", "menu قائمة"),
    variant("panel", "لوحة", "Panel", "panel لوحة"),
  ],
  /* extras */
  "stat-card": [
    variant("plain", "عادية", "Plain", "plain عادية"),
    variant("gradient", "متدرجة", "Gradient", "gradient متدرجة"),
    variant("compact", "مضغوطة", "Compact", "compact مضغوطة"),
  ],
  "chart": [
    variant("bar", "أعمدة", "Bar", "bar columns أعمدة"),
    variant("line", "خط", "Line", "line trend خط اتجاه"),
    variant("donut", "دونات", "Donut", "donut دائري دونات"),
  ],
  "calendar": [
    variant("with-events", "بأحداث", "With events", "events dots أحداث نقاط"),
    variant("plain", "من غير أحداث", "Plain", "plain بسيط"),
    variant("bounded", "بحد أدنى وأقصى", "Bounded min/max", "min max bounded حدود"),
  ],
  "tabs": [
    variant("pills", "حبوب", "Pills", "pills حبوب"),
    variant("underline", "مسطّرة", "Underline", "underline مسطرة خط"),
    variant("boxed", "في صندوق", "Boxed", "boxed صندوق"),
  ],
  "accordion": [
    variant("single", "واحد مفتوح", "Single open", "single واحد"),
    variant("multiple", "أكثر من واحد", "Multiple open", "multiple متعدد"),
  ],
  "avatar": [
    variant("single", "أفاتار بحلقة", "Single with ring", "single ring حلقة"),
    variant("stack", "مجموعة متراكبة", "Stack", "stack group مجموعة"),
    variant("no-ring", "من غير حلقة", "No ring", "no ring من غير حلقة"),
  ],
  "progress": [
    variant("ring", "حلقة", "Ring", "ring حلقة"),
    variant("bar", "شريط", "Bar", "bar شريط"),
  ],
  "stepper": [
    variant("horizontal", "أفقي", "Horizontal", "horizontal أفقي"),
    variant("vertical", "عمودي", "Vertical", "vertical عمودي"),
  ],
  "toast": [
    variant("success", "نجاح", "Success", "success نجاح"),
    variant("error", "خطأ", "Error", "error خطأ"),
    variant("info", "معلومة", "Info", "info معلومة"),
  ],
  "kanban": [
    variant("orders", "لوحة طلبات", "Orders board", "orders board طلبات لوحة"),
    variant("tasks", "لوحة مهام", "Tasks board", "tasks board مهام لوحة"),
  ],
  "chat": [
    variant("quick-replies", "بردود سريعة", "With quick replies", "quick replies ردود سريعة"),
    variant("typing", "مؤشر كتابة", "Typing indicator", "typing كتابة يكتب"),
    variant("plain", "من غير ردود سريعة", "Plain", "plain بسيط"),
  ],
  "command-palette": [
    variant("all", "كل الأوامر", "All commands", "all commands كل أوامر"),
    variant("navigation", "تنقّل بس", "Navigation only", "navigation تنقل"),
    variant("actions", "إجراءات بس", "Actions only", "actions إجراءات"),
  ],
  "pricing": [
    variant("three-plans", "٣ خطط", "Three plans", "three plans ثلاث خطط"),
    variant("two-plans", "خطتين", "Two plans", "two plans خطتين"),
  ],
  "extras-empty-state": [
    variant("inbox", "بريد فاضي", "Inbox", "inbox بريد"),
    variant("search", "لا نتائج بحث", "No search results", "search بحث نتائج"),
    variant("error", "خطأ", "Error", "error خطأ"),
    variant("success", "نجاح", "Success", "success نجاح"),
  ],
  "skeleton": [
    variant("lines", "أسطر", "Lines", "lines أسطر"),
    variant("card", "بطاقة", "Card", "card بطاقة"),
    variant("table", "جدول", "Table", "table جدول"),
    variant("stat", "إحصائية", "Stat", "stat إحصائية"),
  ],
};

export const variantsOf = (id: string): VariantDef[] => VARIANTS[id] ?? [];
/** The selected variant, falling back to the component's first variant. */
export const variantOf = (item: CatalogItem, variantId?: string): VariantDef =>
  item.variants.find((entry) => entry.id === variantId) ?? item.variants[0];
export const TOTAL_VARIANTS = Object.values(VARIANTS)
  .reduce((sum, list) => sum + list.length, 0);


const p = (
  id: string, name: string, ar: string, en: string,
  descAr: string, descEn: string, keywords: string,
  extra: Partial<Omit<CatalogItem, "variants">> = {},
): CatalogItem => ({ id, name, category: "primitives", ar, en, descAr, descEn, keywords, ...extra, variants: variantsOf(id) });
const c = (
  id: string, name: string, ar: string, en: string,
  descAr: string, descEn: string, keywords: string,
  extra: Partial<Omit<CatalogItem, "variants">> = {},
): CatalogItem => ({ id, name, category: "core", ar, en, descAr, descEn, keywords, ...extra, variants: variantsOf(id) });
const x = (
  id: string, name: string, ar: string, en: string,
  descAr: string, descEn: string, keywords: string,
  extra: Partial<Omit<CatalogItem, "variants">> = {},
): CatalogItem => ({ id, name, category: "extras", ar, en, descAr, descEn, keywords, ...extra, variants: variantsOf(id) });

export const COMPONENTS: CatalogItem[] = [
  /* ---------- primitives ---------- */
  p("gui-root", "GuiRoot", "الجذر", "Root wrapper",
    "بيظبط اللغة والاتجاه (RTL/LTR) لأي جزء من الواجهة.",
    "Sets language and direction (RTL/LTR) for any part of the UI.",
    "root dir rtl ltr lang اتجاه لغة جذر",
    { usage: '<GuiRoot lang="ar">…</GuiRoot>' }),
  p("gui-button", "GuiButton", "الأزرار", "Buttons",
    "ستة أشكال وثلاثة مقاسات وحالة تحميل وتعطيل.",
    "Six variants, three sizes, loading and disabled states.",
    "button primary accent ghost danger زر أزرار",
    { usage: '<GuiButton variant="primary">احفظ</GuiButton>' }),
  p("gui-icon-button", "GuiIconButton", "زر أيقونة", "Icon button",
    "زر أيقونة واحد بتسمية واضحة لقارئ الشاشة.",
    "A single-icon button with a clear screen-reader label.",
    "icon button bell settings أيقونة إشعارات",
    { usage: '<GuiIconButton label="الإشعارات"><Bell :size="18" /></GuiIconButton>' }),
  p("gui-card", "GuiCard", "بطاقة", "Card",
    "سطح البطاقة الأساسي بحدود الثيم وزواياه.",
    "The base card surface with the theme's borders and corners.",
    "card surface panel بطاقة سطح",
    { usage: "<GuiCard>…</GuiCard>" }),
  p("gui-field", "GuiField", "حقل بتسمية", "Labelled field",
    "تسمية ونجمة مطلوب وتلميح ورسالة خطأ حوالين أي إدخال.",
    "Label, required mark, hint and error message around any input.",
    "field label hint error required تسمية خطأ مطلوب",
    { usage: '<GuiField label="اسم المتجر" required html-for="name">…</GuiField>' }),
  p("gui-input", "GuiInput", "حقل نص", "Text input",
    "حقل نصي بشكل الثيم وحالة خطأ.",
    "A themed text input with an error state.",
    "input text حقل نص إدخال",
    { usage: '<GuiInput v-model="name" placeholder="متجر النور" />' }),
  p("gui-textarea", "GuiTextarea", "نص طويل", "Textarea",
    "منطقة نص متعددة الأسطر بنفس شكل الحقول.",
    "A multi-line text area matching the field style.",
    "textarea notes ملحوظات نص طويل",
    { usage: '<GuiTextarea v-model="notes" rows="3" />' }),
  p("gui-select", "GuiSelect", "قائمة اختيار", "Select",
    "قائمة اختيار أصلية بشكل الثيم واتجاه صح.",
    "A native select with theme styling and correct direction.",
    "select dropdown city قائمة اختيار مدينة",
    { usage: '<GuiSelect v-model="city"><option value="cairo">القاهرة</option></GuiSelect>' }),
  p("gui-checkbox", "GuiCheckbox", "مربع اختيار", "Checkbox",
    "مربع اختيار بتسمية وتلميح اختياري.",
    "A checkbox with a label and optional hint.",
    "checkbox check مربع اختيار",
    { usage: '<GuiCheckbox v-model="daily" label="التقرير اليومي" />' }),
  p("gui-switch", "GuiSwitch", "مفتاح تشغيل", "Switch",
    "مفتاح تشغيل/إيقاف بتسمية وتلميح.",
    "An on/off switch with label and hint.",
    "switch toggle مفتاح تشغيل إيقاف",
    { usage: '<GuiSwitch v-model="notify" label="إشعارات واتساب" />' }),
  p("gui-avatar", "GuiAvatar", "أفاتار", "Avatar",
    "أفاتار بالأحرف الأولى ولون ثابت من الاسم.",
    "Initials avatar with a stable colour derived from the name.",
    "avatar initials أفاتار أحرف",
    { usage: '<GuiAvatar name="سارة محمود" :size="44" />' }),
  p("gui-avatar-stack", "GuiAvatarStack", "مجموعة أفاتار", "Avatar stack",
    "أفاتارات متراكبة مع عدّاد للباقيين.",
    "Overlapping avatars with a counter for the rest.",
    "avatar stack group مجموعة فريق",
    { usage: '<GuiAvatarStack :names="team" :max="4" />' }),
  p("gui-progress-bar", "GuiProgressBar", "شريط تقدم", "Progress bar",
    "شريط تقدم بتسمية ونسبة مئوية.",
    "A labelled progress bar with a percentage.",
    "progress bar upload تقدم رفع",
    { usage: '<GuiProgressBar :value="64" label="تقدم الرفع" />' }),
  p("gui-spinner", "GuiSpinner", "مؤشر تحميل", "Spinner",
    "مؤشر تحميل دوّار صغير.",
    "A small spinning loading indicator.",
    "spinner loading تحميل انتظار",
    { usage: "<GuiSpinner :size=\"18\" />" }),
  p("loading-state", "LoadingState", "حالة التحميل", "Loading state",
    "هيكل تحميل (skeleton) على شكل صفوف.",
    "A row-shaped loading skeleton.",
    "loading skeleton state تحميل هيكل",
    { usage: '<LoadingState :lang="lang" :rows="3" />' }),
  p("empty-state", "EmptyState", "حالة الفراغ", "Empty state",
    "رسالة فراغ بأيقونة وتلميح وإجراء اختياري.",
    "An empty message with icon, hint and optional action.",
    "empty state inbox فراغ فاضي",
    { usage: '<EmptyState :lang="lang" compact />' }),
  p("error-state", "ErrorState", "حالة الخطأ", "Error state",
    "رسالة خطأ مع زر إعادة محاولة.",
    "An error message with a retry button.",
    "error state retry خطأ إعادة",
    { usage: '<ErrorState :lang="lang" retryable @retry="reload" />' }),
  p("async-boundary", "AsyncBoundary", "حد الحالات", "Async boundary",
    "بيبدّل بين تحميل وفراغ وخطأ ومحتوى حسب الحالة.",
    "Switches between loading, empty, error and content by state.",
    "async boundary state حالات تحميل خطأ",
    { usage: '<AsyncBoundary :state="state" :lang="lang">…</AsyncBoundary>' }),
  p("gui-dropdown", "GuiDropdown", "قائمة منسدلة", "Dropdown menu",
    "قائمة منسدلة بتنقّل بالكيبورد وإغلاق بـEsc.",
    "A dropdown menu with keyboard navigation and Escape to close.",
    "dropdown menu قائمة منسدلة",
    { usage: '<GuiDropdown label="القائمة"><template #trigger>…</template>…</GuiDropdown>' }),
  p("gui-menu-item", "GuiMenuItem", "عنصر قائمة", "Menu item",
    "عنصر قائمة بحالات: محدد، معطّل، خطر.",
    "A menu item with checked, disabled and danger states.",
    "menu item عنصر قائمة حذف",
    { usage: "<GuiMenuItem danger>حذف</GuiMenuItem>" }),
  p("gui-modal", "GuiModal", "مودال", "Modal",
    "نافذة منبثقة: التركيز محبوس جوه وEsc بيقفل وبيرجع للزرار.",
    "A dialog with trapped focus; Escape closes and focus returns.",
    "modal dialog popup مودال نافذة",
    { usage: '<GuiModal :open="open" :lang="lang" title="…" @close="open = false">…</GuiModal>' }),
  p("gui-drawer", "GuiDrawer", "درج جانبي", "Drawer",
    "لوحة جانبية منزلقة من حافة الشاشة باتجاه اللغة.",
    "A slide-over panel from the language-aware screen edge.",
    "drawer slide over درج جانبي",
    { usage: '<GuiDrawer :open="open" :lang="lang" @close="open = false">…</GuiDrawer>' }),
  p("toast-stack", "ToastStack", "تنبيهات أساسية", "Toast stack",
    "تنبيهات البلوكات الأساسية مع useToasts.",
    "Core-block toasts, driven by useToasts().",
    "toast notification تنبيه إشعار",
    { usage: '<ToastStack :lang="lang" :toasts="toasts" @dismiss="dismiss" />' }),
  p("segmented-control", "SegmentedControl", "اختيار مجزأ", "Segmented control",
    "اختيار واحد من مجموعة صغيرة، زي الفترة الزمنية.",
    "Pick one of a small set, like a time period.",
    "segmented period tabs اختيار فترة",
    { usage: '<SegmentedControl v-model="period" :options="options" />' }),


  p("gui-badge", "GuiBadge", "شارة", "Badge",
    "شارة صغيرة مدوّرة بالكامل: أساسية وخفيفة ومحيطية وحالات نجاح وتحذير وخطر ومعلومة، مع نقطة اختيارية.",
    "A fully-round small badge: default, secondary, outline, success, warning, destructive and info, with an optional dot.",
    "badge tag chip label شارة وسم حالة",
    { usage: '<GuiBadge variant="success" dot>مدفوع</GuiBadge>' }),
  p("gui-alert", "GuiAlert", "تنبيه", "Alert",
    "تنبيه بعنوان وأيقونة وإجراء وإغلاق اختياري، بأدوار alert/status لقارئ الشاشة.",
    "An alert with title, icon, optional action and dismiss, using alert/status roles for screen readers.",
    "alert banner warning notice تنبيه تحذير رسالة",
    { usage: '<GuiAlert variant="warning" title="المخزون قرب يخلص">باقي ٣ قطع بس.</GuiAlert>' }),
  p("gui-label", "GuiLabel", "تسمية", "Label",
    "تسمية حقل مرتبطة بـhtmlFor مع نجمة مطلوب وحالة تعطيل.",
    "A field label bound with htmlFor, a required mark and a disabled state.",
    "label form field تسمية حقل نموذج",
    { usage: '<GuiLabel html-for="name" required>اسم المتجر</GuiLabel>' }),
  p("gui-separator", "GuiSeparator", "فاصل", "Separator",
    "خط فاصل أفقي أو عمودي، زخرفي أو بدور separator لقارئ الشاشة.",
    "A horizontal or vertical divider, decorative or exposed as a separator to screen readers.",
    "separator divider line فاصل خط",
    { usage: '<GuiSeparator />  <!-- or orientation="vertical" -->' }),
  p("gui-radio-group", "GuiRadioGroup", "مجموعة اختيار واحد", "Radio group",
    "اختيار واحد من قائمة بتسميات وتلميحات، بأسهم الكيبورد الأصلية وv-model.",
    "Pick one from a list with labels and hints, native arrow-key behaviour and v-model.",
    "radio group options choice راديو اختيار واحد",
    { usage: '<GuiRadioGroup v-model="pay" label="طريقة الدفع" :options="options" />' }),
  p("gui-slider", "GuiSlider", "منزلق", "Slider",
    "منزلق قيمة بتسمية وقيمة حية بتنسيق ar-EG وخطوات وحد أدنى وأقصى.",
    "A value slider with label, live ar-EG formatted value, steps and min/max.",
    "slider range value منزلق قيمة نطاق",
    { usage: '<GuiSlider v-model="budget" :min="0" :max="15000" :step="500" label="أقصى مبلغ" show-value />' }),
  p("gui-toggle", "GuiToggle", "زر تبديل", "Toggle",
    "زر ضغطة واحدة يبدّل حالة، بـaria-pressed وشكلين ومقاسين.",
    "A press-to-toggle button with aria-pressed, two variants and two sizes.",
    "toggle press button زر تبديل ضغطة",
    { usage: '<GuiToggle v-model="bold" variant="outline">عريض</GuiToggle>' }),
  p("gui-toggle-group", "GuiToggleGroup", "مجموعة تبديل", "Toggle group",
    "مجموعة أزرار تبديل: اختيار واحد أو أكثر، بتنقّل أسهم وHome/End واتجاه عربي صح.",
    "A group of toggle buttons: single or multiple selection, arrow/Home/End navigation, RTL-aware.",
    "toggle group segmented multiple مجموعة تبديل اختيار",
    { usage: '<GuiToggleGroup v-model="days" type="multiple" :options="options" />' }),
  p("gui-breadcrumb", "GuiBreadcrumb", "مسار التنقل", "Breadcrumb",
    "مسار تنقل بروابط وعنصر حالي وفواصل بتنعكس في العربي، واختصار … للمسارات الطويلة.",
    "Breadcrumb trail with links, a current item, RTL-flipping separators and … for long trails.",
    "breadcrumb navigation path مسار تنقل روابط",
    { usage: '<GuiBreadcrumb :lang="lang" :items="[{ label: \'الرئيسية\', href: \'#/\' }, { label: \'الطلبات\' }]" />' }),
  p("gui-pagination", "GuiPagination", "ترقيم الصفحات", "Pagination",
    "ترقيم صفحات بأسهم واختصار … وأرقام ar-EG وaria-current، وv-model للصفحة الحالية.",
    "Pagination with arrows, … ellipsis, ar-EG numerals, aria-current and v-model for the current page.",
    "pagination pages next previous ترقيم صفحات التالي السابق",
    { usage: '<GuiPagination v-model="page" :total-pages="12" :lang="lang" />' }),
  p("gui-tooltip", "GuiTooltip", "تلميح", "Tooltip",
    "تلميح عند المرور أو التركيز أو اللمس، بيقفل بـEsc ومرتبط بـaria-describedby.",
    "A tooltip on hover, focus or tap; Escape closes it and it is wired with aria-describedby.",
    "tooltip hint hover تلميح مساعدة",
    { usage: '<GuiTooltip text="نسخ رقم الطلب"><GuiIconButton label="نسخ">…</GuiIconButton></GuiTooltip>' }),
  p("gui-popover", "GuiPopover", "لوحة منبثقة", "Popover",
    "لوحة غير مودالية فوق أي زرار: بتنقلب لفوق عند الحاجة، وEsc والضغط بره بيقفلوها والتركيز بيرجع.",
    "A non-modal panel anchored to any trigger: flips up when needed, Escape/outside-click close it, focus returns.",
    "popover panel popup لوحة منبثقة",
    { usage: '<GuiPopover v-model:open="open" label="فلترة"><template #trigger>…</template>…</GuiPopover>' }),
  p("gui-collapsible", "GuiCollapsible", "قابل للطي", "Collapsible",
    "قسم بيفتح ويقفل بحركة ناعمة تحترم تقليل الحركة، وaria-expanded/controls.",
    "A section that expands and collapses with reduced-motion-safe animation and aria-expanded/controls.",
    "collapsible expand collapse details قابل طي فتح إغلاق",
    { usage: '<GuiCollapsible v-model:open="open" title="تفاصيل الشحن">…</GuiCollapsible>' }),
  p("gui-table", "GuiTable", "جدول بسيط", "Table",
    "جدول دلالي بسيط: GuiTable وHeader/Body/Footer/Row/Head/Cell/Caption في منطقة تمرير بالكيبورد. للبحث والفرز والتحديد استخدم جدول الموارد.",
    "A simple semantic table: GuiTable plus Header/Body/Footer/Row/Head/Cell/Caption in a keyboard-scrollable region. For search, sorting and selection use the resource table.",
    "table rows columns semantic جدول صفوف أعمدة",
    { usage: '<GuiTable caption="آخر الطلبات"><GuiTableHeader>…</GuiTableHeader><GuiTableBody>…</GuiTableBody></GuiTable>' }),
  p("gui-aspect-ratio", "GuiAspectRatio", "نسبة أبعاد", "Aspect ratio",
    "حاوية بتحافظ على نسبة أبعاد ثابتة للصور والفيديو والخرائط.",
    "A container that keeps a fixed aspect ratio for images, video and maps.",
    "aspect ratio image video نسبة أبعاد صورة",
    { usage: '<GuiAspectRatio ratio="16/9"><img src="…" alt="" /></GuiAspectRatio>' }),
  p("gui-scroll-area", "GuiScrollArea", "منطقة تمرير", "Scroll area",
    "منطقة تمرير مخصصة رأسية أو أفقية، قابلة للتركيز والتمرير بالكيبورد.",
    "A styled vertical or horizontal scroll region, focusable and keyboard-scrollable.",
    "scroll area overflow تمرير منطقة قائمة",
    { usage: '<GuiScrollArea max-height="16rem" label="النشاط">…</GuiScrollArea>' }),
  p("gui-input-otp", "GuiInputOtp", "كود التحقق", "Input OTP",
    "خانات كود تحقق: لصق الكود كله مرة واحدة، أرقام عربية بتتحول، تنقّل بالأسهم وBackspace، وحدث complete.",
    "Verification-code boxes: paste the whole code at once, Arabic-Indic digits convert, arrow/Backspace navigation and a complete event.",
    "otp code verification pin كود تحقق رمز",
    { usage: '<GuiInputOtp v-model="code" :length="6" :lang="lang" @complete="verify" />' }),
  p("gui-carousel", "GuiCarousel", "عارض شرائح", "Carousel",
    "عارض شرائح بأسهم ونقاط وسحب باللمس وتنقّل كيبورد واتجاه عربي، مع إعلان لقارئ الشاشة.",
    "A slide carousel with arrows, dots, touch swipe, keyboard navigation, RTL direction and screen-reader announcements.",
    "carousel slides gallery slider كاروسيل عارض شرائح صور",
    { usage: '<GuiCarousel v-model="slide" :items="slides" :lang="lang"><template #default="{ item }">…</template></GuiCarousel>' }),
  p("gui-aliases", "Dialog / Sheet / DropdownMenu", "أسماء مألوفة", "Familiar aliases",
    "نفس GuiModal وGuiDrawer وGuiDropdown بأسماء مألوفة — بنفس API بتاعة GridUI ‏(:open و@close و#trigger)، مش نسخة compound.",
    "GuiModal, GuiDrawer and GuiDropdown under familiar names — with GridUI's own API (:open, @close, #trigger), not a compound-component clone.",
    "dialog sheet dropdown menu alias modal drawer مودال درج قائمة أسماء",
    { usage: '<Dialog :open="open" title="…" @close="open = false">…</Dialog>' }),

  /* ---------- core blocks  ---------- */
  c("resource-table", "ResourceTable", "جدول الموارد", "Resource table",
    "بحث وشرائح حالة وفرز واختيار وتصدير CSV وترقيم صفحات، بثلاثة أشكال وحالات تحميل وفراغ وخطأ.",
    "Search, status chips, sorting, selection, CSV export and pagination — three variants, loading/empty/error states.",
    "table orders search sort pagination جدول طلبات بحث فرز",
    { usage: '<ResourceTable v-model:selected="selected" :lang="lang" />' }),
  c("table-orders", "TableSuite", "جدول طلبات", "Orders table",
    "تنفيذ ودفع منفصلين، تقدم مراحل، تفاصيل بنود وشحن، إجراءات جماعية وحالات كاملة.",
    "Fulfilment and payment kept separate, stage progress, line/shipping detail, bulk actions and full states.",
    "table orders fulfilment payment جدول طلبات تنفيذ دفع",
    { usage: '<TableSuite kind="orders" :lang="lang" />' }),
  c("table-employees", "TableSuite", "جدول موظفين", "Employees table",
    "قسم وفرع وحضور اليوم وأداء ومرتب وتواصل، مع نقل جماعي وكشف حضور.",
    "Department, branch, today's attendance, performance, salary and contact, with bulk transfer and attendance export.",
    "table employees attendance hr جدول موظفين حضور",
    { usage: '<TableSuite kind="employees" :lang="lang" />' }),
  c("table-products", "TableSuite", "جدول منتجات بصور", "Products table with images",
    "بلاطات منتج ملونة، سعر وخصم وصحة مخزون ومبيعات وتقييم ونشر/إخفاء.",
    "Coloured product tiles, price/discount, stock health, sales, rating and publish/hide.",
    "table products images stock جدول منتجات صور مخزون",
    { usage: '<TableSuite kind="products" :lang="lang" />' }),
  c("table-finance", "TableSuite", "جدول مالي", "Finance table",
    "قيود مدين ودائن ورصيد جارٍ وإجماليات وتوازن وتسوية.",
    "Debit/credit journal, running balance, totals, balance check and reconciliation.",
    "table finance ledger debit credit جدول مالي قيود",
    { usage: '<TableSuite kind="finance" :lang="lang" />' }),
  c("table-editable", "TableSuite", "جدول قابل للتحرير", "Editable table",
    "تحرير inline بتحقق وتتبع تعديلات وحفظ وتراجع وتنقل كيبورد.",
    "Inline editing with validation, change tracking, save/undo and keyboard flow.",
    "table editable inline validation جدول تحرير تعديل",
    { usage: '<TableSuite kind="editable" :lang="lang" />' }),
  c("table-tree", "TableSuite", "جدول شجري", "Tree table",
    "شجرة حسابات/تصنيفات بطي وتوسيع وتجميعات وبحث يفتح الأسلاف وتحديد متسلسل.",
    "Chart-of-accounts/category tree with collapse, rollups, ancestor-revealing search and cascading selection.",
    "table tree hierarchy accounts جدول شجري حسابات",
    { usage: '<TableSuite kind="tree" :lang="lang" />' }),
  c("form-register", "AppSuite", "نموذج تسجيل", "Register form", "قوة كلمة سر وموبايل مصري وشروط.", "Password strength, Egyptian phone and terms.", "form register signup نموذج تسجيل", { usage: '<AppSuite kind="register" :lang="lang" />' }),
  c("form-login", "AppSuite", "نموذج دخول", "Login form", "بريد أو موبايل وتنبيه Caps Lock.", "Email or phone and Caps Lock warning.", "form login نموذج دخول", { usage: '<AppSuite kind="login" :lang="lang" />' }),
  c("form-multi-step", "AppSuite", "نموذج متعدد الخطوات", "Multi-step form", "أربع خطوات بتحقق ومراجعة.", "Four steps with validation and review.", "form wizard steps نموذج خطوات", { usage: '<AppSuite kind="multi-step" :lang="lang" />' }),
  c("form-upload", "AppSuite", "نموذج رفع ملفات", "Upload form", "سحب وإفلات وتقدم وإعادة محاولة.", "Drag-drop, progress and retry.", "form upload files رفع ملفات", { usage: '<AppSuite kind="upload" :lang="lang" />' }),
  c("form-payment", "AppSuite", "نموذج دفع", "Payment form", "بطاقة ومحفظة وكاش وتحويل وخصم.", "Card, wallet, cash, transfer and discount.", "form payment checkout دفع", { usage: '<AppSuite kind="payment" :lang="lang" />' }),
  c("form-settings", "AppSuite", "نموذج إعدادات", "Settings form", "هوية متجر وفحص رابط وحفظ لاصق.", "Store identity, slug check and sticky save.", "form settings store إعدادات متجر", { usage: '<AppSuite kind="settings-form" :lang="lang" />' }),
  c("dashboard-overview", "AppSuite", "داشبورد", "Dashboard overview", "مؤشرات ورسم وطلبات ومهام.", "KPIs, chart, orders and tasks.", "dashboard kpi chart داشبورد مؤشرات", { usage: '<AppSuite kind="dashboard" :lang="lang" />' }),
  c("reports-overview", "AppSuite", "تقارير", "Reports overview", "أنواع تقارير ومعاينة وتصدير CSV.", "Report types, preview and CSV export.", "reports export csv تقارير تصدير", { usage: '<AppSuite kind="reports" :lang="lang" />' }),
  c("settings-overview", "AppSuite", "إعدادات عامة", "Settings overview", "ملف وأمان وفوترة وفريق وخطر.", "Profile, security, billing, team and danger.", "settings security billing إعدادات أمان", { usage: '<AppSuite kind="settings" :lang="lang" />' }),
  c("filter-bar", "FilterBar", "شريط الفلاتر", "Filter bar",
    "فلاتر متعددة بعدّادات ومنزلق مبلغ ونطاقات تاريخ وحبوب قابلة للإزالة.",
    "Faceted filters with counts, an amount slider, date presets and removable pills.",
    "filter facets pills فلاتر تصفية",
    { usage: '<FilterBar v-model="filters" :lang="lang" />' }),
  c("saved-views", "SavedViews", "العروض المحفوظة", "Saved views",
    "عروض مسمّاة: اختيار وإنشاء وتسمية ونسخ وتثبيت وافتراضي وحذف مع تراجع.",
    "Named presets: select, create, rename, duplicate, pin, default, delete with undo.",
    "saved views presets عروض محفوظة",
    { usage: '<SavedViews :lang="lang" @select="apply" />' }),
  c("bulk-actions", "BulkActions", "الإجراءات الجماعية", "Bulk actions",
    "تعيين ووسم وتصدير وأرشفة وحذف للعناصر المحددة، مع تأكيد وتراجع.",
    "Assign, tag, export, archive and delete the selection, with confirm and undo.",
    "bulk actions selection جماعية تحديد حذف",
    { usage: '<BulkActions :lang="lang" :count="selected.length" />' }),
  c("row-drawer", "RowDrawer", "درج الصف", "Row drawer",
    "تفاصيل الصف: تعديل الحالة وتحصيل الدفع والتوصيل والبنود وسجل النشاط.",
    "Row details: status editing, payment collection, delivery, line items, activity tab.",
    "row drawer details order درج تفاصيل طلب",
    { usage: '<RowDrawer v-model:open="open" :lang="lang" :row="row" />' }),
  c("resource-form", "ResourceForm", "نموذج المورد", "Resource form",
    "نموذج كامل بيجمع الاختيار البحثي والفلوس والموبايل وملخص الأخطاء وملخص حي.",
    "A full form composing async select, money, phone and error summary, with a live summary.",
    "form order create نموذج طلب إنشاء",
    { usage: '<ResourceForm :lang="lang" variant="steps" />' }),
  c("async-select", "AsyncSelect", "الاختيار البحثي", "Async select",
    "بحث خادم مؤجل مع تنقّل كيبورد وتمييز المطابقة واختيار متعدد وإنشاء جديد.",
    "Debounced server search with keyboard navigation, match highlighting, multi-select and create-new.",
    "async select search customer بحثي عميل اختيار",
    { usage: '<AsyncSelect v-model="customer" :lang="lang" multiple allow-create />' }),
  c("date-range", "DateRange", "نطاق التاريخ", "Date range",
    "اختصارات جاهزة وتقويم شهرين لاختيار نطاق وعدد الأيام، مع ملخص.",
    "Presets plus a two-month range calendar and day count, with a summary.",
    "date range calendar presets تاريخ نطاق تقويم",
    { usage: '<DateRange v-model="range" :lang="lang" />' }),
  c("money-field", "MoneyField", "حقل الفلوس", "Money field",
    "اختيار عملة وخطوات ومبالغ سريعة وضريبة ١٤٪ والمبلغ مكتوب بالعربي.",
    "Currency picker, steppers, quick amounts, +14% VAT and the Arabic amount in words.",
    "money amount currency vat فلوس مبلغ عملة ضريبة",
    { usage: '<MoneyField v-model="amount" :lang="lang" />' }),
  c("phone-field", "PhoneField", "حقل الموبايل", "Phone field",
    "بيوحّد +20 والأرقام العربية، وبيعرف الشبكة، وبيتحقق، مع واتساب واتصال ونسخ.",
    "Normalises +20 and Arabic-Indic digits, detects the operator, validates, with WhatsApp/call/copy.",
    "phone mobile egypt whatsapp موبايل رقم شبكة",
    { usage: '<PhoneField v-model="phone" :lang="lang" />' }),
  c("error-summary", "ErrorSummary", "ملخص الأخطاء", "Error summary",
    "أخطاء مجمعة قابلة للنقر بتوديك للحقل وتركّز عليه، ونسخة نجاح.",
    "Grouped clickable errors that scroll to and focus the field; success variant too.",
    "error summary validation أخطاء تحقق",
    { usage: '<ErrorSummary :lang="lang" :errors="errors" />' }),
  c("confirm-action", "ConfirmAction", "تأكيد محروس", "Confirm action",
    "تأكيد بالعواقب وكتابة النص وسبب اختياري وحالة انشغال.",
    "Confirmation with consequences, type-to-confirm, optional reason and busy state.",
    "confirm delete guard تأكيد حذف",
    { usage: '<ConfirmAction :lang="lang" type-to-confirm="ORD-1042" />' }),
  c("approval-card", "ApprovalCard", "بطاقة موافقة", "Approval card",
    "عرض الفروق والمرفقات وعدّاد SLA حي وموافقة أو رفض بسبب أو طلب تعديل، مع تراجع.",
    "Diff view, attachments, live SLA countdown, approve / reject with reason / request changes, with undo.",
    "approval approve reject sla موافقة رفض",
    { usage: '<ApprovalCard :lang="lang" @decide="onDecide" />' }),
  c("activity-timeline", "ActivityTimeline", "سجل النشاط", "Activity timeline",
    "أحداث مجمعة بالأيام وفلاتر أنواع وأوقات نسبية وكتابة ملحوظات.",
    "Day-grouped events, kind filters, relative times and a note composer.",
    "timeline activity history سجل نشاط تاريخ",
    { usage: '<ActivityTimeline :lang="lang" />' }),
  c("status-badge", "StatusBadge / StatusSelect", "شارات الحالة", "Status badges",
    "١٧ حالة بست درجات وثلاثة أشكال ونبض وأيقونات، واختيار بالنقر للتغيير.",
    "17 statuses, 6 tones, three variants, pulse and icons, plus click-to-change select.",
    "status badge select حالة شارة",
    { usage: '<StatusBadge status="pending" :lang="lang" />' }),
  c("export-menu", "ExportMenu", "قائمة التصدير", "Export menu",
    "تنزيل حقيقي CSV وExcel وJSON وطباعة، باختيار الأعمدة والنطاق وعناوين عربية.",
    "Real CSV, Excel (TSV) and JSON downloads plus print, with column/scope selection and Arabic headers.",
    "export csv excel json print تصدير تنزيل",
    { usage: '<ExportMenu :lang="lang" variant="panel" />' }),

  /* ---------- extras (15) ---------- */
  x("stat-card", "StatCard", "بطاقة إحصائية", "Stat card",
    "رقم رئيسي مع تغيّر ورسم مصغر وتلميح.",
    "A headline number with delta, sparkline and hint.",
    "stat kpi card sales إحصائية مبيعات",
    { usage: '<StatCard :lang="lang" label="مبيعات النهارده" value="٤٨٫٥ ألف" :delta="12" />' }),
  x("chart", "Chart", "الرسوم", "Charts",
    "رسوم SVG خفيفة بدون مكتبات: أعمدة وخط ودونات، بقيم عند المرور.",
    "Pure SVG charts: bar, line and donut, with hover values.",
    "chart bar line donut graph رسم بياني",
    { usage: '<Chart :lang="lang" type="bar" :data="points" />' }),
  x("calendar", "Calendar", "التقويم", "Calendar",
    "شبكة شهر بنقاط أحداث وقفزة لليوم وحد أدنى وأقصى.",
    "A month grid with event dots, today jump and min/max.",
    "calendar month events تقويم شهر أحداث",
    { usage: '<Calendar v-model="day" :lang="lang" />' }),
  x("tabs", "Tabs", "التبويبات", "Tabs",
    "تبويبات بشارات وتنقّل بأسهم الكيبورد.",
    "Tabs with badges and arrow-key navigation.",
    "tabs panels تبويبات",
    { usage: '<Tabs :lang="lang" :tabs="tabs">…</Tabs>' }),
  x("accordion", "Accordion", "الأكورديون", "Accordion",
    "أقسام قابلة للطي، واحد أو أكثر مفتوحين.",
    "Collapsible sections, single or multiple open.",
    "accordion faq collapse أكورديون أسئلة",
    { usage: '<Accordion :lang="lang" :items="items" />' }),
  x("avatar", "Avatar / AvatarStack", "الأفاتار الإضافي", "Avatar & stack",
    "أفاتار بحلقة ومجموعة متراكبة بعدّاد.",
    "A ringed avatar and an overlapping stack with a counter.",
    "avatar stack team أفاتار فريق",
    { usage: '<AvatarStack :lang="lang" :names="team" />' }),
  x("progress", "ProgressRing / ProgressBar", "التقدم", "Progress",
    "حلقة تقدم وشريط تقدم بتسميات.",
    "A progress ring and a labelled progress bar.",
    "progress ring bar goal تقدم هدف",
    { usage: '<ProgressRing :lang="lang" :value="72" />' }),
  x("stepper", "Stepper", "الخطوات", "Stepper",
    "خطوات أفقية أو عمودية بحالات مكتمل وحالي وقادم.",
    "Horizontal or vertical steps with done/current/upcoming states.",
    "stepper steps wizard خطوات معالج",
    { usage: '<Stepper v-model="step" :lang="lang" :steps="steps" />' }),
  x("toast", "ToastViewport / useToast", "التنبيهات", "Toasts",
    "تنبيهات الإضافات مع useToast للإرسال والإغلاق.",
    "Extras toasts, pushed and dismissed through useToast().",
    "toast notification تنبيه إشعار",
    { usage: '<ToastViewport :lang="lang" :toasts="toasts" @dismiss="dismiss" />' }),
  x("kanban", "Kanban", "الكانبان", "Kanban",
    "أعمدة وبطاقات بالسحب والإفلات وأزرار نقل وإضافة سريعة.",
    "Columns and cards with drag & drop, move buttons and inline add.",
    "kanban board cards drag كانبان لوحة بطاقات",
    { usage: '<Kanban v-model="columns" :lang="lang" />' }),
  x("chat", "Chat", "الشات", "Chat",
    "فقاعات رسائل وردود سريعة ومؤشر كتابة.",
    "Message bubbles, quick replies and a typing indicator.",
    "chat messages whatsapp شات رسائل محادثة",
    { usage: '<Chat v-model="messages" :lang="lang" title="أحمد الشاذلي" />' }),
  x("command-palette", "CommandPalette", "لوحة الأوامر", "Command palette",
    "بحث أوامر بـCtrl/⌘+K مجمع وبتنقّل كيبورد كامل.",
    "Ctrl/⌘+K command search, grouped, fully keyboard-driven.",
    "command palette search shortcut أوامر بحث اختصار",
    { usage: '<CommandPalette v-model:open="open" :lang="lang" :commands="commands" />' }),
  x("pricing", "Pricing", "بطاقات الأسعار", "Pricing cards",
    "خطط شهرية وسنوية بخطة مميزة وقائمة مزايا.",
    "Monthly/yearly plans with a featured plan and feature list.",
    "pricing plans monthly yearly أسعار خطط اشتراك",
    { usage: '<Pricing :lang="lang" :plans="plans" @choose="onChoose" />' }),
  x("extras-empty-state", "ExtrasEmptyState", "فراغ الإضافات", "Extras empty state",
    "حالات فراغ للبريد والبحث والخطأ والنجاح بإجراء اختياري.",
    "Empty states for inbox, search, error and success, with an optional action.",
    "empty state search inbox فراغ بحث",
    { usage: '<ExtrasEmptyState :lang="lang" variant="search" />' }),
  x("skeleton", "Skeleton", "الهيكل", "Skeleton",
    "هياكل تحميل: أسطر وبطاقة وجدول وإحصائية.",
    "Loading skeletons: lines, card, table and stat.",
    "skeleton loading placeholder هيكل تحميل",
    { usage: '<Skeleton :lang="lang" variant="table" :rows="3" />' }),
];

/* Category descriptions carry live counts — never hand-typed numbers. */
for (const cat of CATEGORIES) {
  const n = COMPONENTS.filter((item) => item.category === cat.id).length;
  if (cat.id === "primitives") {
    cat.descAr = `${n} أساس: أزرار وحقول واختيارات وقوائم ومودال وبوب أوفر وجدول وكاروسيل وكود تحقق — الأساس اللي كل بلوك مبني عليه.`;
    cat.descEn = `${n} primitives: buttons, fields, choices, menus, modal, popover, table, carousel and OTP — the foundation every block is built on.`;
  } else if (cat.id === "core") {
    cat.descAr = `${n} صفحة بلوكات لوحات تحكم مترابطة: جدول موارد وجداول متخصصة ونماذج وفلاتر وموافقات وتصدير.`;
    cat.descEn = `${n} pages of connected back-office blocks: resource table, specialised tables, forms, filters, approvals and export.`;
  } else {
    cat.descAr = `${n} إضافة: رسوم وتقويم وكانبان وشات وأسعار والحاجات الصغيرة اللي كل لوحة تحكم محتاجاها.`;
    cat.descEn = `${n} extras: charts, calendar, kanban, chat, pricing and the small pieces every back office needs.`;
  }
}

export const byId = (id: string) => COMPONENTS.find((item) => item.id === id);
export const byCategory = (category: CategoryId) =>
  COMPONENTS.filter((item) => item.category === category);

const normalize = (value: string) =>
  value.toLowerCase().replace(/[ً-ٰٟ]/g, "").replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").trim();

const itemHaystack = (item: CatalogItem) => normalize(
  `${item.id} ${item.name} ${item.ar} ${item.en} ${item.descAr} ${item.descEn} ${item.keywords}`,
);
const variantHaystack = (entry: VariantDef) => normalize(
  `${entry.id} ${entry.ar} ${entry.en} ${entry.keywords}`,
);
const matchesAll = (haystack: string, q: string) =>
  q.split(/\s+/).every((word) => haystack.includes(word));

/** Component search — variant names/keywords match their component too. */
export function searchComponents(query: string, category: CategoryId | "all" = "all") {
  const q = normalize(query);
  return COMPONENTS.filter((item) => {
    if (category !== "all" && item.category !== category) return false;
    if (!q) return true;
    if (matchesAll(itemHaystack(item), q)) return true;
    return item.variants.some((entry) =>
      matchesAll(`${itemHaystack(item)} ${variantHaystack(entry)}`, q));
  });
}

export interface VariantMatch { item: CatalogItem; variant: VariantDef }

/**
 * Variant-level search: a variant matches when every query word is in the
 * variant's own name/keywords or its component's. Used by the topbar
 * search so versions are findable directly.
 */
export function searchVariants(
  query: string, category: CategoryId | "all" = "all",
): VariantMatch[] {
  const q = normalize(query);
  if (!q) return [];
  const out: VariantMatch[] = [];
  for (const item of COMPONENTS) {
    if (category !== "all" && item.category !== category) continue;
    for (const entry of item.variants) {
      if (matchesAll(variantHaystack(entry), q)
        || matchesAll(`${itemHaystack(item)} ${variantHaystack(entry)}`, q)
          && matchesAll(variantHaystack(entry), q.split(/\s+/).at(-1) ?? q)) {
        out.push({ item, variant: entry });
      }
    }
  }
  return out;
}

/** Does this component itself (not just a variant) match the query? */
export function componentMatches(item: CatalogItem, query: string): boolean {
  const q = normalize(query);
  return !q || matchesAll(itemHaystack(item), q);
}

/* ---------- themes ---------- */
export interface ThemeDef {
  id: string; ar: string; en: string; descAr: string; descEn: string; credit?: string;
}
export const THEMES: ThemeDef[] = [
  {
    id: "pure", ar: "الأبيض النقي — الهوية الافتراضية", en: "Pure white — the default identity",
    descAr: "الثيم الافتراضي: خلفية بيضاء وحبر وبنفسجي، وتدرج بنفسجي لوردي للمسات محدودة، وكروت مدوّرة وظل خفيف.",
    descEn: "The default: white ground, ink and violet, a violet-to-pink gradient for limited touches, rounded cards and a light shadow.",
  },
  {
    id: "warm", ar: "دافئ", en: "Warm",
    descAr: "ورق دافئ وزمردي وفعل برتقالي واحد وحدود رملية.",
    descEn: "Warm paper, emerald, one orange action and sand borders.",
  },
  {
    id: "figma-kit", ar: "Figma Kit — Husnul", en: "Figma Kit — Husnul",
    descAr: "مسطح بحدود واضحة، مع ٧ ألوان براند × ٣ أشكال زوايا.",
    descEn: "Border-first and flat, with 7 brand colours × 3 corner shapes.",
    credit: "Husnul Fajri Suhadi — Design System (CC BY 4.0)",
  },
  {
    id: "figma-karoon", ar: "Karoon — عربي أصيل", en: "Karoon — RTL native",
    descAr: "مصمم للعربي أصلًا: Noto Sans Arabic وأزرق عميق وكثافة مدمجة وعناصر ممتلئة.",
    descEn: "RTL-native: Noto Sans Arabic, deep AA blue, compact density, filled controls.",
    credit: "interfacelogic Studio — Karoon RTL (CC BY 4.0)",
  },
  {
    id: "figma-counter", ar: "Counter — هادي", en: "Counter — calm",
    descAr: "ألوان محايدة دافئة وأساسي حبري ولمسة برتقالية واحدة وأرقام مونو.",
    descEn: "Warm neutrals, ink primary, one sparing orange accent, mono numerals.",
    credit: "DjectStudio — Counter (CC BY 4.0)",
  },
  {
    id: "violet", ar: "بنفسجي", en: "Violet",
    descAr: "بنفسجي هادي على خلفية فاتحة مائلة للبنفسج.",
    descEn: "Calm violet on a violet-tinted light background.",
  },
  {
    id: "ocean", ar: "محيط", en: "Ocean",
    descAr: "أزرق محيطي منعش للوحات البيانات.",
    descEn: "Fresh ocean blue for data dashboards.",
  },
  {
    id: "dark", ar: "داكن", en: "Dark",
    descAr: "وضع ليلي كامل بنفس التباين المقروء.",
    descEn: "A full night mode with the same readable contrast.",
  },
];

export const KIT_BRANDS = [
  { id: "blue", color: "#2563eb", ar: "أزرق", en: "Blue" },
  { id: "indigo", color: "#4f46e5", ar: "نيلي", en: "Indigo" },
  { id: "violet", color: "#7c3aed", ar: "بنفسجي", en: "Violet" },
  { id: "green", color: "#15803d", ar: "أخضر", en: "Green" },
  { id: "teal", color: "#0f766e", ar: "فيروزي", en: "Teal" },
  { id: "orange", color: "#c2410c", ar: "برتقالي", en: "Orange" },
  { id: "rose", color: "#be123c", ar: "وردي", en: "Rose" },
];
export const KIT_SHAPES = [
  { id: "rounded", ar: "مدوّر", en: "Rounded" },
  { id: "sharp", ar: "حاد", en: "Sharp" },
  { id: "pill", ar: "كبسولة", en: "Pill" },
];

/** Advanced/pages named here for the license page only — MIT source is in React. */
export const ADVANCED_BLOCKS = ["approval-queue", "permission-gate", "import-wizard", "settings-billing"];
export const PAGE_NAMES_AR = ["لوحة المؤشرات", "الطلبات", "الفاتورة", "تسجيل الدخول", "الإعدادات", "الموافقات"];
export const PAGE_NAMES_EN = ["Dashboard", "Orders", "Invoice", "Login", "Settings", "Approvals"];
