import { useState, type ReactNode } from "react";
import type {
  Bilingual,
  Catalog,
  CatalogItem,
  CatalogPropDoc,
  Locale,
} from "./types";
import {
  ResourceTable, FilterBar, SavedViews, BulkActions, RowDrawer, ResourceForm,
  AsyncSelect, DateRange, MoneyField, PhoneField, ErrorSummary, ConfirmAction,
  ApprovalCard, ActivityTimeline, StatusBadge, StatusSelect, ExportMenu,
  GRIDUI_BLOCKS, DEMO_ORDERS,
  OrdersTable, EmployeesTable, ProductsTable, FinanceTable, EditableTable, TreeTable,
  RegisterForm, LoginForm, MultiStepForm, UploadForm, PaymentForm, SettingsForm,
  DashboardOverview, ReportsOverview, SettingsOverview,
  ApprovalQueue, PermissionGate, PermissionMatrix, ImportWizard, SettingsBilling,
  DashboardPage, OrdersPage, InvoicePage, ApprovalsPage, SettingsPage, LoginPage,
} from "../registry/gridui";
import * as X from "../registry/gridui/extras";
import {
  Alert, AlertDescription, AlertTitle, AspectRatio, Avatar, Badge, Breadcrumb,
  BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage,
  BreadcrumbSeparator, Button, Card, CardContent, CardDescription, CardFooter,
  CardHeader, CardTitle, Carousel, CarouselItem, Checkbox,
  Collapsible, CollapsibleContent, CollapsibleTrigger, Dialog, DialogClose,
  DialogContent, DialogTrigger, DropdownMenu, DropdownMenuCheckboxItem,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, GuiRoot,
  IconButton, Input, InputOTP, Label, PaginationBar, Popover, PopoverClose,
  PopoverContent, PopoverTrigger, ProgressBar, RadioGroup, RadioGroupItem,
  ScrollArea, Select, Separator, Sheet, SheetClose, SheetContent, SheetTrigger,
  Slider, Switch, Table, TableBody, TableCell, TableFooter, TableHead,
  TableHeader, TableRow, Textarea, ToastStack, Toggle, ToggleGroup,
  ToggleGroupItem, Tooltip, useToasts,
} from "../registry/gridui";
import {
  AlignCenter, AlignLeft, AlignRight, Bell, Bold, Italic, Plus, Search,
  Settings, Trash2, Underline,
} from "lucide-react";

/**
 * The demo catalog: one item per element, no grouped cards.
 *
 * Every item declares at least two real variants. The selected variant
 * arrives through the render context (`ctx.variant`) from the item's
 * own page or a sidenav variant link, and the preview below actually
 * changes with it — a variant prop, a state prop, or different demo
 * data passed to the same component. In catalog cards `ctx.variant`
 * is undefined and the first variant renders.
 */

const prop = (
  name: string,
  type: string,
  ar: string,
  en: string,
  def?: string,
): CatalogPropDoc => ({ name, type, default: def, description: { ar, en } });

const langProp = prop(
  "lang",
  '"ar" | "en"',
  "لغة الواجهة واتجاهها — العربية RTL أو الإنجليزية LTR.",
  "UI language and direction — Arabic RTL or English LTR.",
  '"ar"',
);
const localeProp = prop(
  "locale",
  '"ar" | "en"',
  "لغة الواجهة واتجاهها — العربية RTL أو الإنجليزية LTR.",
  "UI language and direction — Arabic RTL or English LTR.",
  '"ar"',
);
const stateProp = prop(
  "state",
  '"ready" | "loading" | "empty" | "error"',
  "حالة العرض: جاهز أو تحميل أو فراغ أو خطأ — بدّلها من أشكال العرض فوق المعاينة.",
  "Ready, loading, empty or error — switch it from the variant tabs above the preview.",
  '"ready"',
);

/* ------------------------------------------------------------------ */
/* Primitives — one catalog item per element                           */
/* ------------------------------------------------------------------ */

type DemoProps = { locale: Locale; variant: string };

function ButtonDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={variant === "loading" ? "primary" : (variant as never)}
          loading={variant === "loading"}
        >
          {variant === "danger" ? (
            <><Trash2 size={15} aria-hidden />{ar ? "احذف المنتج" : "Delete product"}</>
          ) : variant === "loading" ? (
            ar ? "بيحفظ…" : "Saving…"
          ) : variant === "ghost" ? (
            ar ? "إلغاء" : "Cancel"
          ) : variant === "soft" ? (
            ar ? "تصدير" : "Export"
          ) : (
            <><Plus size={16} aria-hidden />{ar ? "طلب جديد" : "New order"}</>
          )}
        </Button>
        <Button
          variant={variant === "loading" ? "primary" : (variant as never)}
          size="sm"
          loading={variant === "loading"}
        >
          {ar ? "حجم صغير" : "Small size"}
        </Button>
      </div>
    </GuiRoot>
  );
}

function IconButtonDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const config = {
    notifications: { label: ar ? "الإشعارات" : "Notifications", icon: <Bell size={18} aria-hidden /> },
    settings: { label: ar ? "الإعدادات" : "Settings", icon: <Settings size={18} aria-hidden /> },
    delete: { label: ar ? "حذف" : "Delete", icon: <Trash2 size={18} aria-hidden /> },
  }[variant] ?? { label: ar ? "الإشعارات" : "Notifications", icon: <Bell size={18} aria-hidden /> };
  return (
    <GuiRoot lang={locale}>
      <div className="flex items-center gap-3">
        <IconButton label={config.label}>{config.icon}</IconButton>
        <span className="text-sm font-semibold">{config.label}</span>
      </div>
    </GuiRoot>
  );
}

function BadgeDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const text = {
    default: ar ? "جديد" : "New",
    success: ar ? "مدفوع" : "Paid",
    warning: ar ? "قيد المراجعة" : "In review",
    danger: ar ? "متأخر" : "Overdue",
    info: ar ? "في الشحن" : "Shipping",
    outline: ar ? "مسودة" : "Draft",
  }[variant] ?? (ar ? "جديد" : "New");
  return (
    <GuiRoot lang={locale}>
      <Badge variant={variant as never} dot={variant === "success" || variant === "warning"}>
        {text}
      </Badge>
    </GuiRoot>
  );
}

function AvatarDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const size = variant === "large" ? 56 : variant === "small" ? 28 : 40;
  const name = ar ? "منى عادل" : "Mona Adel";
  return (
    <GuiRoot lang={locale}>
      <div className="flex items-center gap-3">
        <Avatar name={name} size={size} />
        <span className="text-sm font-semibold">{name}</span>
      </div>
    </GuiRoot>
  );
}

function ToggleDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <Toggle
        key={variant}
        variant={variant === "outline" ? "outline" : "default"}
        defaultPressed={variant === "pressed"}
        aria-label={ar ? "عريض" : "Bold"}
      >
        <Bold size={15} aria-hidden />
        {ar ? "عريض" : "Bold"}
      </Toggle>
    </GuiRoot>
  );
}

function ToggleGroupDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  if (variant === "multiple") {
    return (
      <GuiRoot lang={locale}>
        <ToggleGroup type="multiple" label={ar ? "تنسيق" : "Formatting"} defaultValue={["italic"]}>
          <ToggleGroupItem value="bold" aria-label={ar ? "عريض" : "Bold"}><Bold size={15} aria-hidden /></ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label={ar ? "مائل" : "Italic"}><Italic size={15} aria-hidden /></ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label={ar ? "تحته خط" : "Underline"}><Underline size={15} aria-hidden /></ToggleGroupItem>
        </ToggleGroup>
      </GuiRoot>
    );
  }
  return (
    <GuiRoot lang={locale}>
      <ToggleGroup label={ar ? "محاذاة" : "Alignment"} defaultValue="start">
        <ToggleGroupItem value="start" aria-label={ar ? "بداية" : "Start"}><AlignRight size={15} aria-hidden /></ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label={ar ? "وسط" : "Center"}><AlignCenter size={15} aria-hidden /></ToggleGroupItem>
        <ToggleGroupItem value="end" aria-label={ar ? "نهاية" : "End"}><AlignLeft size={15} aria-hidden /></ToggleGroupItem>
      </ToggleGroup>
    </GuiRoot>
  );
}

function LabelDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <div className="grid max-w-md gap-1.5">
        <Label htmlFor="demo-label-email" required={variant === "required"}>
          {ar ? "البريد الإلكتروني" : "Email"}
          {variant === "optional" && (
            <span className="gui-muted"> ({ar ? "اختياري" : "optional"})</span>
          )}
        </Label>
        <Input id="demo-label-email" type="email" placeholder="name@company.com" />
      </div>
    </GuiRoot>
  );
}

function InputDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const config = {
    email: { label: ar ? "البريد الإلكتروني" : "Email", type: "email", placeholder: "name@company.com" },
    password: { label: ar ? "كلمة السر" : "Password", type: "password", placeholder: "••••••••" },
    search: { label: ar ? "ابحث في الطلبات" : "Search orders", type: "search", placeholder: ar ? "رقم الطلب أو اسم العميل…" : "Order number or customer…" },
  }[variant] ?? { label: ar ? "البريد الإلكتروني" : "Email", type: "email", placeholder: "name@company.com" };
  return (
    <GuiRoot lang={locale}>
      <div className="grid max-w-md gap-1.5">
        <Label htmlFor="demo-input">{config.label}</Label>
        <Input id="demo-input" type={config.type} placeholder={config.placeholder} />
      </div>
    </GuiRoot>
  );
}

function SelectDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const options =
    variant === "statuses"
      ? [
          ["paid", ar ? "مدفوع" : "Paid"],
          ["pending", ar ? "بانتظار الدفع" : "Pending"],
          ["shipped", ar ? "في الطريق" : "Shipped"],
          ["delivered", ar ? "تم التوصيل" : "Delivered"],
        ]
      : [
          ["cairo", ar ? "القاهرة" : "Cairo"],
          ["giza", ar ? "الجيزة" : "Giza"],
          ["alex", ar ? "الإسكندرية" : "Alexandria"],
        ];
  return (
    <GuiRoot lang={locale}>
      <div className="grid max-w-md gap-1.5">
        <Label htmlFor="demo-select">{variant === "statuses" ? (ar ? "حالة الطلب" : "Order status") : (ar ? "الفرع" : "Branch")}</Label>
        <Select id="demo-select" key={variant} defaultValue={options[0][0]}>
          {options.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </Select>
      </div>
    </GuiRoot>
  );
}

function TextareaDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <div className="grid max-w-md gap-1.5">
        <Label htmlFor="demo-textarea">{ar ? "ملحوظات" : "Notes"}</Label>
        <Textarea
          id="demo-textarea"
          rows={variant === "long" ? 6 : 2}
          placeholder={ar ? "اكتب ملحوظة للفريق…" : "Write a note for the team…"}
        />
      </div>
    </GuiRoot>
  );
}

function CheckboxDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <Checkbox
        key={variant}
        label={
          variant === "indeterminate"
            ? ar ? "تحديد بعض الطلبات" : "Some orders selected"
            : ar ? "أوافق على الشروط" : "I agree to the terms"
        }
        defaultChecked={variant === "checked"}
        indeterminate={variant === "indeterminate"}
      />
    </GuiRoot>
  );
}

function SwitchDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const [on, setOn] = useState(variant !== "off");
  return (
    <GuiRoot lang={locale}>
      <div className="max-w-md">
        <Switch
          key={variant}
          checked={on}
          onChange={setOn}
          disabled={variant === "disabled"}
          label={ar ? "إشعارات واتساب للعميل" : "WhatsApp notifications for the customer"}
        />
      </div>
    </GuiRoot>
  );
}

function RadioGroupDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <div>
        <p className="mb-1 text-sm font-bold">{ar ? "طريقة التوصيل" : "Delivery method"}</p>
        <RadioGroup
          key={variant}
          label={ar ? "طريقة التوصيل" : "Delivery method"}
          orientation={variant === "horizontal" ? "horizontal" : "vertical"}
          defaultValue="courier"
        >
          <RadioGroupItem value="courier" label={ar ? "مندوب" : "Courier"}
            hint={variant === "vertical" ? (ar ? "يوصل خلال يومين" : "Arrives within two days") : undefined} />
          <RadioGroupItem value="pickup" label={ar ? "استلام من الفرع" : "Branch pickup"} />
          <RadioGroupItem value="express" label={ar ? "سريع" : "Express"}
            hint={variant === "vertical" ? (ar ? "في نفس اليوم داخل القاهرة" : "Same day inside Cairo") : undefined} />
        </RadioGroup>
      </div>
    </GuiRoot>
  );
}

function SliderDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const format = (v: number) => (ar ? `${v.toLocaleString("en-US")} ج.م` : `EGP ${v.toLocaleString("en-US")}`);
  return (
    <GuiRoot lang={locale}>
      <div className="max-w-md">
        {variant === "range" ? (
          <Slider key="range" lang={locale} label={ar ? "نطاق السعر" : "Price range"}
            defaultValue={[1000, 6000]} min={0} max={10000} step={100} showValue formatValue={format} />
        ) : (
          <Slider key="single" lang={locale} label={ar ? "أقصى سعر" : "Max price"}
            defaultValue={4500} min={0} max={10000} step={100} showValue formatValue={format} />
        )}
      </div>
    </GuiRoot>
  );
}

function InputOtpDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const length = variant === "4-digits" ? 4 : 6;
  const [otp, setOtp] = useState("");
  return (
    <GuiRoot lang={locale}>
      <div className="grid gap-1.5">
        <Label>{ar ? "رمز التحقق" : "Verification code"}</Label>
        <InputOTP key={variant} lang={locale} length={length} value={otp} onChange={setOtp} />
        <p className="text-[13px] gui-muted" aria-live="polite">
          {otp.length === length
            ? ar ? "الرمز كامل — جاهز للتحقق." : "Code complete — ready to verify."
            : ar ? "الصق الرمز أو اكتبه رقمًا رقمًا." : "Paste the code or type it digit by digit."}
        </p>
      </div>
    </GuiRoot>
  );
}

function DialogDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  if (variant === "form") {
    return (
      <GuiRoot lang={locale}>
        <Dialog>
          <DialogTrigger><Button>{ar ? "أضف منتج" : "Add product"}</Button></DialogTrigger>
          <DialogContent lang={locale}
            title={ar ? "منتج جديد" : "New product"}
            description={ar ? "الاسم والسعر بس دلوقتي، والتفاصيل بعدين." : "Name and price for now; details later."}>
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="demo-dialog-name">{ar ? "اسم المنتج" : "Product name"}</Label>
                <Input id="demo-dialog-name" placeholder={ar ? "مثال: طقم مجات" : "e.g. Mug set"} />
              </div>
              <div className="flex flex-wrap gap-2">
                <DialogClose className="gui-btn gui-btn-primary">{ar ? "احفظ المنتج" : "Save product"}</DialogClose>
                <DialogClose className="gui-btn gui-btn-ghost">{ar ? "إلغاء" : "Cancel"}</DialogClose>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </GuiRoot>
    );
  }
  return (
    <GuiRoot lang={locale}>
      <Dialog>
        <DialogTrigger><Button variant="danger-soft">{ar ? "احذف المنتج" : "Delete product"}</Button></DialogTrigger>
        <DialogContent lang={locale}
          title={ar ? "تأكيد حذف المنتج؟" : "Delete this product?"}
          description={ar ? "هيتشال من المتجر فورًا، وتقدر ترجّعه من سلة المحذوفات خلال ٣٠ يوم." : "It leaves the store immediately; you can restore it from trash within 30 days."}>
          <div className="flex flex-wrap gap-2">
            <DialogClose className="gui-btn gui-btn-danger">{ar ? "أيوه، احذف" : "Yes, delete"}</DialogClose>
            <DialogClose className="gui-btn gui-btn-ghost">{ar ? "لأ، خليه" : "Keep it"}</DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </GuiRoot>
  );
}

function SheetDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <Sheet>
        <SheetTrigger>
          <Button variant="soft">
            {variant === "start"
              ? ar ? "افتح من البداية" : "Open from the start"
              : ar ? "افتح تفاصيل الطلب" : "Open order details"}
          </Button>
        </SheetTrigger>
        <SheetContent lang={locale} side={variant === "start" ? "start" : "end"}
          title={ar ? "تفاصيل الطلب #1042" : "Order #1042 details"}
          description={ar ? "منى عادل — القاهرة، مدينة نصر" : "Mona Adel — Cairo, Nasr City"}>
          <div className="grid gap-3 text-sm">
            <p className="flex justify-between"><span className="gui-muted">{ar ? "الحالة" : "Status"}</span><Badge variant="info" dot>{ar ? "في الطريق" : "On its way"}</Badge></p>
            <p className="flex justify-between"><span className="gui-muted">{ar ? "الإجمالي" : "Total"}</span><strong>1,240 {ar ? "ج.م" : "EGP"}</strong></p>
            <Separator label={ar ? "إجراءات" : "Actions"} />
            <SheetClose className="gui-btn gui-btn-primary">{ar ? "تم التوصيل" : "Mark delivered"}</SheetClose>
          </div>
        </SheetContent>
      </Sheet>
    </GuiRoot>
  );
}

function DropdownMenuDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const [checked, setChecked] = useState(true);
  return (
    <GuiRoot lang={locale}>
      <DropdownMenu label={ar ? "إجراءات" : "Actions"}
        trigger={<Button variant="ghost">{variant === "checkbox" ? (ar ? "خيارات العرض" : "View options") : (ar ? "قائمة إجراءات" : "Actions menu")}</Button>}>
        {(close) =>
          variant === "checkbox" ? (
            <>
              <DropdownMenuLabel>{ar ? "إظهار" : "Show"}</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked={checked} onClick={() => setChecked((v) => !v)}>
                {ar ? "إشعار العميل" : "Notify customer"}
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={!checked} onClick={() => setChecked((v) => !v)}>
                {ar ? "طباعة تلقائية" : "Auto-print"}
              </DropdownMenuCheckboxItem>
            </>
          ) : (
            <>
              <DropdownMenuLabel>{ar ? "الطلب" : "Order"}</DropdownMenuLabel>
              <DropdownMenuItem onClick={close}>{ar ? "عرض التفاصيل" : "View details"}</DropdownMenuItem>
              <DropdownMenuItem onClick={close}>{ar ? "طباعة الفاتورة" : "Print invoice"}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem danger onClick={close}>{ar ? "إلغاء الطلب" : "Cancel order"}</DropdownMenuItem>
            </>
          )
        }
      </DropdownMenu>
    </GuiRoot>
  );
}

function PopoverDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <Popover>
        <PopoverTrigger>
          <Button variant="ghost">{variant === "info" ? (ar ? "إيه ده؟" : "What is this?") : (ar ? "فلتر سريع" : "Quick filter")}</Button>
        </PopoverTrigger>
        <PopoverContent label={variant === "info" ? (ar ? "شرح" : "Explanation") : (ar ? "فلتر سريع" : "Quick filter")}>
          <p className="text-sm font-extrabold">{variant === "info" ? (ar ? "نسبة التحويل" : "Conversion rate") : (ar ? "فلتر سريع" : "Quick filter")}</p>
          <p className="mt-1 text-sm leading-relaxed gui-muted">
            {variant === "info"
              ? ar ? "نسبة الزوار اللي كمّلوا طلب من كل اللي دخلوا المتجر." : "Share of visitors who completed an order."
              : ar ? "اعرض الطلبات المدفوعة بس، أو اقفل وكمّل تصفح." : "Show paid orders only, or close and keep browsing."}
          </p>
          <div className="mt-3 flex gap-2">
            <PopoverClose className="gui-btn gui-btn-primary gui-btn-sm">{ar ? "تمام" : "Got it"}</PopoverClose>
            <PopoverClose className="gui-btn gui-btn-ghost gui-btn-sm">{ar ? "إلغاء" : "Cancel"}</PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </GuiRoot>
  );
}

function TooltipDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <div className={variant === "bottom" ? "pb-2 pt-10" : "pb-10 pt-2"}>
        <Tooltip side={variant === "bottom" ? "bottom" : "top"}
          content={ar ? "بيتصدّر CSV بعناوين عربي سليمة" : "Exports CSV with clean Arabic headers"}>
          <Button variant="quiet">
            <Search size={15} aria-hidden />
            {variant === "bottom" ? (ar ? "التلميح تحت" : "Tooltip below") : (ar ? "التلميح فوق" : "Tooltip above")}
          </Button>
        </Tooltip>
      </div>
    </GuiRoot>
  );
}

function AlertDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const [show, setShow] = useState(true);
  const config = {
    success: { title: ar ? "اتحفظت التعديلات" : "Changes saved", body: ar ? "كل الأسعار الجديدة بقت ظاهرة في المتجر." : "The new prices are now live in the store." },
    warning: { title: ar ? "المخزون قرب يخلص" : "Stock is running low", body: ar ? "٣ منتجات تحت حد التنبيه في فرع القاهرة." : "3 products are below the alert level in the Cairo branch." },
    danger: { title: ar ? "فشل الدفع" : "Payment failed", body: ar ? "البطاقة اترفضت — جرّب وسيلة دفع تانية." : "The card was declined — try another payment method." },
    info: { title: ar ? "تحديث جديد" : "New update", body: ar ? "تقارير المبيعات بقت أسرع من النهاردة." : "Sales reports are faster starting today." },
  }[variant] ?? { title: ar ? "اتحفظت التعديلات" : "Changes saved", body: "" };
  if (!show) {
    return (
      <GuiRoot lang={locale}>
        <Button variant="soft" onClick={() => setShow(true)}>{ar ? "أظهر التنبيه تاني" : "Show the alert again"}</Button>
      </GuiRoot>
    );
  }
  return (
    <GuiRoot lang={locale}>
      <Alert variant={variant as never} lang={locale} onClose={() => setShow(false)}>
        <AlertTitle>{config.title}</AlertTitle>
        <AlertDescription>{config.body}</AlertDescription>
      </Alert>
    </GuiRoot>
  );
}

function ProgressBarDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const value = variant === "complete" ? 100 : variant === "starting" ? 18 : 72;
  return (
    <GuiRoot lang={locale}>
      <div className="max-w-md">
        <p className="mb-1.5 text-sm font-bold">
          {ar ? "هدف مبيعات الشهر" : "Monthly sales goal"} — {value}%
        </p>
        <ProgressBar value={value} label={ar ? "هدف مبيعات الشهر" : "Monthly sales goal"} />
      </div>
    </GuiRoot>
  );
}

function ToastDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const toasts = useToasts();
  const config = {
    success: { title: ar ? "اتنسخ الرابط" : "Link copied", tone: "success" as const, button: ar ? "تنبيه نجاح" : "Success toast" },
    error: { title: ar ? "فشل الحفظ" : "Save failed", tone: "danger" as const, button: ar ? "تنبيه خطأ" : "Error toast" },
    info: { title: ar ? "طلب جديد وصل" : "New order arrived", tone: "info" as const, button: ar ? "تنبيه معلومة" : "Info toast" },
  }[variant] ?? { title: ar ? "اتنسخ الرابط" : "Link copied", tone: "success" as const, button: ar ? "جرّب التنبيه" : "Try a toast" };
  return (
    <GuiRoot lang={locale}>
      <Button variant="soft" onClick={() => toasts.push({
        title: config.title,
        tone: config.tone,
        hint: ar ? "شاركه مع العميل على واتساب." : "Share it with the customer on WhatsApp.",
        action: { label: ar ? "تراجع" : "Undo", onClick: () => {} },
      })}>
        {config.button}
      </Button>
      <ToastStack toasts={toasts.toasts} onDismiss={toasts.dismiss}
        onPause={toasts.pause} onResume={toasts.resume} lang={locale} />
    </GuiRoot>
  );
}

function BreadcrumbDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  if (variant === "simple") {
    return (
      <GuiRoot lang={locale}>
        <Breadcrumb lang={locale}>
          <BreadcrumbItem><BreadcrumbLink href="#/catalog">{ar ? "الرئيسية" : "Home"}</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator lang={locale} />
          <BreadcrumbItem><BreadcrumbPage>{ar ? "الطلبات" : "Orders"}</BreadcrumbPage></BreadcrumbItem>
        </Breadcrumb>
      </GuiRoot>
    );
  }
  return (
    <GuiRoot lang={locale}>
      <Breadcrumb lang={locale}>
        <BreadcrumbItem><BreadcrumbLink href="#/catalog">{ar ? "الرئيسية" : "Home"}</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator lang={locale} />
        <BreadcrumbItem><BreadcrumbLink href="#/catalog">{ar ? "الطلبات" : "Orders"}</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator lang={locale} />
        <BreadcrumbItem><BreadcrumbEllipsis lang={locale} /></BreadcrumbItem>
        <BreadcrumbSeparator lang={locale} />
        <BreadcrumbItem><BreadcrumbPage>{ar ? "طلب #1042" : "Order #1042"}</BreadcrumbPage></BreadcrumbItem>
      </Breadcrumb>
    </GuiRoot>
  );
}

function PaginationDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const total = variant === "few-pages" ? 4 : 12;
  const [page, setPage] = useState(variant === "few-pages" ? 2 : 4);
  return (
    <GuiRoot lang={locale}>
      <PaginationBar key={variant} lang={locale} page={page} totalPages={total}
        onPageChange={setPage} summary={ar ? `صفحة ${page} من ${total}` : `Page ${page} of ${total}`} />
    </GuiRoot>
  );
}

function CollapsibleDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <Collapsible key={variant} defaultOpen={variant === "open"}>
        <CollapsibleTrigger>{ar ? "تفاصيل الشحن" : "Shipping details"}</CollapsibleTrigger>
        <CollapsibleContent>
          <p className="px-2 pb-2 text-sm leading-relaxed gui-muted">
            {ar ? "الشحن داخل القاهرة والجيزة في نفس اليوم، وباقي المحافظات خلال يومين لثلاثة." : "Same-day shipping in Cairo and Giza; other governorates within two to three days."}
          </p>
        </CollapsibleContent>
      </Collapsible>
    </GuiRoot>
  );
}

function TablePrimitivesDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const rows = ar
    ? [["منى عادل", "مدفوع", 1240], ["كريم سامي", "قيد المراجعة", 860], ["سارة فتحي", "في الطريق", 2310]] as const
    : [["Mona Adel", "Paid", 1240], ["Karim Samy", "In review", 860], ["Sara Fathy", "On its way", 2310]] as const;
  return (
    <GuiRoot lang={locale}>
      <Table caption={ar ? "أحدث الطلبات" : "Latest orders"}>
        <TableHeader>
          <TableRow>
            <TableHead>{ar ? "العميل" : "Customer"}</TableHead>
            <TableHead>{ar ? "الحالة" : "Status"}</TableHead>
            <TableHead numeric>{ar ? "الإجمالي" : "Total"}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([name, status, total], i) => (
            <TableRow key={name} selected={i === 0}>
              <TableCell>{name}</TableCell>
              <TableCell><Badge variant={i === 0 ? "success" : i === 1 ? "warning" : "info"} dot>{status}</Badge></TableCell>
              <TableCell numeric>{total.toLocaleString("en-US")} {ar ? "ج.م" : "EGP"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        {variant === "with-footer" && (
          <TableFooter>
            <TableRow>
              <TableCell>{ar ? "إجمالي الصفحة" : "Page total"}</TableCell>
              <TableCell />
              <TableCell numeric>4,410 {ar ? "ج.م" : "EGP"}</TableCell>
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </GuiRoot>
  );
}

function AspectRatioDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const ratio = variant === "square" ? 1 : variant === "classic" ? 4 / 3 : 16 / 9;
  const label = variant === "square" ? "1/1" : variant === "classic" ? "4/3" : "16/9";
  return (
    <GuiRoot lang={locale}>
      <div className="max-w-sm">
        <AspectRatio ratio={ratio}>
          <div className="grid h-full place-items-center text-sm font-extrabold"
            style={{ background: "linear-gradient(135deg,var(--gui-brand-soft),var(--gui-accent-soft))", color: "var(--gui-brand-strong)" }}>
            {ar ? `صورة منتج ${label}` : `Product image ${label}`}
          </div>
        </AspectRatio>
      </div>
    </GuiRoot>
  );
}

function ScrollAreaDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const cities = ar
    ? ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط", "الزقازيق", "الإسماعيلية"]
    : ["Cairo", "Giza", "Alexandria", "Mansoura", "Tanta", "Assiut", "Zagazig", "Ismailia"];
  if (variant === "horizontal") {
    return (
      <GuiRoot lang={locale}>
        <ScrollArea lang={locale} orientation="horizontal" label={ar ? "قائمة محافظات" : "Governorates list"}
          style={{ border: "1px solid var(--gui-line)", background: "var(--gui-surface)" }}>
          <ul className="flex gap-1 p-2 text-sm">
            {cities.map((city) => (
              <li key={city} className="whitespace-nowrap px-3 py-1.5 font-semibold">{city}</li>
            ))}
          </ul>
        </ScrollArea>
      </GuiRoot>
    );
  }
  return (
    <GuiRoot lang={locale}>
      <ScrollArea lang={locale} maxHeight="7.5rem" label={ar ? "قائمة محافظات" : "Governorates list"}
        style={{ border: "1px solid var(--gui-line)", background: "var(--gui-surface)" }}>
        <ul className="grid gap-1 p-2 text-sm">
          {cities.map((city) => <li key={city} className="px-2 py-1.5 font-semibold">{city}</li>)}
        </ul>
      </ScrollArea>
    </GuiRoot>
  );
}

function CarouselDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const slides =
    variant === "products"
      ? ar ? ["طقم مجات سيراميك", "هودي قطن — رملي", "أباجورة مكتب"] : ["Ceramic mug set", "Cotton hoodie — sand", "Desk lamp"]
      : ar ? ["خصم نهاية الأسبوع", "منتجات جديدة وصلت", "شحن سريع للقاهرة"] : ["Weekend sale", "New products just landed", "Fast Cairo shipping"];
  return (
    <GuiRoot lang={locale}>
      <div className="max-w-md">
        <Carousel key={variant} lang={locale} loop
          label={variant === "products" ? (ar ? "منتجات مميزة" : "Featured products") : (ar ? "عروض المتجر" : "Store offers")}>
          {slides.map((title, i) => (
            <CarouselItem key={title}>
              <div className="grid h-28 place-items-center px-6 text-center text-base font-extrabold"
                style={{
                  background: i === 0 ? "var(--gui-brand-soft)" : i === 1 ? "var(--gui-accent-soft)" : "var(--gui-info-soft)",
                  color: "var(--gui-ink)",
                }}>
                {title}
              </div>
            </CarouselItem>
          ))}
        </Carousel>
      </div>
    </GuiRoot>
  );
}

function SeparatorDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  if (variant === "vertical") {
    return (
      <GuiRoot lang={locale}>
        <div className="flex items-stretch gap-4 text-sm font-semibold">
          <span>{ar ? "الطلبات" : "Orders"}</span>
          <Separator orientation="vertical" />
          <span>{ar ? "المنتجات" : "Products"}</span>
          <Separator orientation="vertical" />
          <span>{ar ? "العملاء" : "Customers"}</span>
        </div>
      </GuiRoot>
    );
  }
  if (variant === "with-label") {
    return (
      <GuiRoot lang={locale}>
        <Separator label={ar ? "أو أكمل بـ" : "or continue with"} />
      </GuiRoot>
    );
  }
  return (
    <GuiRoot lang={locale}>
      <div className="grid gap-3 text-sm">
        <p className="font-semibold">{ar ? "قبل الفاصل" : "Above the separator"}</p>
        <Separator />
        <p className="gui-muted">{ar ? "بعد الفاصل" : "Below the separator"}</p>
      </div>
    </GuiRoot>
  );
}

function CardDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  if (variant === "composed") {
    return (
      <GuiRoot lang={locale}>
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>{ar ? "مبيعات النهاردة" : "Today's sales"}</CardTitle>
            <CardDescription>{ar ? "آخر تحديث من دقائق" : "Updated minutes ago"}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">48,290 {ar ? "ج.م" : "EGP"}</p>
          </CardContent>
          <CardFooter>
            <Button variant="soft" size="sm">{ar ? "شوف التقرير" : "View report"}</Button>
          </CardFooter>
        </Card>
      </GuiRoot>
    );
  }
  return (
    <GuiRoot lang={locale}>
      <Card className="max-w-md">
        <div className="px-5 py-4">
          <p className="text-sm font-extrabold">{ar ? "بطاقة بسيطة" : "A plain card"}</p>
          <p className="mt-1 text-sm leading-relaxed gui-muted">
            {ar ? "سطح واحد بحدود وظل خفيف، حط جواه اللي تحتاجه." : "One surface with a border and soft shadow — put what you need inside."}
          </p>
        </div>
      </Card>
    </GuiRoot>
  );
}

const prim = (
  id: string,
  ar: string,
  en: string,
  dAr: string,
  dEn: string,
  variants: string[],
  usage: string,
  props: CatalogPropDoc[],
  demo: (p: DemoProps) => ReactNode,
  opts: { span?: CatalogItem["span"]; featured?: boolean; file?: string } = {},
): CatalogItem => ({
  id,
  categoryId: "primitives",
  title: { ar, en },
  description: { ar: dAr, en: dEn },
  tags: [id, ...variants],
  span: opts.span ?? "half",
  featured: opts.featured,
  installCommand: "node ../grid-ui/bin/gridui.mjs add ui-primitives",
  usage,
  props,
  variants,
  render: ({ locale, variant }) => demo({ locale, variant: variant ?? variants[0] }),
});

const usageOf = (imports: string, jsx: string, file = "ui-primitives") =>
  [
    `import { ${imports} } from "@/components/gridui/${file}";`,
    "",
    "export default function Example() {",
    `  return ${jsx};`,
    "}",
  ].join("\n");

const primitiveItems: CatalogItem[] = [
  prim("button", "زر", "Button",
    "الزر الأساسي بكل درجاته وحالة تحميل ما بتضيّعش التركيز.",
    "The main button in every emphasis, with a focus-safe loading state.",
    ["primary", "soft", "ghost", "danger", "loading"],
    usageOf("Button", '<Button variant="{{variant}}">طلب جديد</Button>', "primitives"),
    [
      prop("variant", '"primary" | "accent" | "soft" | "ghost" | "danger" | "danger-soft" | "quiet"', "درجة الزر حسب أهمية الإجراء — بدّلها من أشكال العرض.", "Emphasis by action importance — switch it from the variant tabs.", '"primary"'),
      prop("loading", "boolean", "حالة تحميل من غير ما التركيز يضيع.", "Loading state that keeps focus.", "false"),
      prop("size", '"sm" | "lg"', "حجم الزر.", "Button size."),
    ],
    (p) => <ButtonDemo {...p} />, { featured: true }),
  prim("icon-button", "زر أيقونة", "Icon button",
    "زر مربع لأيقونة واحدة، بتسمية واضحة لقارئ الشاشة.",
    "A square button for one icon, with a clear screen-reader label.",
    ["notifications", "settings", "delete"],
    usageOf("IconButton", '<IconButton label="الإشعارات"><Bell size={18} /></IconButton>', "primitives"),
    [
      prop("label", "string", "التسمية المعلنة لقارئ الشاشة والتلميح.", "The announced label and tooltip.", undefined),
      prop("children", "ReactNode", "الأيقونة نفسها.", "The icon itself."),
    ],
    (p) => <IconButtonDemo {...p} />),
  prim("badge", "شارة", "Badge",
    "شارة حالة صغيرة بدرجات لونية ونقطة اختيارية.",
    "A small status badge in every tone, with an optional dot.",
    ["default", "success", "warning", "danger", "info", "outline"],
    usageOf("Badge", '<Badge variant="{{variant}}" dot>مدفوع</Badge>'),
    [
      prop("variant", '"default" | "success" | "warning" | "danger" | "info" | "outline" | …', "درجة الشارة ولونها.", "Badge tone and colour.", '"default"'),
      prop("dot", "boolean", "نقطة حالة قبل النص.", "A status dot before the text.", "false"),
    ],
    (p) => <BadgeDemo {...p} />),
  prim("avatar", "صورة رمزية", "Avatar",
    "حروف الاسم الأولى على تدرج لوني ثابت لكل اسم، بأحجام مختلفة.",
    "Name initials on a stable per-name gradient, in different sizes.",
    ["medium", "large", "small"],
    usageOf("Avatar", '<Avatar name="منى عادل" size={40} />', "primitives"),
    [
      prop("name", "string", "الاسم اللي بتتولد منه الحروف واللون.", "The name initials and colour derive from."),
      prop("size", "number", "القطر بالبكسل.", "Diameter in pixels.", "36"),
    ],
    (p) => <AvatarDemo {...p} />),
  prim("toggle", "زر تبديل", "Toggle",
    "زر بيقعد مضغوط — للتنسيق والفلاتر السريعة، بحالة معلنة.",
    "A button that stays pressed — for formatting and quick filters, with announced state.",
    ["default", "outline", "pressed"],
    usageOf("Toggle", '<Toggle variant="{{variant}}">عريض</Toggle>'),
    [
      prop("variant", '"default" | "outline"', "شكل الزر وهو مش مضغوط.", "Look while unpressed.", '"default"'),
      prop("pressed / onPressedChange", "boolean / (v) => void", "تحكم كامل، أو defaultPressed.", "Full control, or defaultPressed."),
    ],
    (p) => <ToggleDemo {...p} />),
  prim("toggle-group", "مجموعة تبديل", "Toggle group",
    "اختيار واحد أو أكتر من مجموعة أزرار، بتنقل أسهم.",
    "One choice or many from a button group, with arrow-key flow.",
    ["single", "multiple"],
    usageOf("ToggleGroup, ToggleGroupItem", '<ToggleGroup type="{{variant}}" label="محاذاة">…</ToggleGroup>'),
    [
      prop("type", '"single" | "multiple"', "اختيار واحد أو أكتر من اختيار.", "One choice or many.", '"single"'),
      prop("value / defaultValue / onValueChange", "string | string[]", "القيمة المختارة.", "The selected value(s)."),
    ],
    (p) => <ToggleGroupDemo {...p} />),
  prim("label", "تسمية حقل", "Label",
    "تسمية مرتبطة بالحقل، بعلامة مطلوب أو ملحوظة اختياري.",
    "A field label wired to its control, with required or optional marking.",
    ["required", "optional"],
    usageOf("Label, Input", '<Label htmlFor="email" required>البريد</Label>'),
    [
      prop("htmlFor", "string", "معرّف الحقل المرتبط.", "The linked control's id."),
      prop("required", "boolean", "علامة النجمة الحمراء.", "The red required asterisk.", "false"),
    ],
    (p) => <LabelDemo {...p} />),
  prim("input", "حقل إدخال", "Input",
    "حقل نصي واحد لكل الأنواع: بريد وكلمة سر وبحث.",
    "One text field for every type: email, password and search.",
    ["email", "password", "search"],
    usageOf("Input", '<Input type="{{variant}}" placeholder="name@company.com" />', "primitives"),
    [
      prop("type", "string", "نوع الحقل — email أو password أو search وغيرهم.", "Field type — email, password, search and more.", '"text"'),
      prop("placeholder", "string", "نص إرشادي جوه الحقل.", "Hint text inside the field."),
    ],
    (p) => <InputDemo {...p} />, { featured: true }),
  prim("select", "قائمة اختيار", "Select",
    "قائمة منسدلة أصلية بنفس ثيم باقي الحقول.",
    "A native dropdown wearing the same theme as the other fields.",
    ["branches", "statuses"],
    usageOf("Select", '<Select defaultValue="cairo"><option value="cairo">القاهرة</option></Select>', "primitives"),
    [
      prop("value / defaultValue / onChange", "string / handler", "القيمة المختارة بنمط React المعتاد.", "Selected value, the usual React way."),
      prop("children", "<option>[]", "الخيارات نفسها.", "The options themselves."),
    ],
    (p) => <SelectDemo {...p} />),
  prim("textarea", "حقل نص طويل", "Textarea",
    "نص متعدد السطور بارتفاع حسب المحتوى المتوقع.",
    "Multi-line text sized to the expected content.",
    ["short", "long"],
    usageOf("Textarea", '<Textarea rows={4} placeholder="اكتب ملحوظة…" />', "primitives"),
    [
      prop("rows", "number", "عدد السطور الظاهرة.", "Visible rows."),
      prop("placeholder", "string", "نص إرشادي جوه الحقل.", "Hint text inside the field."),
    ],
    (p) => <TextareaDemo {...p} />),
  prim("checkbox", "مربع اختيار", "Checkbox",
    "مربع اختيار بتسمية، وبحالة جزئية لقوائم التحديد.",
    "A labelled checkbox, with an indeterminate state for selection lists.",
    ["checked", "unchecked", "indeterminate"],
    usageOf("Checkbox", '<Checkbox label="أوافق على الشروط" defaultChecked />', "primitives"),
    [
      prop("label", "ReactNode", "التسمية جنب المربع — الضغط عليها بيبدّل.", "Label beside the box — clicking it toggles."),
      prop("indeterminate", "boolean", "الحالة الجزئية (بعض العناصر محددة).", "The partial state (some items selected).", "false"),
    ],
    (p) => <CheckboxDemo {...p} />),
  prim("switch", "مفتاح تبديل", "Switch",
    "مفتاح تشغيل/إيقاف الصف كله قابل للضغط وبيتعلن مرة واحدة.",
    "An on/off switch whose whole row is clickable and announced once.",
    ["on", "off", "disabled"],
    usageOf("Switch", '<Switch checked={on} onChange={setOn} label="إشعارات واتساب" />', "primitives"),
    [
      prop("checked / onChange", "boolean / (v) => void", "الحالة ونداء التغيير.", "State and its change call."),
      prop("disabled", "boolean", "تعطيل المفتاح.", "Disable the switch.", "false"),
    ],
    (p) => <SwitchDemo {...p} />),
  prim("radio-group", "مجموعة راديو", "Radio group",
    "اختيار واحد من قائمة، عمودي بتلميحات أو أفقي مضغوط، بأسهم RTL صح.",
    "One choice from a list — vertical with hints or compact horizontal, RTL-correct arrows.",
    ["vertical", "horizontal"],
    usageOf("RadioGroup, RadioGroupItem", '<RadioGroup orientation="{{variant}}" defaultValue="courier">…</RadioGroup>'),
    [
      prop("orientation", '"vertical" | "horizontal"', "اتجاه القائمة.", "List direction.", '"vertical"'),
      prop("value / defaultValue / onValueChange", "string", "القيمة المختارة.", "The selected value."),
    ],
    (p) => <RadioGroupDemo {...p} />),
  prim("slider", "سلايدر", "Slider",
    "قيمة واحدة أو نطاق بمقبضين، بكيبورد كامل وقيمة ظاهرة.",
    "A single value or a two-thumb range, full keyboard and a visible value.",
    ["single", "range"],
    usageOf("Slider", '<Slider label="أقصى سعر" defaultValue={4500} min={0} max={10000} showValue />'),
    [
      prop("value / defaultValue", "number | [number, number]", "قيمة واحدة أو نطاق.", "One value, or a range pair."),
      prop("min / max / step", "number", "الحدود والخطوة؛ الأسهم وPageUp/Down وHome/End شغالة.", "Bounds and step; arrows, PageUp/Down and Home/End work."),
    ],
    (p) => <SliderDemo {...p} />),
  prim("input-otp", "رمز تحقق", "Input OTP",
    "خانات رمز تحقق بلصق وتنقل كيبورد، ٤ أو ٦ خانات.",
    "Verification-code slots with paste and keyboard flow, 4 or 6 digits.",
    ["6-digits", "4-digits"],
    usageOf("InputOTP", '<InputOTP length={6} value={code} onChange={setCode} />'),
    [
      prop("length", "number", "عدد الخانات.", "Slot count.", "6"),
      prop("value / onChange / onComplete", "string / callbacks", "الرمز، ونداء لما يكتمل.", "The code, and a call when it completes."),
    ],
    (p) => <InputOtpDemo {...p} />),
  prim("dialog", "نافذة حوار", "Dialog",
    "نافذة بتركيز محبوس وEsc للإغلاق ورجوع التركيز — تأكيد أو نموذج.",
    "A dialog with trapped focus, Esc to close and focus returned — confirm or form.",
    ["confirm", "form"],
    usageOf("Dialog, DialogTrigger, DialogContent, DialogClose",
      '<Dialog><DialogTrigger><Button>احذف</Button></DialogTrigger><DialogContent title="متأكد؟">…</DialogContent></Dialog>'),
    [
      prop("open / onOpenChange", "boolean / (open) => void", "تحكم كامل، أو defaultOpen من غير تحكم.", "Full control, or defaultOpen uncontrolled."),
      prop("title / description (DialogContent)", "string", "عنوان النافذة ووصفها المعلن.", "The dialog's announced title and description."),
    ],
    (p) => <DialogDemo {...p} />, { featured: true }),
  prim("sheet", "لوحة جانبية", "Sheet",
    "درج جانبي بجهة منطقية: end شمال في RTL ويمين في LTR.",
    "A side drawer with a logical side: end is left in RTL, right in LTR.",
    ["end", "start"],
    usageOf("Sheet, SheetTrigger, SheetContent", '<Sheet><SheetTrigger>…</SheetTrigger><SheetContent side="{{variant}}" title="تفاصيل الطلب">…</SheetContent></Sheet>'),
    [
      prop("side (SheetContent)", '"start" | "end"', "جهة منطقية حسب الاتجاه.", "Logical side, direction-aware.", '"end"'),
      prop("open / onOpenChange", "boolean / (open) => void", "تحكم كامل، أو defaultOpen.", "Full control, or defaultOpen."),
    ],
    (p) => <SheetDemo {...p} />),
  prim("dropdown-menu", "قائمة منسدلة", "Dropdown menu",
    "قائمة إجراءات بأسهم كيبورد، وعناصر بمربعات اختيار.",
    "An actions menu with arrow keys, plus checkbox items.",
    ["actions", "checkbox"],
    usageOf("DropdownMenu, DropdownMenuItem", '<DropdownMenu label="إجراءات" trigger={<Button>قائمة</Button>}>…</DropdownMenu>'),
    [
      prop("trigger", "ReactNode", "الزرار اللي بيفتح القائمة — Prop مش مكوّن منفصل.", "The opening button — a prop, not a separate component."),
      prop("label", "string", "تسمية القائمة لقارئ الشاشة.", "The menu's screen-reader label."),
    ],
    (p) => <DropdownMenuDemo {...p} />),
  prim("popover", "بوب أوفر", "Popover",
    "لوحة صغيرة جنب الزرار — فلتر سريع أو شرح.",
    "A small panel beside its trigger — a quick filter or an explanation.",
    ["filter", "info"],
    usageOf("Popover, PopoverTrigger, PopoverContent", '<Popover><PopoverTrigger>…</PopoverTrigger><PopoverContent label="فلتر">…</PopoverContent></Popover>'),
    [
      prop("open / onOpenChange", "boolean / (open) => void", "تحكم كامل، أو defaultOpen.", "Full control, or defaultOpen."),
      prop("align / side (PopoverContent)", '"start" | "end" / "top" | "bottom"', "موضع اللوحة حوالين الزرار.", "Panel placement around the trigger."),
    ],
    (p) => <PopoverDemo {...p} />),
  prim("tooltip", "تلميح", "Tooltip",
    "تلميح بيظهر بالمرور أو التركيز وبيختفي بـEsc، فوق أو تحت.",
    "A tooltip on hover or focus, hidden with Esc, above or below.",
    ["top", "bottom"],
    usageOf("Tooltip", '<Tooltip side="{{variant}}" content="بيتصدّر CSV">…</Tooltip>'),
    [
      prop("content", "ReactNode", "نص التلميح.", "Tooltip content."),
      prop("side", '"top" | "bottom" | "start" | "end"', "جهة الظهور.", "Placement side.", '"top"'),
    ],
    (p) => <TooltipDemo {...p} />),
  prim("alert", "تنبيه", "Alert",
    "تنبيه بدرجاته الأربع وزر إغلاق، ودور صحيح لقارئ الشاشة.",
    "An alert in four tones with a dismiss button and the right screen-reader role.",
    ["success", "warning", "danger", "info"],
    usageOf("Alert, AlertTitle, AlertDescription", '<Alert variant="{{variant}}"><AlertTitle>المخزون قرب يخلص</AlertTitle></Alert>'),
    [
      prop("variant", '"default" | "success" | "warning" | "danger" | "info"', "درجة التنبيه ولونه ودوره.", "Tone, colour and role.", '"default"'),
      prop("onClose", "() => void", "يظهر زر إغلاق؛ الإزالة مسؤوليتك.", "Shows a dismiss button; removal is yours."),
    ],
    (p) => <AlertDemo {...p} />),
  prim("progress-bar", "شريط تقدم", "Progress bar",
    "نسبة تقدم معلنة بـaria-valuenow، من البداية للاكتمال.",
    "Progress announced with aria-valuenow, from just started to complete.",
    ["partial", "complete", "starting"],
    usageOf("ProgressBar", '<ProgressBar value={72} label="هدف مبيعات الشهر" />', "primitives"),
    [
      prop("value", "number", "نسبة ٠–١٠٠.", "0–100 percent."),
      prop("label", "string", "تسمية الشريط لقارئ الشاشة.", "The bar's screen-reader label."),
    ],
    (p) => <ProgressBarDemo {...p} />),
  prim("toast", "تنبيه عابر", "Toast",
    "تنبيه بيظهر ويختفي بتراجع، بدرجات نجاح وخطأ ومعلومة.",
    "A transient toast with undo, in success, error and info tones.",
    ["success", "error", "info"],
    usageOf("useToasts, ToastStack", 'const toasts = useToasts(); toasts.push({ title: "اتنسخ الرابط" })', "primitives"),
    [
      prop("push (useToasts)", "(toast) => void", "إظهار تنبيه بعنوان ودرجة وإجراء اختياري.", "Show a toast with title, tone and optional action."),
      prop("tone", '"success" | "danger" | "info"', "درجة التنبيه.", "Toast tone.", '"success"'),
    ],
    (p) => <ToastDemo {...p} />),
  prim("breadcrumb", "مسار تنقل", "Breadcrumb",
    "مسار الصفحة الحالية — بسيط، أو عميق بعلامة حذف للمستويات الوسطى.",
    "The current page's trail — simple, or deep with an ellipsis for middle levels.",
    ["deep", "simple"],
    usageOf("Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage",
      '<Breadcrumb><BreadcrumbItem><BreadcrumbLink href="#/">الرئيسية</BreadcrumbLink></BreadcrumbItem></Breadcrumb>'),
    [
      langProp,
      prop("label", "string", "تسمية التنقل لقارئ الشاشة.", "Navigation label for screen readers."),
    ],
    (p) => <BreadcrumbDemo {...p} />),
  prim("pagination", "ترقيم صفحات", "Pagination",
    "شريط صفحات بفجوات ذكية لما الصفحات تكتر.",
    "A pagination bar with smart gaps when pages multiply.",
    ["many-pages", "few-pages"],
    usageOf("PaginationBar", '<PaginationBar page={4} totalPages={12} onPageChange={setPage} />'),
    [
      prop("page / totalPages / onPageChange", "number / number / (p) => void", "حالة الصفحات عندك، والشريط بيرسم الفجوات.", "You own page state; the bar draws the gaps."),
      prop("summary", "ReactNode", "نص جنب الشريط، زي «صفحة ٤ من ١٢».", "Text beside the bar, e.g. “Page 4 of 12”."),
    ],
    (p) => <PaginationDemo {...p} />),
  prim("collapsible", "طيّ وتوسيع", "Collapsible",
    "قسم بيطوى ويتفتح بربط aria كامل، مفتوح أو مقفول من البداية.",
    "A section that folds open with full aria wiring, open or closed at first.",
    ["open", "closed"],
    usageOf("Collapsible, CollapsibleTrigger, CollapsibleContent",
      '<Collapsible defaultOpen><CollapsibleTrigger>تفاصيل الشحن</CollapsibleTrigger>…</Collapsible>'),
    [
      prop("open / onOpenChange", "boolean / (open) => void", "تحكم كامل، أو defaultOpen.", "Full control, or defaultOpen."),
      prop("showChevron (Trigger)", "boolean", "سهم الطيّ جنب العنوان.", "The fold chevron beside the title.", "true"),
    ],
    (p) => <CollapsibleDemo {...p} />),
  prim("table-primitives", "جدول أساسي", "Table primitives",
    "عناصر Table لتركيب جدولك بنفسك، بإجمالي سفلي اختياري وأرقام ثابتة العرض.",
    "Table elements to compose your own grid, optional footer total, tabular numerals.",
    ["plain", "with-footer"],
    usageOf("Table, TableHeader, TableBody, TableRow, TableHead, TableCell",
      '<Table><TableHeader><TableRow><TableHead>العميل</TableHead></TableRow></TableHeader></Table>'),
    [
      prop("numeric (TableHead/Cell)", "boolean", "محاذاة نهاية وأرقام ثابتة العرض.", "End alignment with tabular numerals.", "false"),
      prop("caption", "string", "وصف الجدول لقارئ الشاشة.", "The table's screen-reader caption."),
    ],
    (p) => <TablePrimitivesDemo {...p} />, { span: "full" }),
  prim("aspect-ratio", "نسبة أبعاد", "Aspect ratio",
    "حاوية بتحافظ على نسبة العرض للارتفاع للصور والفيديو.",
    "A box that holds a width/height ratio for images and video.",
    ["wide", "square", "classic"],
    usageOf("AspectRatio", '<AspectRatio ratio={16 / 9}>…</AspectRatio>'),
    [
      prop("ratio", "number", "العرض على الارتفاع، زي 16/9.", "Width over height, e.g. 16/9.", "16/9"),
      prop("children", "ReactNode", "المحتوى اللي بيملا الحاوية.", "Content filling the box."),
    ],
    (p) => <AspectRatioDemo {...p} />),
  prim("scroll-area", "منطقة تمرير", "Scroll area",
    "منطقة تمرير عمودية أو أفقية قابلة للتركيز والكيبورد.",
    "A vertical or horizontal scroll region, focusable and keyboard-ready.",
    ["vertical", "horizontal"],
    usageOf("ScrollArea", '<ScrollArea orientation="{{variant}}" maxHeight="7.5rem" label="المحافظات">…</ScrollArea>'),
    [
      prop("orientation", '"vertical" | "horizontal" | "both"', "اتجاه التمرير.", "Scroll direction.", '"vertical"'),
      prop("maxHeight", "string | number", "أقصى ارتفاع للتمرير العمودي.", "Max height for vertical scrolling.", '"16rem"'),
    ],
    (p) => <ScrollAreaDemo {...p} />),
  prim("carousel", "كاروسيل", "Carousel",
    "شرائح بأسهم ونقاط وسحب وكيبورد — عروض أو منتجات.",
    "Slides with arrows, dots, swipe and keyboard — offers or products.",
    ["offers", "products"],
    usageOf("Carousel, CarouselItem", '<Carousel loop label="عروض المتجر"><CarouselItem>…</CarouselItem></Carousel>'),
    [
      prop("loop", "boolean", "اللف من آخر شريحة للأولى.", "Wrap from last slide to first.", "false"),
      prop("autoPlayMs", "number", "تشغيل تلقائي اختياري بيحترم تقليل الحركة.", "Optional autoplay respecting reduced motion."),
    ],
    (p) => <CarouselDemo {...p} />),
  prim("separator", "فاصل", "Separator",
    "خط فاصل أفقي أو عمودي، بعنوان اختياري في النص.",
    "A horizontal or vertical divider, with an optional centred label.",
    ["plain", "with-label", "vertical"],
    usageOf("Separator", '<Separator label="أو أكمل بـ" />'),
    [
      prop("orientation", '"horizontal" | "vertical"', "اتجاه الفاصل.", "Divider direction.", '"horizontal"'),
      prop("label", "string", "عنوان في منتصف الفاصل الأفقي.", "Label centred on a horizontal separator."),
    ],
    (p) => <SeparatorDemo {...p} />),
  prim("card", "بطاقة", "Card",
    "سطح البطاقة الأساسي — بسيط، أو مركّب من رأس ومحتوى وتذييل.",
    "The base card surface — plain, or composed from header, content and footer.",
    ["simple", "composed"],
    usageOf("Card, CardHeader, CardTitle, CardContent", '<Card><CardHeader><CardTitle>مبيعات النهاردة</CardTitle></CardHeader></Card>', "primitives"),
    [
      prop("children", "ReactNode", "محتوى البطاقة، أو أجزاؤها المركّبة.", "Card content, or its composed parts."),
      prop("className", "string", "كلاسات إضافية على السطح.", "Extra classes on the surface."),
    ],
    (p) => <CardDemo {...p} />),
];

/* ------------------------------------------------------------------ */
/* Core blocks — connected workflow pieces, variants from real props   */
/* ------------------------------------------------------------------ */

const CORE_VARIANTS: Record<string, string[]> = {
  "resource-table": ["connected", "compact", "cards"],
  "filter-bar": ["horizontal", "chips", "sidebar"],
  "saved-views": ["saved", "unsaved-changes"],
  "bulk-actions": ["inline", "floating"],
  "row-drawer": ["paid-order", "pending-order", "overdue-order"],
  "resource-form": ["two-column", "single", "steps"],
  "async-select": ["single", "multiple", "create-new"],
  "date-range": ["presets", "selected-range", "error"],
  "money-field": ["multi-currency", "fixed-currency", "quick-amounts"],
  "phone-field": ["empty", "valid-whatsapp", "invalid"],
  "error-summary": ["error", "success"],
  "confirm-action": ["dialog", "inline"],
  "approval-card": ["pending", "decided", "compact"],
  "approval-queue": ["ready", "loading", "empty", "error"],
  "permission-gate": ["lock", "hide", "message", "matrix"],
  "import-wizard": ["csv-upload", "column-mapping"],
  "settings-billing": ["growth", "starter", "scale"],
  "activity-timeline": ["ready", "composer", "loading", "empty"],
  "status-badge": ["soft", "dot", "solid", "select"],
  "export-menu": ["menu", "panel"],
};

const coreRender: Record<string, (locale: Locale, variant: string) => ReactNode> = {
  "resource-table": (l, v) => <ResourceTable lang={l} variant={v as never} />,
  "filter-bar": (l, v) => <FilterBar lang={l} variant={v as never} />,
  "saved-views": (l, v) => (
    <div className="max-w-lg"><SavedViews lang={l} dirty={v === "unsaved-changes"} /></div>
  ),
  "bulk-actions": (l, v) => <BulkActions lang={l} variant={v as never} />,
  "row-drawer": (l, v) => (
    <div className="max-w-lg">
      <RowDrawer
        key={v}
        lang={l}
        row={DEMO_ORDERS[v === "pending-order" ? 1 : v === "overdue-order" ? 3 : 0]}
      />
    </div>
  ),
  "resource-form": (l, v) => <ResourceForm lang={l} variant={v as never} />,
  "async-select": (l, v) => (
    <div className="max-w-md">
      <AsyncSelect
        key={v}
        lang={l}
        multiple={v === "multiple"}
        allowCreate={v === "create-new"}
        label={
          v === "multiple"
            ? l === "ar" ? "العملاء" : "Customers"
            : v === "create-new"
              ? l === "ar" ? "العميل (أو أضف جديد)" : "Customer (or add new)"
              : l === "ar" ? "العميل" : "Customer"
        }
      />
    </div>
  ),
  "date-range": (l, v) => (
    <div className="max-w-md">
      <DateRange
        key={v}
        lang={l}
        defaultValue={v === "selected-range" ? { from: "2026-12-01", to: "2026-12-15" } : undefined}
        error={v === "error" ? (l === "ar" ? "اختر نطاقًا لا يتجاوز ٩٠ يومًا." : "Pick a range of 90 days or less.") : undefined}
      />
    </div>
  ),
  "money-field": (l, v) => (
    <div className="max-w-md">
      <MoneyField
        key={v}
        lang={l}
        fixedCurrency={v === "fixed-currency"}
        currency="EGP"
        defaultValue={v === "multi-currency" ? null : 4850}
        quickAmounts={v === "quick-amounts" ? [500, 1000, 2500, 5000] : []}
        showWords={v !== "multi-currency"}
      />
    </div>
  ),
  "phone-field": (l, v) => (
    <div className="max-w-md">
      <PhoneField
        key={v}
        lang={l}
        defaultValue={v === "valid-whatsapp" ? "0100 123 4567" : v === "invalid" ? "0123" : ""}
        error={v === "invalid" ? (l === "ar" ? "رقم موبايل مصري غير صحيح." : "Not a valid Egyptian mobile number.") : undefined}
      />
    </div>
  ),
  "error-summary": (l, v) => (
    <ErrorSummary
      lang={l}
      variant={v as never}
      title={v === "success" ? (l === "ar" ? "اتحفظ الطلب بنجاح" : "Order saved") : undefined}
      errors={
        v === "success"
          ? []
          : [
              { fieldId: "demo-phone", label: l === "ar" ? "رقم الموبايل" : "Mobile", message: l === "ar" ? "رقم غير صحيح" : "Invalid number" },
              { fieldId: "demo-city", label: l === "ar" ? "المدينة" : "City", message: l === "ar" ? "اختر المدينة" : "Pick a city" },
            ]
      }
    />
  ),
  "confirm-action": (l, v) => <ConfirmAction lang={l} variant={v as never} />,
  "approval-card": (l, v) => (
    <ApprovalCard
      key={v}
      lang={l}
      compact={v === "compact"}
      decision={v === "decided" ? "approved" : null}
    />
  ),
  "approval-queue": (l, v) => <ApprovalQueue lang={l} state={v as never} />,
  "permission-gate": (l, v) =>
    v === "matrix" ? <PermissionMatrix lang={l} /> : <PermissionGate lang={l} variant={v as never} />,
  "import-wizard": (l, v) => <ImportWizard key={v} lang={l} initialSample={v === "column-mapping"} />,
  "settings-billing": (l, v) => <SettingsBilling key={v} lang={l} currentPlan={v} />,
  "activity-timeline": (l, v) => (
    <ActivityTimeline
      lang={l}
      composer={v === "composer"}
      state={v === "loading" || v === "empty" ? (v as never) : "ready"}
    />
  ),
  "status-badge": (l, v) =>
    v === "select" ? (
      <GuiRoot lang={l}>
        <StatusSelect lang={l} defaultValue="pending" options={["new", "pending", "paid", "shipped", "delivered"]} />
      </GuiRoot>
    ) : (
      <GuiRoot lang={l}>
        <div className="flex flex-wrap gap-2">
          <StatusBadge lang={l} status="paid" variant={v as never} />
          <StatusBadge lang={l} status="pending" variant={v as never} />
          <StatusBadge lang={l} status="overdue" variant={v as never} />
          <StatusBadge lang={l} status="shipped" variant={v as never} />
        </div>
      </GuiRoot>
    ),
  "export-menu": (l, v) => (
    <div className="max-w-lg"><ExportMenu lang={l} variant={v as never} /></div>
  ),
};

/** Honest usage per core block: `{{variant}}` only where the component
 *  really takes that prop; state/data variants show their real prop. */
const CORE_USAGE: Record<string, string> = {
  "resource-table": usageOf("ResourceTable", '<ResourceTable lang="ar" variant="{{variant}}" />', "resource-table"),
  "filter-bar": usageOf("FilterBar", '<FilterBar lang="ar" variant="{{variant}}" />', "filter-bar"),
  "saved-views": usageOf("SavedViews", '<SavedViews lang="ar" dirty={hasUnsavedChanges} />', "saved-views"),
  "bulk-actions": usageOf("BulkActions", '<BulkActions lang="ar" variant="{{variant}}" />', "bulk-actions"),
  "row-drawer": usageOf("RowDrawer", '<RowDrawer lang="ar" row={order} />', "row-drawer"),
  "resource-form": usageOf("ResourceForm", '<ResourceForm lang="ar" variant="{{variant}}" />', "resource-form"),
  "async-select": usageOf("AsyncSelect", '<AsyncSelect lang="ar" multiple={false} allowCreate />', "async-select"),
  "date-range": usageOf("DateRange", '<DateRange lang="ar" onChange={setRange} />', "date-range"),
  "money-field": usageOf("MoneyField", '<MoneyField lang="ar" currency="EGP" showWords />', "money-field"),
  "phone-field": usageOf("PhoneField", '<PhoneField lang="ar" actions />', "phone-field"),
  "error-summary": usageOf("ErrorSummary", '<ErrorSummary lang="ar" variant="{{variant}}" errors={errors} />', "error-summary"),
  "confirm-action": usageOf("ConfirmAction", '<ConfirmAction lang="ar" variant="{{variant}}" />', "confirm-action"),
  "approval-card": usageOf("ApprovalCard", '<ApprovalCard lang="ar" request={request} onDecide={decide} />', "approval-card"),
  "approval-queue": usageOf("ApprovalQueue", '<ApprovalQueue lang="ar" state="{{variant}}" />', "approval-queue"),
  "permission-gate": usageOf("PermissionGate, PermissionMatrix", '<PermissionGate lang="ar" variant="lock" />', "permission-gate"),
  "import-wizard": usageOf("ImportWizard", '<ImportWizard lang="ar" onImport={saveRows} />', "import-wizard"),
  "settings-billing": usageOf("SettingsBilling", '<SettingsBilling lang="ar" currentPlan="{{variant}}" />', "settings-billing"),
  "activity-timeline": usageOf("ActivityTimeline", '<ActivityTimeline lang="ar" composer state="ready" />', "activity-timeline"),
  "status-badge": usageOf("StatusBadge, StatusSelect", '<StatusBadge lang="ar" status="paid" variant="soft" />', "status-badge"),
  "export-menu": usageOf("ExportMenu", '<ExportMenu lang="ar" variant="{{variant}}" />', "export-menu"),
};

const CORE_PROPS: Record<string, CatalogPropDoc[]> = {
  "resource-table": [langProp, prop("variant", '"connected" | "compact" | "cards"', "شكل الجدول — بدّله من أشكال العرض فوق المعاينة.", "Table presentation — switch it from the variant tabs.", '"connected"'), prop("rows", "Row[]", "بياناتك بدل البيانات التجريبية.", "Your rows instead of the demo data.")],
  "filter-bar": [langProp, prop("variant", '"horizontal" | "chips" | "sidebar"', "موضع الفلاتر وشكلها.", "Filter placement and shape.", '"horizontal"')],
  "saved-views": [langProp, prop("dirty", "boolean", "نقطة «تعديلات غير محفوظة» وزر الحفظ على العرض الحالي.", "Unsaved-changes dot and save button on the active view.", "false"), prop("views / onSelect", "SavedView[] / callback", "العروض المحفوظة واختيارها.", "Saved views and selecting one.")],
  "bulk-actions": [langProp, prop("variant", '"floating" | "inline"', "شريط عائم أو داخل الصفحة.", "Floating bar or inline.", '"floating"')],
  "row-drawer": [langProp, prop("row", "OrderRow", "الصف اللي الدرج بيعرضه — جرّب طلب مدفوع ومتأخر من أشكال العرض.", "The row the drawer shows — try paid vs overdue from the variant tabs."), prop("open / onClose", "boolean / () => void", "تحكم في الفتح، أو زرار الفتح الجاهز.", "Controlled open, or the built-in trigger.")],
  "resource-form": [langProp, prop("variant", '"two-column" | "single" | "steps"', "تخطيط النموذج.", "Form layout.", '"two-column"')],
  "async-select": [langProp, prop("multiple", "boolean", "اختيار أكتر من قيمة.", "Select more than one value.", "false"), prop("allowCreate", "boolean", "إنشاء قيمة جديدة من البحث.", "Create a new value from search.", "false"), prop("fetcher", "(q) => Promise<Option[]>", "بحث الخادم المؤجل.", "Debounced server search.")],
  "date-range": [langProp, prop("value / defaultValue / onChange", "DateRangeValue", "النطاق المختار {from, to} بصيغة ISO.", "Selected {from, to} ISO range."), prop("error", "string", "رسالة خطأ تحت الحقل.", "Error message under the field.")],
  "money-field": [langProp, prop("fixedCurrency", "boolean", "قفل اختيار العملة على رمزها بس.", "Lock the currency picker to its symbol.", "false"), prop("quickAmounts / showWords", "number[] / boolean", "مبالغ سريعة، والمبلغ مكتوبًا بالحروف.", "Quick amounts, and the amount in words.")],
  "phone-field": [langProp, prop("value / defaultValue", "string", "محلي 010… أو دولي +20… وبيتوحّد داخليًا.", "Local 010… or +20…, normalised internally."), prop("actions", "boolean", "أزرار واتساب والنسخ لما الرقم يصح.", "WhatsApp and copy actions when valid.", "true")],
  "error-summary": [langProp, prop("variant", '"error" | "success"', "ملخص أخطاء أو تأكيد نجاح.", "Error summary or success confirmation.", '"error"'), prop("errors", "FieldError[]", "أخطاء قابلة للضغط تنقلك للحقل.", "Clickable errors that jump to the field.")],
  "confirm-action": [langProp, prop("variant", '"dialog" | "inline"', "تأكيد في نافذة أو داخل الصفحة.", "Confirm in a dialog or inline.", '"dialog"')],
  "approval-card": [langProp, prop("decision", '"approved" | "rejected" | "changes-requested" | null', "قرار متاخد بيقفل البطاقة على نتيجته.", "A taken decision locks the card on its outcome."), prop("compact", "boolean", "نسخة مضغوطة للقوائم الطويلة.", "Compact form for long queues.", "false")],
  "approval-queue": [langProp, stateProp, prop("requests / onDecide", "ApprovalRequest[] / callback", "طلباتك وقراراتها.", "Your requests and their decisions.")],
  "permission-gate": [langProp, prop("variant", '"lock" | "hide" | "message"', "حجب مقفل أو مخفي أو برسالة؛ والمصفوفة مكوّن PermissionMatrix من نفس الملف.", "Locked, hidden or message gating; the matrix is PermissionMatrix from the same file.", '"lock"')],
  "import-wizard": [langProp, prop("initialSample", "boolean", "يبدأ من ربط الأعمدة ببيانات تجريبية جاهزة — للعرض والتعريف.", "Start at column mapping with sample data loaded — for demos and onboarding.", "false"), prop("onImport", "(rows) => void", "الصفوف المستوردة بعد التحقق.", "Imported rows after validation.")],
  "settings-billing": [langProp, prop("currentPlan", "string", "الخطة الحالية — جرّب البداية والنمو والتوسّع من أشكال العرض.", "Current plan — try Starter, Growth and Scale from the variant tabs.", '"growth"'), prop("onPlanChange", "callback", "تغيير الخطة والدورة والمقاعد.", "Plan, cycle and seat changes.")],
  "activity-timeline": [langProp, stateProp, prop("composer", "boolean", "كتابة ملحوظة فوق السجل.", "Note composer above the timeline.", "false")],
  "status-badge": [langProp, prop("variant", '"dot" | "soft" | "solid"', "شكل الشارة؛ والقابلة للتغيير هي StatusSelect من نفس الملف.", "Badge shape; the changeable one is StatusSelect from the same file.", '"soft"'), prop("status", "StatusKey", "واحدة من ١٧ حالة جاهزة.", "One of 17 built-in statuses.")],
  "export-menu": [langProp, prop("variant", '"menu" | "panel"', "قائمة منسدلة أو لوحة كاملة.", "Dropdown menu or full panel.", '"menu"')],
};

const catId: Record<string, string> = {
  Primitives: "primitives", Data: "data", Forms: "forms",
  Workflow: "workflow", Feedback: "feedback", Pages: "pages",
};

const coreItems: CatalogItem[] = GRIDUI_BLOCKS
  .filter((b) => !["table-suite", "app-suite", "ui-primitives"].includes(b.name))
  .map((b) => {
    const variants = CORE_VARIANTS[b.name] ?? ["ready", "loading"];
    return {
      id: b.name,
      categoryId: catId[b.category] ?? "data",
      title: b.title,
      description: b.description,
      tags: [b.name, ...variants],
      span: ["resource-table", "filter-bar", "bulk-actions", "resource-form",
        "approval-card", "approval-queue", "permission-gate", "import-wizard",
        "settings-billing"].includes(b.name) ? "full" : "half",
      featured: ["resource-table", "resource-form", "import-wizard"].includes(b.name),
      installCommand: `node ../grid-ui/bin/gridui.mjs add ${b.name}`,
      usage: CORE_USAGE[b.name],
      props: CORE_PROPS[b.name] ?? [langProp],
      variants,
      render: ({ locale, variant }: { locale: Locale; variant?: string }) =>
        coreRender[b.name]?.(locale, variant ?? variants[0]) ?? null,
    } satisfies CatalogItem;
  });

/* ------------------------------------------------------------------ */
/* Table suite + app suite — state variants the components support     */
/* ------------------------------------------------------------------ */

const STATE_VARIANTS = ["ready", "loading", "empty", "error"];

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
  tags: [id, ...STATE_VARIANTS],
  span: "full",
  featured: id === "table-orders" || id === "table-products",
  installCommand: "node ../grid-ui/bin/gridui.mjs add table-suite",
  usage: usageOf(component, `<${component} lang="ar" state="{{variant}}" />`, "table-suite"),
  props: [
    langProp,
    stateProp,
    prop("rows", "Row[]", "بياناتك بدل البيانات التجريبية.", "Your rows instead of the demo data."),
    prop("pageSize", "number", "عدد الصفوف في الصفحة.", "Rows per page."),
    prop("onBulkAction / onRowClick", "callbacks", "ربط الإجراءات والصفوف بالباك إند.", "Wire bulk actions and row clicks to your backend."),
  ],
  variants: STATE_VARIANTS,
  render,
});

const tableItems: CatalogItem[] = [
  tableItem("table-orders", "جدول طلبات", "Orders table",
    "تنفيذ ودفع منفصلين، تقدم مراحل، تفاصيل بنود وشحن، إجراءات جماعية وبطاقات موبايل.",
    "Fulfilment and payment kept separate, stage progress, line/shipping detail, bulk actions and mobile cards.",
    "OrdersTable", ({ locale, variant }) => <OrdersTable lang={locale} state={(variant ?? "ready") as never} />),
  tableItem("table-employees", "جدول موظفين", "Employees table",
    "قسم وفرع وحضور اليوم وأداء ومرتب وتواصل حقيقي، مع نقل جماعي وكشف حضور.",
    "Department, branch, today's attendance, performance, salary and real contact links, with bulk transfer and attendance export.",
    "EmployeesTable", ({ locale, variant }) => <EmployeesTable lang={locale} state={(variant ?? "ready") as never} />),
  tableItem("table-products", "جدول منتجات بصور", "Products table with images",
    "بلاطات منتج مولّدة، سعر وخصم وهامش وصحة مخزون ومبيعات وتقييم ونشر/إخفاء.",
    "Generated product tiles, price/discount/margin, stock health, sales, rating and publish/hide.",
    "ProductsTable", ({ locale, variant }) => <ProductsTable lang={locale} state={(variant ?? "ready") as never} />),
  tableItem("table-finance", "جدول مالي", "Finance table",
    "قيود مدين ودائن ورصيد جارٍ وإجماليات وتوازن وتسوية، من غير ما الترتيب يبوّظ الرصيد.",
    "Debit/credit journal, running balance, totals, balance check and reconciliation — sorting never corrupts the balance.",
    "FinanceTable", ({ locale, variant }) => <FinanceTable lang={locale} state={(variant ?? "ready") as never} />),
  tableItem("table-editable", "جدول قابل للتحرير", "Editable table",
    "تحرير inline بتحقق عربي/إنجليزي، تتبع تعديلات، حفظ وتراجع وتنقل كيبورد زي الجداول الحسابية.",
    "Inline editing with Arabic/English validation, change tracking, save/undo and spreadsheet-style keyboard flow.",
    "EditableTable", ({ locale, variant }) => <EditableTable lang={locale} state={(variant ?? "ready") as never} />),
  tableItem("table-tree", "جدول شجري", "Tree table",
    "شجرة تصنيفات ثلاث مستويات بتجميعات وحصة وبحث يفتح الأسلاف وتحديد متسلسل وكيبورد RTL صح.",
    "Three-level category tree with rollups, share, ancestor-revealing search, cascading selection and correct RTL keyboard flow.",
    "TreeTable", ({ locale, variant }) => <TreeTable lang={locale} state={(variant ?? "ready") as never} />),
];

const appItem = (
  id: string,
  ar: string,
  en: string,
  dAr: string,
  dEn: string,
  comp: string,
  cat: string,
  render: CatalogItem["render"],
): CatalogItem => ({
  id,
  categoryId: cat,
  title: { ar, en },
  description: { ar: dAr, en: dEn },
  tags: [id, ...STATE_VARIANTS],
  span: "full",
  featured: ["form-register", "dashboard-overview", "reports-overview"].includes(id),
  installCommand: "node ../grid-ui/bin/gridui.mjs add app-suite",
  usage: usageOf(comp, `<${comp} lang="ar" state="{{variant}}" />`, "app-suite"),
  props: [
    langProp,
    stateProp,
    prop("onSubmit / callbacks", "callbacks", "ربط الإجراءات بالباك إند.", "Wire actions to your backend."),
  ],
  variants: STATE_VARIANTS,
  render,
});

const appState = (variant?: string) => (variant ?? "ready") as never;

const appItems: CatalogItem[] = [
  appItem("form-register", "نموذج تسجيل", "Register form", "نوع حساب وقوة كلمة سر وموبايل مصري وشروط.", "Account type, password strength, Egyptian phone and terms.", "RegisterForm", "forms",
    ({ locale, variant }) => <div className="mx-auto max-w-xl"><RegisterForm lang={locale} state={appState(variant)} /></div>),
  appItem("form-login", "نموذج دخول", "Login form", "بريد أو موبايل وتنبيه Caps Lock وسوشيال.", "Email or phone, Caps Lock warning and social.", "LoginForm", "forms",
    ({ locale, variant }) => <div className="mx-auto max-w-xl"><LoginForm lang={locale} state={appState(variant)} /></div>),
  appItem("form-multi-step", "نموذج متعدد الخطوات", "Multi-step form", "أربع خطوات بتحقق ومراجعة وتعديل.", "Four steps with validation, review and edit.", "MultiStepForm", "forms",
    ({ locale, variant }) => <MultiStepForm lang={locale} state={appState(variant)} />),
  appItem("form-upload", "نموذج رفع ملفات", "Upload form", "سحب وإفلات وتحقق وتقدم وإعادة محاولة.", "Drag-drop, validation, progress and retry.", "UploadForm", "forms",
    ({ locale, variant }) => <UploadForm lang={locale} state={appState(variant)} />),
  appItem("form-payment", "نموذج دفع", "Payment form", "بطاقة ومحفظة وكاش وملخص طلب.", "Card, wallet, cash and order summary.", "PaymentForm", "forms",
    ({ locale, variant }) => <PaymentForm lang={locale} state={appState(variant)} />),
  appItem("form-settings", "نموذج إعدادات", "Settings form", "تتبع تعديلات وحفظ وتراجع.", "Dirty tracking, save and undo.", "SettingsForm", "forms",
    ({ locale, variant }) => <SettingsForm lang={locale} state={appState(variant)} />),
  appItem("dashboard-overview", "داشبورد", "Dashboard overview", "مؤشرات ورسم ومهام وأحدث طلبات وتصدير.", "KPIs, chart, tasks, latest orders and export.", "DashboardOverview", "pages",
    ({ locale, variant }) => <DashboardOverview lang={locale} state={appState(variant)} />),
  appItem("reports-overview", "تقارير", "Reports overview", "أنواع تقارير وفترة وترتيب وتصدير CSV.", "Report types, range, sorting and CSV export.", "ReportsOverview", "pages",
    ({ locale, variant }) => <ReportsOverview lang={locale} state={appState(variant)} />),
  appItem("settings-overview", "إعدادات عامة", "Settings overview", "ملف وتنبيهات وأمان وفوترة ومنطقة خطر.", "Profile, notifications, security, billing and danger zone.", "SettingsOverview", "pages",
    ({ locale, variant }) => <SettingsOverview lang={locale} state={appState(variant)} />),
];

/* ------------------------------------------------------------------ */
/* Extras — one item per component                                     */
/* ------------------------------------------------------------------ */

function CommandPaletteDemo({ locale, variant }: DemoProps) {
  const ar = locale === "ar";
  const [open, setOpen] = useState(false);
  const commands =
    variant === "grouped"
      ? [
          { id: "1", label: ar ? "طلب جديد" : "New order", group: ar ? "طلبات" : "Orders", hint: "⌘N", run: () => {} },
          { id: "2", label: ar ? "تصدير الطلبات" : "Export orders", group: ar ? "طلبات" : "Orders", run: () => {} },
          { id: "3", label: ar ? "إضافة منتج" : "Add product", group: ar ? "منتجات" : "Products", run: () => {} },
          { id: "4", label: ar ? "تقرير المبيعات" : "Sales report", group: ar ? "تقارير" : "Reports", run: () => {} },
        ]
      : [
          { id: "1", label: ar ? "طلب جديد" : "New order", run: () => {} },
          { id: "2", label: ar ? "تصدير" : "Export", run: () => {} },
          { id: "3", label: ar ? "إضافة منتج" : "Add product", run: () => {} },
        ];
  return (
    <GuiRoot lang={locale}>
      <div className="grid justify-items-start gap-2">
        <Button variant="soft" onClick={() => setOpen(true)}>
          {ar ? "افتح لوحة الأوامر" : "Open the command palette"} ⌘K
        </Button>
        <p className="text-sm gui-muted">
          {variant === "grouped"
            ? ar ? "٤ أوامر في ٣ مجموعات: طلبات ومنتجات وتقارير." : "4 commands in 3 groups: orders, products, reports."
            : ar ? "٣ أوامر أساسية من غير مجموعات." : "3 basic commands, no groups."}
        </p>
      </div>
      <X.CommandPalette locale={locale} commands={commands} open={open} onOpenChange={setOpen} hotkey={false} />
    </GuiRoot>
  );
}

const extra = (
  id: string,
  ar: string,
  en: string,
  dAr: string,
  dEn: string,
  variants: string[],
  usage: string,
  props: CatalogPropDoc[],
  demo: (p: DemoProps) => ReactNode,
  opts: { span?: CatalogItem["span"]; featured?: boolean } = {},
): CatalogItem => ({
  id,
  categoryId: "extras",
  title: { ar, en },
  description: { ar: dAr, en: dEn },
  tags: [id, ...variants],
  span: opts.span ?? "half",
  featured: opts.featured,
  installCommand: "node ../grid-ui/bin/gridui.mjs add extras",
  usage,
  props,
  variants,
  render: ({ locale, variant }) => demo({ locale, variant: variant ?? variants[0] }),
});

const chartData = (locale: Locale) =>
  (locale === "ar"
    ? ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"]
    : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"]
  ).map((label, i) => ({ label, value: [42, 58, 51, 74, 66, 89][i] }));

const pricingPlans = (locale: Locale) => [
  { name: locale === "ar" ? "البداية" : "Starter", monthly: 199, yearly: 1990, cta: locale === "ar" ? "ابدأ" : "Start", features: [{ label: locale === "ar" ? "١٠٠ طلب شهريًا" : "100 orders a month", included: true }, { label: locale === "ar" ? "تقارير أساسية" : "Basic reports", included: true }, { label: "API", included: false }] },
  { name: locale === "ar" ? "النمو" : "Growth", monthly: 499, yearly: 4990, featured: true, cta: locale === "ar" ? "اختر النمو" : "Choose Growth", features: [{ label: locale === "ar" ? "٢٠٠٠ طلب شهريًا" : "2,000 orders a month", included: true }, { label: locale === "ar" ? "موافقات وصلاحيات" : "Approvals & permissions", included: true }] },
  { name: locale === "ar" ? "التوسّع" : "Scale", monthly: 1199, yearly: 11990, cta: locale === "ar" ? "كلّمنا" : "Contact us", features: [{ label: locale === "ar" ? "فروع متعددة وطلبات غير محدودة" : "Multi-branch, unlimited orders", included: true }, { label: locale === "ar" ? "دعم أولوية" : "Priority support", included: true }] },
];

const extraItems: CatalogItem[] = [
  extra("stat-card", "بطاقة مؤشر", "Stat card",
    "مؤشر برقم واتجاه ورسم مصغر، بثلاثة أشكال.",
    "A KPI with delta and sparkline, in three forms.",
    ["plain", "gradient", "compact"],
    usageOf("StatCard", '<StatCard locale="ar" variant="{{variant}}" label="مبيعات اليوم" value="٤٨٬٢٩٠ ج.م" delta={12.4} />', "extras"),
    [localeProp, prop("variant", '"plain" | "gradient" | "compact"', "شكل البطاقة.", "Card form.", '"plain"'), prop("label / value / delta / spark", "string / string / number / number[]", "العنوان والقيمة والاتجاه والرسم المصغر.", "Label, value, delta and sparkline.")],
    ({ locale, variant }) => (
      <X.StatCard locale={locale} variant={variant as never}
        label={locale === "ar" ? "مبيعات اليوم" : "Today's sales"}
        value={locale === "ar" ? "٤٨٬٢٩٠ ج.م" : "EGP 48,290"} delta={12.4} spark={[4, 6, 5, 8, 7, 10, 12]} />
    )),
  extra("chart", "رسم بياني", "Chart",
    "رسم خفيف SVG: أعمدة أو خط أو دائري، بتسميات معلنة.",
    "Lightweight SVG chart: bar, line or donut, with announced labels.",
    ["bar", "line", "donut"],
    usageOf("Chart", '<Chart locale="ar" type="{{variant}}" data={data} />', "extras"),
    [localeProp, prop("type", '"bar" | "line" | "donut"', "نوع الرسم.", "Chart type.", '"bar"'), prop("data", "{label, value}[]", "نقاط الرسم.", "Chart points.")],
    ({ locale, variant }) => <X.Chart locale={locale} type={variant as never} data={chartData(locale)} />,
    { span: "full", featured: true }),
  extra("calendar", "تقويم", "Calendar",
    "تقويم شهري بتنقل وكيبورد، بأحداث أو من غيرها.",
    "A month calendar with navigation and keyboard, with or without events.",
    ["with-events", "no-events"],
    usageOf("Calendar", '<Calendar locale="ar" events={events} onChange={setDay} />', "extras"),
    [localeProp, prop("events", "Record<string, number>", "عدد أحداث كل يوم بصيغة yyyy-mm-dd.", "Event count per yyyy-mm-dd day."), prop("value / onChange", "Date / (d) => void", "اليوم المختار ونداء تغييره.", "Selected day and its change call.")],
    ({ locale, variant }) => {
      const today = new Date();
      const key = (offset: number) => {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      };
      return (
        <div className="max-w-md">
          <X.Calendar locale={locale}
            events={variant === "with-events" ? { [key(0)]: 3, [key(2)]: 1, [key(5)]: 2 } : {}} />
        </div>
      );
    }),
  extra("tabs", "تبويبات", "Tabs",
    "تبويبات بثلاثة أشكال وتنقل أسهم وشارات عدد.",
    "Tabs in three forms with arrow keys and count badges.",
    ["pills", "underline", "boxed"],
    usageOf("Tabs", '<Tabs locale="ar" variant="{{variant}}" tabs={tabs} />', "extras"),
    [localeProp, prop("variant", '"pills" | "underline" | "boxed"', "شكل التبويبات.", "Tab form.", '"pills"'), prop("tabs", "{id, label, badge?, content}[]", "التبويبات ومحتواها.", "Tabs and their panels.")],
    ({ locale, variant }) => (
      <X.Tabs locale={locale} variant={variant as never} tabs={[
        { id: "overview", label: locale === "ar" ? "نظرة عامة" : "Overview", content: <p className="text-sm gui-muted">{locale === "ar" ? "ملخص سريع لحالة الطلبات اليوم." : "A quick summary of today's orders."}</p> },
        { id: "activity", label: locale === "ar" ? "النشاط" : "Activity", badge: 3, content: <p className="text-sm gui-muted">{locale === "ar" ? "آخر نشاط في الحساب." : "Recent account activity."}</p> },
      ]} />
    )),
  extra("accordion", "أكورديون", "Accordion",
    "أقسام بتطوى — واحد مفتوح في كل مرة، أو أكتر من واحد.",
    "Folding sections — one open at a time, or several.",
    ["single-open", "multi-open"],
    usageOf("Accordion", '<Accordion multiple items={items} />', "extras"),
    [prop("multiple", "boolean", "فتح أكتر من قسم في نفس الوقت.", "Open several sections at once.", "false"), prop("items", "{title, body}[]", "الأقسام ومحتواها.", "Sections and their bodies.")],
    ({ locale, variant }) => (
      <X.Accordion key={variant} multiple={variant === "multi-open"}
        defaultOpen={variant === "multi-open" ? [0, 1] : [0]}
        items={[
          { title: locale === "ar" ? "إزاي أثبّت مكوّن؟" : "How do I install a component?", body: "node ../grid-ui/bin/gridui.mjs add ui-primitives" },
          { title: locale === "ar" ? "الكود ملكي؟" : "Do I own the code?", body: locale === "ar" ? "أيوه، بيتنسخ في مشروعك بترخيص MIT." : "Yes — it copies into your project under MIT." },
        ]} />
    )),
  extra("kanban", "كانبان", "Kanban board",
    "لوحة مهام بسحب وإفلات وأزرار نقل وإضافة — مليانة أو فارغة.",
    "A task board with drag and drop, move buttons and add — busy or empty.",
    ["busy", "empty-board"],
    usageOf("Kanban", '<Kanban locale="ar" initial={columns} />', "extras"),
    [localeProp, prop("initial", "KanbanColumn[]", "الأعمدة والبطاقات الابتدائية.", "Initial columns and cards."), prop("onChange", "(columns) => void", "نداء عند نقل أو إضافة بطاقة.", "Called when a card moves or is added.")],
    ({ locale, variant }) => (
      <X.Kanban key={variant} locale={locale} initial={
        variant === "empty-board"
          ? [
              { id: "todo", title: locale === "ar" ? "لسه" : "To do", cards: [] },
              { id: "doing", title: locale === "ar" ? "شغال" : "Doing", cards: [] },
              { id: "done", title: locale === "ar" ? "خلص" : "Done", cards: [] },
            ]
          : [
              { id: "todo", title: locale === "ar" ? "لسه" : "To do", cards: [{ id: "1", title: locale === "ar" ? "مراجعة طلبات اليوم" : "Review today's orders", tag: locale === "ar" ? "تشغيل" : "Ops" }, { id: "2", title: locale === "ar" ? "تحديث الأسعار" : "Update prices" }] },
              { id: "doing", title: locale === "ar" ? "شغال" : "Doing", cards: [{ id: "3", title: locale === "ar" ? "تجهيز شحنة القاهرة" : "Pack Cairo shipment" }] },
              { id: "done", title: locale === "ar" ? "خلص" : "Done", cards: [{ id: "4", title: locale === "ar" ? "إغلاق فواتير أمس" : "Close yesterday's invoices" }] },
            ]
      } />
    ), { span: "full", featured: true }),
  extra("chat", "محادثة دعم", "Support chat",
    "محادثة بردود سريعة أو مؤشر كتابة.",
    "A chat with quick replies or a typing indicator.",
    ["quick-replies", "typing"],
    usageOf("Chat", '<Chat locale="ar" title="دعم العملاء" quickReplies={replies} />', "extras"),
    [localeProp, prop("quickReplies", "string[]", "ردود جاهزة بضغطة واحدة.", "One-tap ready replies."), prop("typing", "boolean", "مؤشر «بيكتب الآن».", "The typing indicator.", "false")],
    ({ locale, variant }) => (
      <X.Chat key={variant} locale={locale} title={locale === "ar" ? "دعم العملاء" : "Customer support"}
        typing={variant === "typing"}
        initial={[{ id: "1", from: "them", text: locale === "ar" ? "طلبى وصل فين؟" : "Where is my order?", name: locale === "ar" ? "منى" : "Mona" }]}
        quickReplies={variant === "quick-replies" ? (locale === "ar" ? ["في الطريق", "هيوصل النهاردة"] : ["On its way", "Arriving today"]) : []} />
    )),
  extra("command-palette", "لوحة أوامر", "Command palette",
    "بحث أوامر ⌘K بتنقل كيبورد كامل — أساسية أو بمجموعات.",
    "⌘K command search with full keyboard flow — basic or grouped.",
    ["basic", "grouped"],
    usageOf("CommandPalette", '<CommandPalette locale="ar" commands={commands} />', "extras"),
    [localeProp, prop("commands", "CommandItem[]", "أوامر بعنوان ومجموعة وتلميح ودالة تنفيذ.", "Commands with label, group, hint and run function."), prop("open / onOpenChange", "boolean / callback", "تحكم في الفتح، أو اختصار ⌘K الجاهز.", "Controlled open, or the built-in ⌘K hotkey.")],
    (p) => <CommandPaletteDemo {...p} />),
  extra("pricing", "بطاقة أسعار", "Pricing",
    "خطط تطبيقك بتبديل شهري وسنوي — ثلاث خطط أو خطتين. الأرقام مثال لشكل البطاقة، بدّلها بخططك.",
    "Your app's plans with a monthly/yearly toggle — three plans or two. Numbers illustrate the card; swap in your plans.",
    ["three-plans", "two-plans"],
    usageOf("Pricing", '<Pricing locale="ar" plans={plans} />', "extras"),
    [localeProp, prop("plans", "PricingPlan[]", "خططك بأسعارها ومزاياها.", "Your plans with prices and features."), prop("currency", "string", "رمز العملة المعروض.", "Displayed currency code.", '"EGP"')],
    ({ locale, variant }) => (
      <X.Pricing locale={locale}
        plans={variant === "two-plans" ? pricingPlans(locale).slice(0, 2) : pricingPlans(locale)} />
    ), { span: "full" }),
  extra("progress-ring", "حلقة تقدم", "Progress ring",
    "حلقة نسبة تقدم بعنوان — جارية أو مكتملة.",
    "A labelled progress ring — in progress or complete.",
    ["partial", "complete"],
    usageOf("ProgressRing", '<ProgressRing locale="ar" value={72} label="اكتمل" />', "extras"),
    [localeProp, prop("value", "number", "نسبة ٠–١٠٠.", "0–100 percent."), prop("label / size", "string / number", "عنوان الحلقة وقطرها.", "Ring label and diameter.")],
    ({ locale, variant }) => (
      <X.ProgressRing locale={locale} value={variant === "complete" ? 100 : 72}
        label={locale === "ar" ? "اكتمل" : "Done"} />
    )),
  extra("stepper", "خطوات", "Stepper",
    "خطوات تقدم أفقية أو عمودية بالحالة الحالية.",
    "Progress steps, horizontal or vertical, with the current step marked.",
    ["horizontal", "vertical"],
    usageOf("Stepper", '<Stepper orientation="{{variant}}" current={1} steps={steps} />', "extras"),
    [prop("orientation", '"horizontal" | "vertical"', "اتجاه الخطوات.", "Step direction.", '"horizontal"'), prop("current / steps", "number / {label, hint?}[]", "الخطوة الحالية وقائمة الخطوات.", "Current step and the step list.")],
    ({ locale, variant }) => (
      <X.Stepper orientation={variant as never} current={1} steps={[
        { label: locale === "ar" ? "البيانات" : "Details" },
        { label: locale === "ar" ? "الدفع" : "Payment" },
        { label: locale === "ar" ? "تأكيد" : "Confirm" },
      ]} />
    )),
  extra("avatar-stack", "مجموعة صور رمزية", "Avatar stack",
    "صور فريق متداخلة بعدد الزيادة، أو الكل ظاهر.",
    "Overlapping team avatars with an overflow count, or all shown.",
    ["overflow", "all-shown"],
    usageOf("AvatarStack", '<AvatarStack locale="ar" names={names} max={4} />', "extras"),
    [localeProp, prop("names", "string[]", "أسماء الفريق.", "Team names."), prop("max", "number", "أقصى عدد ظاهر قبل عدّاد الزيادة.", "Most shown before the overflow count.", "4")],
    ({ locale, variant }) => (
      <X.AvatarStack locale={locale}
        max={variant === "all-shown" ? 8 : 4}
        names={locale === "ar"
          ? ["منى عادل", "كريم سامي", "نور الدين", "سارة فتحي", "عمر خليل"]
          : ["Mona Adel", "Karim Samy", "Nour ElDin", "Sara Fathy", "Omar Khalil"]} />
    )),
  extra("empty-state", "حالة فراغ", "Empty state",
    "حالة فراغ بأربع رسائل: بريد فارغ، لا نتائج، خطأ، نجاح.",
    "An empty state in four messages: inbox, no results, error, success.",
    ["inbox", "search", "error", "success"],
    usageOf("EmptyState", '<EmptyState locale="ar" variant="{{variant}}" />', "extras"),
    [localeProp, prop("variant", '"inbox" | "search" | "error" | "success"', "رسالة الفراغ وأيقونتها.", "Empty message and icon.", '"inbox"'), prop("title / hint / action", "string / string / ReactNode", "تجاوز النصوص أو إضافة إجراء.", "Override copy or add an action.")],
    ({ locale, variant }) => <X.EmptyState locale={locale} variant={variant as never} />),
  extra("skeleton", "هيكل تحميل", "Skeleton",
    "هيكل تحميل بأربعة أشكال: سطور وبطاقة وجدول ومؤشر.",
    "Loading placeholders in four forms: lines, card, table and stat.",
    ["lines", "card", "table", "stat"],
    usageOf("Skeleton", '<Skeleton locale="ar" variant="{{variant}}" rows={4} />', "extras"),
    [localeProp, prop("variant", '"lines" | "card" | "table" | "stat"', "شكل الهيكل.", "Placeholder form.", '"lines"'), prop("rows", "number", "عدد السطور أو الصفوف.", "Line or row count.", "4")],
    ({ locale, variant }) => <X.Skeleton locale={locale} variant={variant as never} rows={4} />),
];

/* ------------------------------------------------------------------ */
/* Complete pages — data variants through real props                   */
/* ------------------------------------------------------------------ */

const page = (
  id: string,
  ar: string,
  en: string,
  features: Bilingual[],
  variants: string[],
  usage: string,
  props: CatalogPropDoc[],
  render: CatalogItem["render"],
): CatalogItem => ({
  id,
  categoryId: "pages",
  title: { ar, en },
  description: {
    ar: "صفحة كاملة مركبة من عناصر GridUI، جاهزة للنسخ والتوصيل ببياناتك. " + features.map((f) => f.ar).join(" · "),
    en: "A complete page composed from GridUI blocks, ready to copy and wire to your data. " + features.map((f) => f.en).join(" · "),
  },
  tags: [id, "page", ...variants],
  span: "full",
  featured: id === "page-dashboard",
  installCommand: "node ../grid-ui/bin/gridui.mjs add pages",
  usage,
  props,
  variants,
  render,
});

const pageItems: CatalogItem[] = [
  page("page-dashboard", "صفحة لوحة تحكم", "Dashboard page", [
    { ar: "مؤشرات مبيعات ورسم بياني بفترات", en: "Sales stats + range chart" },
    { ar: "أحدث الطلبات وحالاتها", en: "Latest orders with statuses" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ], ["with-data", "empty-data"],
    usageOf("DashboardPage", '<DashboardPage locale="ar" stats={stats} latestOrders={orders} />', "pages"),
    [localeProp, prop("stats / latestOrders / topProducts", "data props", "بياناتك — أو قوائم فارغة لحالة متجر جديد، زي نسخة «من غير بيانات».", "Your data — or empty lists for a brand-new store, as in the empty variant.")],
    ({ locale, variant }) =>
      variant === "empty-data" ? (
        <DashboardPage locale={locale}
          stats={{ revenueToday: 0, orders: 0, newCustomers: 0, conversion: 0 }}
          latestOrders={[]} topProducts={[]} />
      ) : (
        <DashboardPage locale={locale} />
      )),
  page("page-orders", "صفحة طلبات", "Orders page", [
    { ar: "بحث وفلاتر حالة للطلبات", en: "Order search + status filters" },
    { ar: "شحن الطلبات المدفوعة من القائمة", en: "Ship paid orders from the list" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ], ["with-data", "empty-data"],
    usageOf("OrdersPage", '<OrdersPage locale="ar" initialOrders={orders} />', "pages"),
    [localeProp, prop("initialOrders", "OrdersPageOrder[]", "طلباتك — أو قائمة فارغة لمتجر لسه بيبدأ.", "Your orders — or an empty list for a store just starting.")],
    ({ locale, variant }) => (
      <OrdersPage key={variant} locale={locale}
        initialOrders={variant === "empty-data" ? [] : undefined} />
    )),
  page("page-invoice", "صفحة فاتورة", "Invoice page", [
    { ar: "بنود قابلة للتعديل وخصم وضريبة", en: "Editable lines, discount + VAT" },
    { ar: "إجماليات حية وختم مدفوعة وطباعة", en: "Live totals, paid stamp, print" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ], ["with-discount", "no-discount"],
    usageOf("InvoicePage", '<InvoicePage locale="ar" initialDiscountPct={10} vatRate={0.14} />', "pages"),
    [localeProp, prop("initialDiscountPct / vatRate", "number / number", "نسبة الخصم والضريبة الابتدائية.", "Initial discount percent and VAT rate.")],
    ({ locale, variant }) => (
      <InvoicePage key={variant} locale={locale}
        initialDiscountPct={variant === "no-discount" ? 0 : 10}
        vatRate={variant === "no-discount" ? 0 : 0.14} />
    )),
  page("page-approvals", "صفحة موافقات", "Approvals page", [
    { ar: "قائمة موافقات بقرارات ورفض بسبب", en: "Approval queue, reject with reason" },
    { ar: "سجل قرارات وتواصل فوري", en: "Decision log + instant feedback" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ], ["with-data", "empty-data"],
    usageOf("ApprovalsPage", '<ApprovalsPage locale="ar" initialQueue={queue} />', "pages"),
    [localeProp, prop("initialQueue", "ApprovalItem[]", "طلبات الموافقة — أو قائمة فارغة لما مفيش حاجة مستنية.", "Approval requests — or an empty list when nothing waits.")],
    ({ locale, variant }) => (
      <ApprovalsPage key={variant} locale={locale}
        initialQueue={variant === "empty-data" ? [] : undefined} />
    )),
  page("page-settings", "صفحة إعدادات", "Settings page", [
    { ar: "تبويبات ملف وإشعارات وفوترة وأمان", en: "Profile, notifications, billing, security tabs" },
    { ar: "مفاتيح تبديل وحفظ مع تأكيد", en: "Toggles + save confirmation" },
    { ar: "بيانات اختيارية عبر الخصائص", en: "Optional data via props" },
  ], ["default-profile", "custom-profile"],
    usageOf("SettingsPage", '<SettingsPage locale="ar" initialProfile={profile} />', "pages"),
    [localeProp, prop("initialProfile", "SettingsProfile", "بيانات الملف الابتدائية — جرّب ملف مخصص من أشكال العرض.", "Initial profile data — try the custom profile variant.")],
    ({ locale, variant }) => (
      <SettingsPage key={variant} locale={locale}
        initialProfile={variant === "custom-profile"
          ? {
              name: locale === "ar" ? "منى عادل" : "Mona Adel",
              store: locale === "ar" ? "بوتيك منى" : "Mona Boutique",
              city: locale === "ar" ? "الإسكندرية" : "Alexandria",
            }
          : undefined} />
    )),
  page("page-login", "صفحة دخول", "Login page", [
    { ar: "تحقق بريد وكلمة سر وإظهار/إخفاء", en: "Email/password validation, show/hide" },
    { ar: "حالة نجاح وربط بـcallback", en: "Success state + login callback" },
    { ar: "عربي RTL وإنجليزي", en: "Arabic RTL + English" },
  ], ["default-brand", "custom-brand"],
    usageOf("LoginPage", '<LoginPage locale="ar" brandName="متجري" onLogin={login} />', "pages"),
    [localeProp, prop("brandName", "string", "اسم علامتك على الصفحة.", "Your brand name on the page."), prop("onLogin", "(email) => void", "نداء بعد دخول ناجح.", "Called after a successful login.")],
    ({ locale, variant }) => (
      <LoginPage locale={locale}
        brandName={variant === "custom-brand" ? (locale === "ar" ? "بوتيك منى" : "Mona Boutique") : undefined} />
    )),
];

export const catalog: Catalog = {
  categories: [
    { id: "primitives", label: { ar: "العناصر الأساسية", en: "Primitives" },
      description: { ar: "ابدأ من هنا: كل عنصر في صفحة لوحده وبأكتر من نسخة — أزرار وحقول ونوافذ وتنقل.", en: "Start here: every element on its own page with several variants — buttons, fields, dialogs and navigation." } },
    { id: "data", label: { ar: "بيانات وجداول", en: "Data" },
      description: { ar: "بلوكات متصلة: جداول وفلاتر واستيراد وتصدير.", en: "Connected blocks: tables, filters, import and export." } },
    { id: "forms", label: { ar: "نماذج وحقول", en: "Forms" } },
    { id: "workflow", label: { ar: "سير عمل", en: "Workflow" } },
    { id: "feedback", label: { ar: "تنبيهات وحالات", en: "Feedback" } },
    { id: "extras", label: { ar: "إضافات", en: "Extras" } },
    { id: "pages", label: { ar: "صفحات كاملة", en: "Full pages" },
      description: { ar: "صفحات مركبة من العناصر والبلوكات، جاهزة للتوصيل ببياناتك.", en: "Pages composed from primitives and blocks, ready to wire to your data." } },
  ],
  items: [...primitiveItems, ...coreItems, ...tableItems, ...appItems, ...extraItems, ...pageItems],
  // Registry block files (ui-primitives, table-suite and app-suite are
  // each one file with many components inside) + extra components +
  // complete pages. Catalog items are ungrouped, so they outnumber
  // registry files; the hero total stays blocks, not items.
  counts: { core: GRIDUI_BLOCKS.length, extras: extraItems.length, pages: pageItems.length },
};
