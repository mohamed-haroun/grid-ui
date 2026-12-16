import { useState, type ReactNode } from "react";
import { variantLabel, type Bilingual, type Catalog, type CatalogItem, type Locale } from "./types";
import {
  ResourceTable, FilterBar, SavedViews, BulkActions, RowDrawer, ResourceForm,
  AsyncSelect, DateRange, MoneyField, PhoneField, ErrorSummaryDemo, ConfirmAction,
  ApprovalCard, ActivityTimeline, StatusBadgeShowcase, ExportMenu, GRIDUI_BLOCKS,
  OrdersTable, EmployeesTable, ProductsTable, FinanceTable, EditableTable, TreeTable,
  RegisterForm, LoginForm, MultiStepForm, UploadForm, PaymentForm, SettingsForm, DashboardOverview, ReportsOverview, SettingsOverview,
  ApprovalQueue, PermissionGate, PermissionMatrix, ImportWizard, SettingsBilling,
  DashboardPage, OrdersPage, InvoicePage, ApprovalsPage, SettingsPage, LoginPage,
} from "../registry/gridui";
import * as X from "../registry/gridui/extras";
import {
  Alert, AlertDescription, AlertTitle, AspectRatio, Avatar, Badge, Breadcrumb,
  BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage,
  BreadcrumbSeparator, Button, Card, Carousel, CarouselItem, Checkbox,
  Collapsible, CollapsibleContent, CollapsibleTrigger, Dialog, DialogClose,
  DialogContent, DialogTrigger, DropdownMenu, DropdownMenuCheckboxItem,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, GuiRoot,
  IconButton, Input, InputOTP, Label, PaginationBar, Popover, PopoverClose,
  PopoverContent, PopoverTrigger, ProgressBar, RadioGroup, RadioGroupItem,
  ScrollArea, Select, Separator, Sheet, SheetClose, SheetContent, SheetTrigger,
  Slider, Switch, Table, TableBody, TableCell, TableHead, TableHeader,
  TableRow, Textarea, ToastStack, Toggle, ToggleGroup, ToggleGroupItem,
  Tooltip, useToasts,
} from "../registry/gridui";
import { AlignCenter, AlignLeft, AlignRight, Bell, Bold, Italic, Plus, Search, Settings, Trash2, Underline } from "lucide-react";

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


/* ------------------------------------------------------------------ */
/* UI primitives — the first catalog section. Grouped cards: each one  */
/* is a live, working preview of a family, with the install command,   */
/* usage and props for the components inside it.                       */
/* ------------------------------------------------------------------ */

function PrimActions({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  return (
    <GuiRoot lang={locale}>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button><Plus size={16} aria-hidden />{ar ? "طلب جديد" : "New order"}</Button>
          <Button variant="soft">{ar ? "تصدير" : "Export"}</Button>
          <Button variant="ghost">{ar ? "إلغاء" : "Cancel"}</Button>
          <Button variant="danger-soft"><Trash2 size={15} aria-hidden />{ar ? "حذف" : "Delete"}</Button>
          <Button loading>{ar ? "بيحفظ" : "Saving"}</Button>
          <IconButton label={ar ? "الإشعارات" : "Notifications"}><Bell size={18} aria-hidden /></IconButton>
          <IconButton label={ar ? "الإعدادات" : "Settings"}><Settings size={18} aria-hidden /></IconButton>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{ar ? "جديد" : "New"}</Badge>
          <Badge variant="success" dot>{ar ? "مدفوع" : "Paid"}</Badge>
          <Badge variant="warning" dot>{ar ? "قيد المراجعة" : "In review"}</Badge>
          <Badge variant="danger">{ar ? "متأخر" : "Overdue"}</Badge>
          <Badge variant="info">{ar ? "شحن" : "Shipping"}</Badge>
          <Badge variant="outline">{ar ? "مسودة" : "Draft"}</Badge>
          <Avatar name={ar ? "منى عادل" : "Mona Adel"} />
          <Avatar name={ar ? "كريم سامي" : "Karim Samy"} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Toggle aria-label={ar ? "عريض" : "Bold"}><Bold size={15} aria-hidden />{ar ? "عريض" : "Bold"}</Toggle>
          <ToggleGroup type="multiple" label={ar ? "تنسيق" : "Formatting"} defaultValue={["italic"]}>
            <ToggleGroupItem value="bold" aria-label={ar ? "عريض" : "Bold"}><Bold size={15} aria-hidden /></ToggleGroupItem>
            <ToggleGroupItem value="italic" aria-label={ar ? "مائل" : "Italic"}><Italic size={15} aria-hidden /></ToggleGroupItem>
            <ToggleGroupItem value="underline" aria-label={ar ? "تحته خط" : "Underline"}><Underline size={15} aria-hidden /></ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup label={ar ? "محاذاة" : "Alignment"} defaultValue="start">
            <ToggleGroupItem value="start" aria-label={ar ? "بداية" : "Start"}><AlignRight size={15} aria-hidden /></ToggleGroupItem>
            <ToggleGroupItem value="center" aria-label={ar ? "وسط" : "Center"}><AlignCenter size={15} aria-hidden /></ToggleGroupItem>
            <ToggleGroupItem value="end" aria-label={ar ? "نهاية" : "End"}><AlignLeft size={15} aria-hidden /></ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
    </GuiRoot>
  );
}

function PrimForms({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [notify, setNotify] = useState(true);
  const [otp, setOtp] = useState("");
  return (
    <GuiRoot lang={locale}>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid content-start gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="prim-email" required>{ar ? "البريد الإلكتروني" : "Email"}</Label>
            <Input id="prim-email" type="email" placeholder="name@company.com" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="prim-branch">{ar ? "الفرع" : "Branch"}</Label>
            <Select id="prim-branch" defaultValue="cairo">
              <option value="cairo">{ar ? "القاهرة" : "Cairo"}</option>
              <option value="giza">{ar ? "الجيزة" : "Giza"}</option>
              <option value="alex">{ar ? "الإسكندرية" : "Alexandria"}</option>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="prim-notes">{ar ? "ملحوظات" : "Notes"}</Label>
            <Textarea id="prim-notes" rows={2} placeholder={ar ? "اكتب ملحوظة للفريق…" : "Write a note for the team…"} />
          </div>
          <Checkbox label={ar ? "أوافق على الشروط" : "I agree to the terms"} defaultChecked />
          <Switch checked={notify} onChange={setNotify}
            label={ar ? "إشعارات واتساب للعميل" : "WhatsApp notifications for the customer"} />
        </div>
        <div className="grid content-start gap-5">
          <div>
            <p className="mb-1 text-sm font-bold">{ar ? "طريقة التوصيل" : "Delivery method"}</p>
            <RadioGroup label={ar ? "طريقة التوصيل" : "Delivery method"} defaultValue="courier">
              <RadioGroupItem value="courier" label={ar ? "مندوب" : "Courier"}
                hint={ar ? "يوصل خلال يومين" : "Arrives within two days"} />
              <RadioGroupItem value="pickup" label={ar ? "استلام من الفرع" : "Branch pickup"} />
              <RadioGroupItem value="express" label={ar ? "سريع" : "Express"}
                hint={ar ? "في نفس اليوم داخل القاهرة" : "Same day inside Cairo"} />
            </RadioGroup>
          </div>
          <Slider lang={locale} label={ar ? "أقصى سعر" : "Max price"} defaultValue={4500}
            min={0} max={10000} step={100} showValue
            formatValue={(v) => ar ? `${v.toLocaleString("en-US")} ج.م` : `EGP ${v.toLocaleString("en-US")}`} />
          <Slider lang={locale} label={ar ? "نطاق السعر" : "Price range"} defaultValue={[1000, 6000]}
            min={0} max={10000} step={100} showValue
            formatValue={(v) => ar ? `${v.toLocaleString("en-US")} ج.م` : `EGP ${v.toLocaleString("en-US")}`} />
          <div className="grid gap-1.5">
            <Label>{ar ? "رمز التحقق" : "Verification code"}</Label>
            <InputOTP lang={locale} length={6} value={otp} onChange={setOtp} />
            <p className="text-[13px] gui-muted" aria-live="polite">
              {otp.length === 6
                ? (ar ? "الرمز كامل — جاهز للتحقق." : "Code complete — ready to verify.")
                : (ar ? "الصق الرمز أو اكتبه رقمًا رقمًا." : "Paste the code or type it digit by digit.")}
            </p>
          </div>
        </div>
      </div>
    </GuiRoot>
  );
}

function PrimFeedback({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const toasts = useToasts();
  const [showAlert, setShowAlert] = useState(true);
  return (
    <GuiRoot lang={locale}>
      <div className="grid gap-3">
        {showAlert && (
          <Alert variant="warning" lang={locale} onClose={() => setShowAlert(false)}>
            <AlertTitle>{ar ? "المخزون قرب يخلص" : "Stock is running low"}</AlertTitle>
            <AlertDescription>
              {ar ? "٣ منتجات تحت حد التنبيه في فرع القاهرة." : "3 products are below the alert level in the Cairo branch."}
            </AlertDescription>
          </Alert>
        )}
        <Alert variant="success" lang={locale}>
          <AlertTitle>{ar ? "اتحفظت التعديلات" : "Changes saved"}</AlertTitle>
          <AlertDescription>{ar ? "كل الأسعار الجديدة بقت ظاهرة في المتجر." : "The new prices are now live in the store."}</AlertDescription>
        </Alert>
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-44 flex-1">
            <p className="mb-1.5 text-sm font-bold">{ar ? "هدف مبيعات الشهر" : "Monthly sales goal"}</p>
            <ProgressBar value={72} label={ar ? "هدف مبيعات الشهر" : "Monthly sales goal"} />
          </div>
          <Button variant="soft" onClick={() => toasts.push({
            title: ar ? "اتنسخ الرابط" : "Link copied",
            hint: ar ? "شاركه مع العميل على واتساب." : "Share it with the customer on WhatsApp.",
            action: { label: ar ? "تراجع" : "Undo", onClick: () => {} },
          })}>
            {ar ? "جرّب التنبيه" : "Try a toast"}
          </Button>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold">{ar ? "هيكل التحميل" : "Skeleton"}</p>
          <X.Skeleton locale={locale} variant="lines" rows={3} />
        </div>
        <ToastStack toasts={toasts.toasts} onDismiss={toasts.dismiss}
          onPause={toasts.pause} onResume={toasts.resume} lang={locale} />
      </div>
    </GuiRoot>
  );
}

function PrimOverlays({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [checked, setChecked] = useState(true);
  return (
    <GuiRoot lang={locale}>
      <div className="flex flex-wrap items-center gap-2.5">
        <Dialog>
          <DialogTrigger><Button>{ar ? "افتح Dialog" : "Open Dialog"}</Button></DialogTrigger>
          <DialogContent lang={locale}
            title={ar ? "تأكيد حذف المنتج؟" : "Delete this product?"}
            description={ar ? "هيتشال من المتجر فورًا، وتقدر ترجّعه من سلة المحذوفات خلال ٣٠ يوم." : "It leaves the store immediately; you can restore it from trash within 30 days."}>
            <div className="flex flex-wrap gap-2">
              <DialogClose className="gui-btn gui-btn-danger">{ar ? "أيوه، احذف" : "Yes, delete"}</DialogClose>
              <DialogClose className="gui-btn gui-btn-ghost">{ar ? "لأ، خليه" : "Keep it"}</DialogClose>
            </div>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger><Button variant="soft">{ar ? "افتح Sheet" : "Open Sheet"}</Button></SheetTrigger>
          <SheetContent lang={locale} title={ar ? "تفاصيل الطلب #1042" : "Order #1042 details"}
            description={ar ? "منى عادل — القاهرة، مدينة نصر" : "Mona Adel — Cairo, Nasr City"}>
            <div className="grid gap-3 text-sm">
              <p className="flex justify-between"><span className="gui-muted">{ar ? "الحالة" : "Status"}</span><Badge variant="info" dot>{ar ? "في الطريق" : "On its way"}</Badge></p>
              <p className="flex justify-between"><span className="gui-muted">{ar ? "الإجمالي" : "Total"}</span><strong>1,240 {ar ? "ج.م" : "EGP"}</strong></p>
              <Separator label={ar ? "إجراءات" : "Actions"} />
              <SheetClose className="gui-btn gui-btn-primary">{ar ? "تم التوصيل" : "Mark delivered"}</SheetClose>
            </div>
          </SheetContent>
        </Sheet>
        <DropdownMenu label={ar ? "إجراءات" : "Actions"}
          trigger={<Button variant="ghost">{ar ? "قائمة إجراءات" : "Actions menu"}</Button>}>
          {(close) => (
            <>
              <DropdownMenuLabel>{ar ? "الطلب" : "Order"}</DropdownMenuLabel>
              <DropdownMenuItem onClick={close}>{ar ? "عرض التفاصيل" : "View details"}</DropdownMenuItem>
              <DropdownMenuItem onClick={close}>{ar ? "طباعة الفاتورة" : "Print invoice"}</DropdownMenuItem>
              <DropdownMenuCheckboxItem checked={checked}
                onClick={() => setChecked((v) => !v)}>
                {ar ? "إشعار العميل" : "Notify customer"}
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem danger onClick={close}>{ar ? "إلغاء الطلب" : "Cancel order"}</DropdownMenuItem>
            </>
          )}
        </DropdownMenu>
        <Popover>
          <PopoverTrigger><Button variant="ghost">{ar ? "Popover" : "Popover"}</Button></PopoverTrigger>
          <PopoverContent label={ar ? "فلتر سريع" : "Quick filter"}>
            <p className="text-sm font-extrabold">{ar ? "فلتر سريع" : "Quick filter"}</p>
            <p className="mt-1 text-sm leading-relaxed gui-muted">
              {ar ? "اعرض الطلبات المدفوعة بس، أو اقفل وكمّل تصفح." : "Show paid orders only, or close and keep browsing."}
            </p>
            <div className="mt-3 flex gap-2">
              <PopoverClose className="gui-btn gui-btn-primary gui-btn-sm">{ar ? "طبّق" : "Apply"}</PopoverClose>
              <PopoverClose className="gui-btn gui-btn-ghost gui-btn-sm">{ar ? "إلغاء" : "Cancel"}</PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
        <Tooltip content={ar ? "بيتصدّر CSV بعناوين عربي سليمة" : "Exports CSV with clean Arabic headers"}>
          <Button variant="quiet"><Search size={15} aria-hidden />{ar ? "مرّر أو ركّز هنا" : "Hover or focus me"}</Button>
        </Tooltip>
      </div>
      <p className="mt-3 text-sm leading-relaxed gui-muted">
        {ar
          ? "كلها بالكيبورد: Tab للتنقل، الأسهم في القوائم، وEsc للإغلاق مع رجوع التركيز لزرار الفتح."
          : "All keyboard-ready: Tab to move, arrows in menus, Esc to close with focus returned to the trigger."}
      </p>
    </GuiRoot>
  );
}

function PrimNavigation({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [page, setPage] = useState(4);
  return (
    <GuiRoot lang={locale}>
      <div className="grid gap-5">
        <Breadcrumb lang={locale}>
          <BreadcrumbItem><BreadcrumbLink href="#/catalog">{ar ? "الرئيسية" : "Home"}</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator lang={locale} />
          <BreadcrumbItem><BreadcrumbLink href="#/catalog">{ar ? "الطلبات" : "Orders"}</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator lang={locale} />
          <BreadcrumbItem><BreadcrumbEllipsis lang={locale} /></BreadcrumbItem>
          <BreadcrumbSeparator lang={locale} />
          <BreadcrumbItem><BreadcrumbPage>{ar ? "طلب #1042" : "Order #1042"}</BreadcrumbPage></BreadcrumbItem>
        </Breadcrumb>
        <PaginationBar lang={locale} page={page} totalPages={12} onPageChange={setPage}
          summary={ar ? `صفحة ${page} من 12` : `Page ${page} of 12`} />
        <X.Tabs locale={locale} tabs={[
          { id: "overview", label: ar ? "نظرة عامة" : "Overview", content: <p className="text-sm gui-muted">{ar ? "ملخص سريع لحالة الطلبات اليوم." : "A quick summary of today's orders."}</p> },
          { id: "activity", label: ar ? "النشاط" : "Activity", badge: 3, content: <p className="text-sm gui-muted">{ar ? "آخر نشاط في الحساب." : "Recent account activity."}</p> },
        ]} />
        <div className="grid gap-4 md:grid-cols-2">
          <X.Accordion items={[
            { title: ar ? "إزاي أثبّت مكوّن؟" : "How do I install a component?", body: "node ../grid-ui/bin/gridui.mjs add ui-primitives" },
            { title: ar ? "الكود ملكي؟" : "Do I own the code?", body: ar ? "أيوه، بيتنسخ في مشروعك بترخيص MIT." : "Yes — it copies into your project under MIT." },
          ]} />
          <Collapsible defaultOpen>
            <CollapsibleTrigger>{ar ? "تفاصيل الشحن" : "Shipping details"}</CollapsibleTrigger>
            <CollapsibleContent>
              <p className="px-2 pb-2 text-sm leading-relaxed gui-muted">
                {ar ? "الشحن داخل القاهرة والجيزة في نفس اليوم، وباقي المحافظات خلال يومين لثلاثة." : "Same-day shipping in Cairo and Giza; other governorates within two to three days."}
              </p>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>
    </GuiRoot>
  );
}

function PrimData({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const rows = ar
    ? [["منى عادل", "مدفوع", 1240], ["كريم سامي", "قيد المراجعة", 860], ["سارة فتحي", "في الطريق", 2310]] as const
    : [["Mona Adel", "Paid", 1240], ["Karim Samy", "In review", 860], ["Sara Fathy", "On its way", 2310]] as const;
  const slides = ar
    ? ["خصم نهاية الأسبوع", "منتجات جديدة وصلت", "شحن سريع للقاهرة"]
    : ["Weekend sale", "New products just landed", "Fast Cairo shipping"];
  return (
    <GuiRoot lang={locale}>
      <div className="grid gap-5">
        <Table caption={ar ? "أحدث الطلبات — جدول أساسي من عناصر Table" : "Latest orders — a plain table from the Table primitives"}>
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
        </Table>
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <p className="mb-2 text-sm font-bold">AspectRatio 16/9</p>
            <AspectRatio ratio={16 / 9}>
              <div className="grid h-full place-items-center text-sm font-extrabold"
                style={{ background: "linear-gradient(135deg,var(--gui-brand-soft),var(--gui-accent-soft))", color: "var(--gui-brand-strong)" }}>
                {ar ? "صورة منتج" : "Product image"}
              </div>
            </AspectRatio>
          </div>
          <div>
            <p className="mb-2 text-sm font-bold">ScrollArea</p>
            <ScrollArea lang={locale} maxHeight="7.5rem" label={ar ? "قائمة محافظات" : "Governorates list"}
              style={{ border: "1px solid var(--gui-line)", background: "var(--gui-surface)" }}>
              <ul className="grid gap-1 p-2 text-sm">
                {(ar ? ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط", "الزقازيق", "الإسماعيلية"]
                  : ["Cairo", "Giza", "Alexandria", "Mansoura", "Tanta", "Assiut", "Zagazig", "Ismailia"])
                  .map((city) => <li key={city} className="px-2 py-1.5 font-semibold">{city}</li>)}
              </ul>
            </ScrollArea>
          </div>
          <div>
            <p className="mb-2 text-sm font-bold">Carousel</p>
            <Carousel lang={locale} loop label={ar ? "عروض المتجر" : "Store offers"}>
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
        </div>
        <Separator label={ar ? "فاصل بعنوان" : "Separator with a label"} />
      </div>
    </GuiRoot>
  );
}

function PrimCalendarCommand({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="max-w-md"><X.Calendar locale={locale} /></div>
      <div>
        <p className="mb-2 text-sm font-bold">{ar ? "لوحة أوامر ⌘K" : "Command palette ⌘K"}</p>
        <X.CommandPalette locale={locale} commands={[
          { id: "1", label: ar ? "طلب جديد" : "New order", run: () => {} },
          { id: "2", label: ar ? "تصدير الطلبات" : "Export orders", run: () => {} },
          { id: "3", label: ar ? "إضافة منتج" : "Add product", run: () => {} },
        ]} />
        <Card className="mt-4">
          <div className="px-5 py-4">
            <p className="text-sm font-extrabold">{ar ? "بطاقة بسيطة" : "A plain card"}</p>
            <p className="mt-1 text-sm leading-relaxed gui-muted">
              {ar ? "Card وAvatar وProgressBar من ملف primitives الأساسي، بنفس الثيم." : "Card, Avatar and ProgressBar from the primitives foundation, same theme."}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

const primProp = (name: string, type: string, ar: string, en: string, def?: string) => ({
  name, type, default: def, description: { ar, en },
});

const primitiveItems: CatalogItem[] = [
  {
    id: "prim-actions", categoryId: "primitives", featured: true, span: "full",
    title: { ar: "أزرار وشارات وتبديل", en: "Buttons, badges & toggles" },
    description: {
      ar: "Button وIconButton وBadge وToggle وToggleGroup وAvatar — أول حاجة هتلمسها في أي شاشة، بحالات تحميل وضغط واضحة.",
      en: "Button, IconButton, Badge, Toggle, ToggleGroup and Avatar — the first things you touch on any screen, with clear loading and pressed states.",
    },
    tags: ["button", "badge", "toggle", "toggle-group", "avatar", "icon-button"],
    installCommand: "node ../grid-ui/bin/gridui.mjs add ui-primitives",
    usage: [
      'import { Button } from "@/components/gridui/primitives";',
      'import { Badge, Toggle, ToggleGroup, ToggleGroupItem } from "@/components/gridui/ui-primitives";',
      "",
      "export default function Example() {",
      '  return <Button>طلب جديد</Button>;',
      "}",
    ].join("\n"),
    props: [
      primProp("variant", '"primary" | "soft" | "ghost" | "danger" | …', "شكل الزر حسب أهمية الإجراء.", "Button emphasis by action importance.", '"primary"'),
      primProp("loading", "boolean", "حالة تحميل من غير ما التركيز يضيع.", "Loading state that keeps focus.", "false"),
      primProp("pressed / onPressedChange", "boolean / (v) => void", "Toggle متحكَّم فيه أو defaultPressed.", "Controlled Toggle, or defaultPressed."),
      primProp("type (ToggleGroup)", '"single" | "multiple"', "اختيار واحد أو أكتر من اختيار.", "One choice or many.", '"single"'),
    ],
    variants: ["primary", "soft", "ghost", "danger-soft"],
    render: ({ locale }) => <PrimActions locale={locale} />,
  },
  {
    id: "prim-forms", categoryId: "primitives", featured: true, span: "full",
    title: { ar: "حقول وراديو وسلايدر ورمز تحقق", en: "Fields, radio, slider & OTP" },
    description: {
      ar: "Label وInput وSelect وTextarea وCheckbox وSwitch وRadioGroup وSlider بنطاق وInputOTP بلصق وتنقل كيبورد.",
      en: "Label, Input, Select, Textarea, Checkbox, Switch, RadioGroup, a range Slider and InputOTP with paste and keyboard flow.",
    },
    tags: ["input", "select", "label", "checkbox", "switch", "radio-group", "slider", "input-otp", "textarea"],
    installCommand: "node ../grid-ui/bin/gridui.mjs add ui-primitives",
    usage: [
      'import { Input } from "@/components/gridui/primitives";',
      'import { Label, RadioGroup, RadioGroupItem, Slider, InputOTP } from "@/components/gridui/ui-primitives";',
      "",
      "export default function Example() {",
      '  return (<div><Label htmlFor="email">البريد</Label><Input id="email" type="email" /></div>);',
      "}",
    ].join("\n"),
    props: [
      primProp("value / defaultValue / onValueChange", "string | number | number[]", "نفس نمط التحكم في RadioGroup وSlider وInputOTP.", "The same controlled pattern across RadioGroup, Slider and InputOTP."),
      primProp("min / max / step (Slider)", "number", "حدود السلايدر وخطوته؛ الأسهم وPageUp/Down وHome/End شغالة.", "Slider bounds and step; arrows, PageUp/Down and Home/End work."),
      primProp("length / onComplete (InputOTP)", "number / (code) => void", "عدد الخانات، ونداء لما الرمز يكتمل.", "Slot count, and a call when the code completes.", "6"),
    ],
    render: ({ locale }) => <PrimForms locale={locale} />,
  },
  {
    id: "prim-overlays", categoryId: "primitives", featured: true, span: "full",
    title: { ar: "نوافذ وقوائم وتلميحات", en: "Dialogs, menus & tooltips" },
    description: {
      ar: "Dialog وSheet وDropdownMenu بالأسماء المألوفة، وPopover وTooltip — تركيز محبوس في النوافذ، Esc للإغلاق، ورجوع التركيز دايمًا.",
      en: "Dialog, Sheet and DropdownMenu under the familiar names, plus Popover and Tooltip — trapped focus in dialogs, Esc to close, focus always returned.",
    },
    tags: ["dialog", "sheet", "drawer", "dropdown-menu", "dropdown", "popover", "tooltip", "modal"],
    installCommand: "node ../grid-ui/bin/gridui.mjs add ui-primitives",
    usage: [
      'import { Button } from "@/components/gridui/primitives";',
      'import { Dialog, DialogTrigger, DialogContent, DialogClose } from "@/components/gridui/ui-primitives";',
      "",
      "export default function Example() {",
      "  return (",
      "    <Dialog>",
      "      <DialogTrigger><Button>احذف</Button></DialogTrigger>",
      '      <DialogContent title="متأكد؟"><DialogClose>أيوه</DialogClose></DialogContent>',
      "    </Dialog>",
      "  );",
      "}",
    ].join("\n"),
    props: [
      primProp("open / onOpenChange", "boolean / (open) => void", "تحكم كامل، أو defaultOpen من غير تحكم.", "Full control, or defaultOpen uncontrolled."),
      primProp("side (Sheet)", '"start" | "end"', "جهة منطقية: end يعني شمال في RTL ويمين في LTR.", "Logical side: end is left in RTL, right in LTR.", '"end"'),
      primProp("trigger (DropdownMenu)", "ReactNode", "الزرار اللي بيفتح القائمة — Prop مش مكوّن منفصل.", "The opening button — a prop, not a separate component."),
    ],
    docs: { notes: [{
      ar: "الأسماء مألوفة لكن الـAPI بتاعة GridUI وموثقة هنا — مش نسخة مطابقة من أي مكتبة تانية، فراجع الـprops وانت بتنقل.",
      en: "Familiar names, GridUI's own documented API — not an identical copy of any other library, so check the props while migrating.",
    }] },
    render: ({ locale }) => <PrimOverlays locale={locale} />,
  },
  {
    id: "prim-feedback", categoryId: "primitives", span: "full",
    title: { ar: "تنبيهات وتقدم وهيكل تحميل", en: "Alerts, progress & skeleton" },
    description: {
      ar: "Alert بدرجاته وزر إغلاق، وProgressBar، وToast بتراجع، وSkeleton أثناء التحميل.",
      en: "Alert in every tone with a dismiss button, ProgressBar, an undo Toast, and Skeleton while loading.",
    },
    tags: ["alert", "progress", "toast", "skeleton", "feedback"],
    installCommand: "node ../grid-ui/bin/gridui.mjs add ui-primitives",
    usage: [
      'import { Alert, AlertTitle, AlertDescription } from "@/components/gridui/ui-primitives";',
      "",
      "export default function Example() {",
      '  return (<Alert variant="warning"><AlertTitle>المخزون قرب يخلص</AlertTitle></Alert>);',
      "}",
    ].join("\n"),
    props: [
      primProp("variant (Alert)", '"default" | "success" | "warning" | "danger" | "info"', "درجة التنبيه ولونه ودوره لقارئ الشاشة.", "Alert tone, colour and screen-reader role.", '"default"'),
      primProp("onClose (Alert)", "() => void", "يظهر زر إغلاق؛ الإزالة مسؤوليتك.", "Shows a dismiss button; removal is yours."),
      primProp("value (ProgressBar)", "number", "نسبة ٠–١٠٠ مع aria-valuenow.", "0–100 percent with aria-valuenow."),
    ],
    render: ({ locale }) => <PrimFeedback locale={locale} />,
  },
  {
    id: "prim-navigation", categoryId: "primitives", span: "full",
    title: { ar: "مسار تنقل وصفحات وتبويبات", en: "Breadcrumb, pagination & tabs" },
    description: {
      ar: "Breadcrumb وPaginationBar بفجوات ذكية، وTabs وAccordion وCollapsible للتنقل جوه الصفحة.",
      en: "Breadcrumb, PaginationBar with smart gaps, and Tabs, Accordion and Collapsible for in-page navigation.",
    },
    tags: ["breadcrumb", "pagination", "tabs", "accordion", "collapsible"],
    installCommand: "node ../grid-ui/bin/gridui.mjs add ui-primitives",
    usage: [
      'import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, PaginationBar } from "@/components/gridui/ui-primitives";',
      "",
      "export default function Example() {",
      '  return <PaginationBar page={4} totalPages={12} onPageChange={() => {}} />;',
      "}",
    ].join("\n"),
    props: [
      primProp("page / totalPages / onPageChange", "number / number / (p) => void", "حالة الصفحات عندك، والشريط بيرسم الفجوات.", "You own page state; the bar draws the gaps."),
      primProp("open / onOpenChange (Collapsible)", "boolean / (open) => void", "طيّ متحكَّم فيه أو defaultOpen.", "Controlled collapse, or defaultOpen."),
    ],
    render: ({ locale }) => <PrimNavigation locale={locale} />,
  },
  {
    id: "prim-data", categoryId: "primitives", span: "full",
    title: { ar: "جدول أساسي وكاروسيل وتمرير", en: "Table primitives, carousel & scroll" },
    description: {
      ar: "عناصر Table لتركيب جدولك، وAspectRatio للصور، وScrollArea، وCarousel بأسهم ونقاط وسحب، وSeparator.",
      en: "Table primitives to compose your own grid, AspectRatio for media, ScrollArea, a Carousel with arrows, dots and swipe, and Separator.",
    },
    tags: ["table", "aspect-ratio", "scroll-area", "carousel", "separator"],
    installCommand: "node ../grid-ui/bin/gridui.mjs add ui-primitives",
    usage: [
      'import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/gridui/ui-primitives";',
      "",
      "export default function Example() {",
      "  return (<Table><TableHeader><TableRow><TableHead>العميل</TableHead></TableRow></TableHeader></Table>);",
      "}",
    ].join("\n"),
    props: [
      primProp("numeric (TableHead/Cell)", "boolean", "محاذاة نهاية وأرقام ثابتة العرض.", "End alignment with tabular numerals."),
      primProp("ratio (AspectRatio)", "number", "العرض على الارتفاع، زي 16/9.", "Width over height, e.g. 16/9.", "16/9"),
      primProp("index / loop / autoPlayMs (Carousel)", "number / boolean / number", "التشغيل التلقائي مقفول افتراضيًا وبيحترم تقليل الحركة.", "Autoplay is off by default and respects reduced motion."),
    ],
    render: ({ locale }) => <PrimData locale={locale} />,
  },
  {
    id: "prim-calendar-command", categoryId: "primitives", span: "full",
    title: { ar: "تقويم ولوحة أوامر وبطاقة", en: "Calendar, command palette & card" },
    description: {
      ar: "Calendar بأحداث، وCommandPalette ببحث ⌘K، وCard — من ملفات extras وprimitives بنفس الثيم والاتجاه.",
      en: "Calendar with events, a ⌘K CommandPalette, and Card — from the extras and primitives files, same theme and direction.",
    },
    tags: ["calendar", "command", "command-palette", "card"],
    installCommand: "node ../grid-ui/bin/gridui.mjs add extras",
    usage: [
      'import { Calendar, CommandPalette } from "@/components/gridui/extras";',
      'import { Card } from "@/components/gridui/primitives";',
      "",
      "export default function Example() {",
      '  return <Calendar locale="ar" />;',
      "}",
    ].join("\n"),
    props: [
      primProp("value / onChange (Calendar)", "Date / (d) => void", "اليوم المختار ونداء عند التغيير.", "Selected day and its change call."),
      primProp("commands (CommandPalette)", "CommandItem[]", "أوامر بعنوان ومجموعة ودالة تنفيذ.", "Commands with label, group and run function."),
    ],
    render: ({ locale }) => <PrimCalendarCommand locale={locale} />,
  },
];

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
  "approval-queue": (l) => <ApprovalQueue lang={l} />,
  "permission-gate": (l) => (<div className="grid gap-5"><PermissionGate lang={l} /><PermissionMatrix lang={l} /></div>),
  "import-wizard": (l) => <ImportWizard lang={l} />,
  "settings-billing": (l) => <SettingsBilling lang={l} />,
  "activity-timeline": (l) => <ActivityTimeline lang={l} />,
  "status-badge": (l) => <StatusBadgeShowcase lang={l} />,
  "export-menu": (l) => <Variants locale={l} options={["menu", "panel"]}>{(v) => <div className="max-w-lg"><ExportMenu lang={l} variant={v as never} /></div>}</Variants>,
};

const catId: Record<string, string> = { Primitives: "primitives", Data: "data", Forms: "forms", Workflow: "workflow", Feedback: "feedback", Pages: "pages" };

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
  tags: [id],
  span: "full",
  featured: id === "table-orders" || id === "table-products",
  installCommand: "node ../grid-ui/bin/gridui.mjs add table-suite",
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

const appItem = (id:string, ar:string,en:string,dAr:string,dEn:string,comp:string,cat:string,render:CatalogItem["render"]):CatalogItem=>({id,categoryId:cat,title:{ar,en},description:{ar:dAr,en:dEn},tags:[id],span:"full",featured:["form-register","dashboard-overview","reports-overview"].includes(id),installCommand:"node ../grid-ui/bin/gridui.mjs add app-suite",usage:`import { ${comp} } from "@/components/gridui/app-suite";\n\nexport default function Example(){ return <${comp} lang="ar" />; }`,props:[{name:"lang",type:'"ar" | "en"',default:'"ar"',description:{ar:"لغة الواجهة واتجاهها.",en:"UI language and direction."}},{name:"state",type:'"ready"|"loading"|"empty"|"error"|"success"',default:'"ready"',description:{ar:"حالة العرض.",en:"Display state."}},{name:"onSubmit / callbacks",type:"callbacks",description:{ar:"ربط الإجراءات بالباك إند.",en:"Wire actions to your backend."}}],render});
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
const coreItems: CatalogItem[] = GRIDUI_BLOCKS.filter((b) => b.name !== "table-suite" && b.name !== "app-suite" && b.name !== "ui-primitives").map((b) => ({
  id: b.name,
  categoryId: catId[b.category] ?? "data",
  title: b.title,
  description: b.description,
  tags: [b.name, ...b.variants],
  span: ["resource-table", "filter-bar", "bulk-actions", "resource-form", "approval-card", "activity-timeline", "status-badge"].includes(b.name) ? "full" : "half",
  featured: ["resource-table", "resource-form", "import-wizard"].includes(b.name),
  installCommand: `node ../grid-ui/bin/gridui.mjs add ${b.name}`,
  render: ({ locale }) => coreRender[b.name]?.(locale) ?? null,
}));

const extra = (id: string, ar: string, en: string, dAr: string, dEn: string, render: CatalogItem["render"], span: CatalogItem["span"] = "half", featured = false): CatalogItem => ({
  id, categoryId: "extras", title: { ar, en }, description: { ar: dAr, en: dEn },
  tags: [id], span, featured, installCommand: "node ../grid-ui/bin/gridui.mjs add extras", render,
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
      <X.Accordion items={[{ title: locale === "ar" ? "إزاي أثبّت؟" : "How do I install?", body: "node ../grid-ui/bin/gridui.mjs add resource-table" }, { title: locale === "ar" ? "الكود ملكي؟" : "Do I own the code?", body: locale === "ar" ? "أيوه، بيتنسخ في مشروعك." : "Yes, it is copied into your project." }]} />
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
  extra("pricing", "أسعار", "Pricing", "كارت أسعار بتبديل شهري وسنوي لخطط تطبيقك.", "Pricing card with a monthly/yearly toggle for your app's plans.", ({ locale }) => (
    <div>
      <p className="r-md mb-3 border border-gold/50 bg-gold-soft/60 px-3.5 py-2.5 text-sm font-bold leading-relaxed">
        {locale === "ar" ? "الأرقام اللي تحت مثال لشكل كارت الأسعار في تطبيقك — بدّلها بخططك وأسعارك." : "The numbers below illustrate a pricing card for your app — swap in your own plans and prices."}
      </p>
      <X.Pricing locale={locale} plans={[
      { name: locale === "ar" ? "البداية" : "Starter", monthly: 199, yearly: 1990, cta: locale === "ar" ? "ابدأ" : "Start", features: [{ label: locale === "ar" ? "١٠٠ طلب شهريًا" : "100 orders a month", included: true }, { label: locale === "ar" ? "تقارير أساسية" : "Basic reports", included: true }, { label: "API", included: false }] },
      { name: locale === "ar" ? "النمو" : "Growth", monthly: 499, yearly: 4990, featured: true, cta: locale === "ar" ? "اختر النمو" : "Choose Growth", features: [{ label: locale === "ar" ? "٢٠٠٠ طلب شهريًا" : "2,000 orders a month", included: true }, { label: locale === "ar" ? "موافقات وصلاحيات" : "Approvals & permissions", included: true }] },
      { name: locale === "ar" ? "التوسّع" : "Scale", monthly: 1199, yearly: 11990, cta: locale === "ar" ? "كلّمنا" : "Contact us", features: [{ label: locale === "ar" ? "فروع متعددة وطلبات غير محدودة" : "Multi-branch, unlimited orders", included: true }, { label: locale === "ar" ? "دعم أولوية" : "Priority support", included: true }] },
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

const pageRender: Record<string, CatalogItem["render"]> = {
  "page-dashboard": ({ locale }) => <DashboardPage locale={locale} />,
  "page-orders": ({ locale }) => <OrdersPage locale={locale} />,
  "page-invoice": ({ locale }) => <InvoicePage locale={locale} />,
  "page-approvals": ({ locale }) => <ApprovalsPage locale={locale} />,
  "page-settings": ({ locale }) => <SettingsPage locale={locale} />,
  "page-login": ({ locale }) => <LoginPage locale={locale} />,
};
const page = (id: string, ar: string, en: string, features: Bilingual[]): CatalogItem => ({
  id, categoryId: "pages", title: { ar, en },
  description: { ar: "صفحة كاملة مركبة من عناصر GridUI، جاهزة للنسخ والتوصيل ببياناتك. " + features.map((f) => f.ar).join(" · "), en: "A complete page composed from GridUI blocks, ready to copy and wire to your data. " + features.map((f) => f.en).join(" · ") },
  tags: [id, "page"], span: "full", featured: id === "page-dashboard",
  installCommand: "node ../grid-ui/bin/gridui.mjs add pages",
  render: pageRender[id],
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
    { id: "primitives", label: { ar: "العناصر الأساسية", en: "Primitives" },
      description: { ar: "ابدأ من هنا: أزرار وحقول ونوافذ وتنقل — لبنات كل شاشة.", en: "Start here: buttons, fields, dialogs and navigation — the building blocks of every screen." } },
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
  // Core blocks (ui-primitives, table-suite and app-suite are each one
  // registry file with many components/pages inside)
  // + 15 extra components + 6 pages. Counts stay dynamic and honest:
  // hero total = core + extras + pages.
  counts: { core: GRIDUI_BLOCKS.length, extras: 15, pages: pageItems.length },
};
