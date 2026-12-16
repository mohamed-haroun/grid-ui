/**
 * @gridui
 * name: pages
 * title: Pages — dashboard, orders, invoice, login, settings, approvals
 * titleAr: صفحات كاملة — داشبورد وطلبات وفاتورة ودخول وإعدادات واعتمادات
 * description: Six complete, realistic screens composed from GridUI extras, each accepting optional data props (initialOrders, initialLines, initialQueue, stats, initialProfile…) that seed its internal state, with fictional demo data as the default: an analytics dashboard, a store orders board with search and status filters, an editable invoice with VAT totals and print, a validated login, tabbed settings with toggles, and an approvals queue. Arabic RTL and English, themed by --gui-* CSS variables. Demo data is fictional — wire your own API.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: extras
 * categories: pages, commerce, admin
 */
import { useMemo, useState, type ReactNode } from "react";
import {
  BadgeCheck, Bell, Building2, Check, ChevronDown, CreditCard, Download, Eye, EyeOff, FileText,
  LayoutDashboard, LayoutGrid, Lock, LogIn, Mail, Package, Printer, Search, Settings, ShieldCheck,
  ShoppingBag, ShoppingCart, TrendingUp, Truck, UserRound, Users, Wallet, X, type LucideIcon,
} from "lucide-react";
import {
  Avatar, AvatarStack, Chart, EmptyState, GuiKeyframes, ProgressBar, ProgressRing, StatCard, Tabs,
  fmtMoney, fmtNum, gui, soft, t, useToast, type Locale,
} from "./extras";

export type { Locale };
const inputStyle = {
  background: gui.surface, border: `1px solid ${gui.line}`, color: gui.ink, borderRadius: ".85rem",
} as const;
const primaryBtn = { background: gui.brand, color: gui.brandInk } as const;
const ghostBtn = { border: `1px solid ${gui.line}`, color: gui.ink, background: gui.surface } as const;

/* ------------------------------------------------------------------ */
/* AppShell — sidebar + topbar frame the pages sit inside              */
/* ------------------------------------------------------------------ */
export function AppShell({ locale = "en", title, subtitle, actions, children, activeNav = 0 }: {
  locale?: Locale; title: string; subtitle?: string; actions?: ReactNode; children: ReactNode; activeNav?: number;
}) {
  const [active, setActive] = useState(activeNav);
  const nav: Array<{ icon: LucideIcon; label: string; badge?: number }> = [
    { icon: LayoutDashboard, label: t(locale, "Dashboard", "الداشبورد") },
    { icon: ShoppingBag, label: t(locale, "Orders", "الطلبات"), badge: 12 },
    { icon: Package, label: t(locale, "Products", "المنتجات") },
    { icon: Users, label: t(locale, "Customers", "العملاء") },
    { icon: BadgeCheck, label: t(locale, "Approvals", "الاعتمادات"), badge: 4 },
    { icon: Settings, label: t(locale, "Settings", "الإعدادات") },
  ];
  return (
    <div className="overflow-hidden" style={{ background: gui.bg, border: `1px solid ${gui.line}`, borderRadius: gui.radius, color: gui.ink }}>
      <GuiKeyframes />
      <div className="flex min-h-[540px]">
        <aside className="hidden w-56 shrink-0 flex-col p-4 md:flex" style={{ background: gui.ink, color: gui.bg }}>
          <p className="mb-6 flex items-center gap-2 px-1 text-lg font-black">
            <span className="grid size-8 place-items-center rounded-xl" style={{ background: gui.accent, color: "#3a2403" }}>
              <LayoutGrid className="size-4.5" aria-hidden />
            </span>
            {t(locale, "Nile Store", "متجر النيل")}
          </p>
          <nav className="grid gap-1" aria-label={title}>
            {nav.map((item, i) => (
              <button key={item.label} onClick={() => setActive(i)} aria-current={active === i ? "page" : undefined}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm font-bold transition hover:translate-x-0.5 rtl:hover:-translate-x-0.5"
                style={active === i ? { background: gui.accent, color: "#3a2403" } : { opacity: 0.78 }}>
                <item.icon className="size-4.5 shrink-0" aria-hidden />
                <span className="flex-1">{item.label}</span>
                {item.badge && <span className="rounded-full px-1.5 text-[11px] font-black" style={{ background: gui.danger, color: "#fff" }}>{fmtNum(item.badge, locale)}</span>}
              </button>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl p-3.5" style={{ background: "rgb(255 255 255/.08)" }}>
            <p className="text-sm font-extrabold">{t(locale, "Monthly target", "هدف الشهر")}</p>
            <p className="mb-2 text-xs font-semibold opacity-75">{fmtMoney(184500, locale)} / {fmtMoney(250000, locale)}</p>
            <ProgressBar value={74} color={gui.accent} locale={locale} />
          </div>
        </aside>
        <div className="min-w-0 flex-1 p-5 sm:p-6">
          <header className="mb-5 flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="break-words text-2xl font-black tracking-tight">{title}</h2>
              {subtitle && <p className="text-sm font-semibold leading-snug" style={{ color: gui.muted }}>{subtitle}</p>}
            </div>
            {actions}
            <button className="relative grid size-10 place-items-center rounded-full transition hover:-translate-y-px" style={ghostBtn} aria-label={t(locale, "Notifications", "الإشعارات")}>
              <Bell className="size-4.5" aria-hidden />
              <span className="absolute end-2 top-2 size-2 rounded-full" style={{ background: gui.danger }} aria-hidden />
            </button>
            <Avatar name={t(locale, "Mohamed Haroun", "محمد هارون")} size={40} ring={false} />
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DashboardPage                                                       */
/* ------------------------------------------------------------------ */
export type DashboardOrder = { id: string; customer: string; city: string; total: number; status: OrderStatus };
export type DashboardProduct = { name: string; sold: number; revenue: number; trend: number };
export interface DashboardStats { revenueToday?: number; orders?: number; newCustomers?: number; conversion?: number }
export function DashboardPage({ locale = "en", stats, latestOrders, topProducts }: {
  locale?: Locale; stats?: DashboardStats; latestOrders?: DashboardOrder[]; topProducts?: DashboardProduct[];
}) {
  const [range, setRange] = useState<"week" | "month">("week");
  const week = [
    { label: t(locale, "Sat", "السبت"), value: 18200 }, { label: t(locale, "Sun", "الأحد"), value: 21400 },
    { label: t(locale, "Mon", "الاتنين"), value: 16900 }, { label: t(locale, "Tue", "التلات"), value: 24800 },
    { label: t(locale, "Wed", "الأربع"), value: 23100 }, { label: t(locale, "Thu", "الخميس"), value: 31200 },
    { label: t(locale, "Fri", "الجمعة"), value: 27600 },
  ];
  const month = [420, 510, 468, 590, 640, 588, 702, 760].map((v, i) => ({
    label: `${t(locale, "W", "أسبوع")} ${fmtNum(i + 1, locale)}`, value: v * 100,
  }));
  const products: DashboardProduct[] = topProducts ?? [
    { name: t(locale, "Ceramic mug set ×4", "طقم مجات سيراميك ×٤"), sold: 342, revenue: 61560, trend: 88 },
    { name: t(locale, "Cotton hoodie — sand", "هودي قطن — رملي"), sold: 287, revenue: 86100, trend: 74 },
    { name: t(locale, "Desk lamp, warm light", "أباجورة مكتب إضاءة دافية"), sold: 196, revenue: 52920, trend: 61 },
    { name: t(locale, "Notebook A5 dotted", "نوت بوك A5 منقط"), sold: 458, revenue: 27480, trend: 52 },
  ];
  const orders: DashboardOrder[] = latestOrders ?? [
    { id: "#10482", customer: t(locale, "Salma Adel", "سلمى عادل"), city: t(locale, "Nasr City, Cairo", "مدينة نصر، القاهرة"), total: 1240, status: "shipped" },
    { id: "#10481", customer: t(locale, "Omar Fathy", "عمر فتحي"), city: t(locale, "Smouha, Alexandria", "سموحة، إسكندرية"), total: 860, status: "paid" },
    { id: "#10480", customer: t(locale, "Nour El-Din", "نور الدين"), city: t(locale, "Mansoura", "المنصورة"), total: 2130, status: "pending" },
    { id: "#10479", customer: t(locale, "Hana Mostafa", "هنا مصطفى"), city: t(locale, "6th of October", "٦ أكتوبر"), total: 540, status: "delivered" },
  ];
  return (
    <AppShell locale={locale} activeNav={0}
      title={t(locale, "Good morning, Mohamed", "صباح الخير يا محمد")}
      subtitle={t(locale, "Here's what's happening in your store today.", "دي آخر أخبار متجرك النهاردة.")}
      actions={(
        <button className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold transition hover:-translate-y-px" style={primaryBtn}>
          <Download className="size-4" aria-hidden />{t(locale, "Export report", "نزّل التقرير")}
        </button>
      )}>
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard locale={locale} variant="gradient" icon={Wallet} label={t(locale, "Revenue today", "مبيعات النهاردة")}
          value={fmtMoney(stats?.revenueToday ?? 27600, locale)} delta={18.4} hint={t(locale, "vs yesterday", "عن امبارح")} spark={[12, 18, 15, 22, 19, 26, 27.6]} />
        <StatCard locale={locale} icon={ShoppingCart} label={t(locale, "Orders", "الطلبات")} value={fmtNum(stats?.orders ?? 148, locale)}
          delta={9.2} hint={t(locale, "12 awaiting shipping", "١٢ مستنيين الشحن")} spark={[80, 95, 88, 110, 102, 131, 148]} />
        <StatCard locale={locale} icon={Users} label={t(locale, "New customers", "عملاء جداد")} value={fmtNum(stats?.newCustomers ?? 64, locale)}
          delta={-3.1} hint={t(locale, "vs last week", "عن الأسبوع اللي فات")} spark={[52, 61, 58, 70, 66, 69, 64]} />
        <StatCard locale={locale} variant="compact" icon={TrendingUp} label={t(locale, "Conversion", "نسبة التحويل")}
          value={`${fmtNum(stats?.conversion ?? 3.8, locale)}%`} delta={0.6} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <section className="p-5 xl:col-span-2" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <h3 className="font-black">{t(locale, "Sales overview", "نظرة على المبيعات")}</h3>
              <p className="text-xs font-semibold" style={{ color: gui.muted }}>
                {range === "week" ? t(locale, "Last 7 days, paid orders only", "آخر ٧ أيام، الطلبات المدفوعة بس") : t(locale, "Last 8 weeks, paid orders only", "آخر ٨ أسابيع، الطلبات المدفوعة بس")}
              </p>
            </div>
            <div className="inline-flex gap-1 rounded-full p-1" style={{ background: soft(gui.ink, 6) }} role="group" aria-label={t(locale, "Range", "المدة")}>
              {(["week", "month"] as const).map((r) => (
                <button key={r} aria-pressed={range === r} onClick={() => setRange(r)}
                  className="rounded-full px-3.5 py-1.5 text-xs font-extrabold transition"
                  style={range === r ? { background: gui.brand, color: gui.brandInk } : { color: gui.muted }}>
                  {r === "week" ? t(locale, "Week", "أسبوع") : t(locale, "Month", "شهر")}
                </button>
              ))}
            </div>
          </div>
          <Chart key={range} locale={locale} type="bar" data={range === "week" ? week : month}
            format={(v) => fmtMoney(v, locale)} height={210} />
        </section>

        <section className="p-5" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
          <h3 className="mb-1 font-black">{t(locale, "Where orders come from", "الطلبات جاية منين")}</h3>
          <p className="mb-4 text-xs font-semibold" style={{ color: gui.muted }}>{t(locale, "Share by channel this month", "نسبة كل قناة الشهر ده")}</p>
          <Chart locale={locale} type="donut" format={(v) => fmtNum(v, locale)} data={[
            { label: t(locale, "Store website", "موقع المتجر"), value: 1240 },
            { label: t(locale, "Instagram", "إنستجرام"), value: 860 },
            { label: t(locale, "WhatsApp", "واتساب"), value: 540 },
            { label: t(locale, "Marketplaces", "المنصات"), value: 310 },
          ]} />
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <ProgressRing locale={locale} value={86} size={76} label={t(locale, "On-time", "في المعاد")} />
            <ProgressRing locale={locale} value={64} size={76} color={gui.accent} label={t(locale, "Repeat", "بيكرروا")} />
            <ProgressRing locale={locale} value={42} size={76} color="#2563eb" label={t(locale, "Reviews", "تقييمات")} />
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <section className="overflow-hidden xl:col-span-2" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
          <h3 className="p-5 pb-3 font-black">{t(locale, "Latest orders", "أحدث الطلبات")}</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="text-start text-xs font-extrabold" style={{ color: gui.muted }}>
                  <th className="px-5 py-2 text-start">{t(locale, "Order", "الطلب")}</th>
                  <th className="px-3 py-2 text-start">{t(locale, "Customer", "العميل")}</th>
                  <th className="px-3 py-2 text-start">{t(locale, "Total", "الإجمالي")}</th>
                  <th className="px-5 py-2 text-start">{t(locale, "Status", "الحالة")}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t transition hover:bg-black/[.02]" style={{ borderColor: gui.line }}>
                    <td className="px-5 py-3 font-extrabold" dir="ltr">{order.id}</td>
                    <td className="px-3 py-3">
                      <span className="flex items-center gap-2.5"><Avatar name={order.customer} size={30} />
                        <span><span className="block font-bold leading-tight">{order.customer}</span>
                        <span className="block text-xs font-semibold" style={{ color: gui.muted }}>{order.city}</span></span></span>
                    </td>
                    <td className="px-3 py-3 font-extrabold">{fmtMoney(order.total, locale)}</td>
                    <td className="px-5 py-3"><StatusPill locale={locale} status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="p-5" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
          <h3 className="mb-4 font-black">{t(locale, "Top products", "الأكتر مبيعًا")}</h3>
          <ul className="grid gap-4">
            {products.map((product) => (
              <li key={product.name}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                  <span className="min-w-0 font-bold leading-snug">{product.name}</span>
                  <span className="shrink-0 font-extrabold">{fmtMoney(product.revenue, locale)}</span>
                </div>
                <ProgressBar locale={locale} value={product.trend} />
                <p className="mt-1 text-xs font-semibold" style={{ color: gui.muted }}>
                  {fmtNum(product.sold, locale)} {t(locale, "sold this month", "اتباعوا الشهر ده")}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center gap-3 rounded-2xl p-3.5" style={{ background: soft(gui.accent, 14) }}>
            <AvatarStack locale={locale} names={["Salma Adel", "Omar Fathy", "Hana Mostafa", "Karim Nabil", "Dina Samir"]} size={30} />
            <p className="text-xs font-bold leading-snug">{t(locale, "5 teammates are online now", "٥ من الفريق أونلاين دلوقتي")}</p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";
export function StatusPill({ locale = "en", status }: { locale?: Locale; status: OrderStatus }) {
  const map: Record<OrderStatus, { en: string; ar: string; color: string }> = {
    pending: { en: "Pending", ar: "مستني", color: gui.accent },
    paid: { en: "Paid", ar: "اتدفع", color: "#2563eb" },
    shipped: { en: "Shipped", ar: "اتشحن", color: "#7c3aed" },
    delivered: { en: "Delivered", ar: "اتسلّم", color: gui.success },
    cancelled: { en: "Cancelled", ar: "اتلغى", color: gui.danger },
  };
  const item = map[status];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold"
      style={{ background: soft(item.color, 14), color: item.color }}>
      <span className="size-1.5 rounded-full" style={{ background: item.color }} aria-hidden />
      {t(locale, item.en, item.ar)}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* OrdersPage — search, status filter, bulk ship, row actions          */
/* ------------------------------------------------------------------ */
type Order = { id: string; customer: string; phone: string; city: string; items: number; total: number; status: OrderStatus; when: string };
export type OrdersPageOrder = Order;
export function OrdersPage({ locale = "en", initialOrders, onStatusChange }: {
  locale?: Locale; initialOrders?: OrdersPageOrder[];
  onStatusChange?: (ids: string[], status: OrderStatus) => void;
}) {
  const toast = useToast(locale);
  const [orders, setOrders] = useState<Order[]>(initialOrders ?? [
    { id: "#10482", customer: t(locale, "Salma Adel", "سلمى عادل"), phone: "0100 123 4567", city: t(locale, "Nasr City", "مدينة نصر"), items: 3, total: 1240, status: "shipped", when: t(locale, "Today 09:41", "النهاردة ٩:٤١ ص") },
    { id: "#10481", customer: t(locale, "Omar Fathy", "عمر فتحي"), phone: "0111 987 6543", city: t(locale, "Alexandria", "إسكندرية"), items: 1, total: 860, status: "paid", when: t(locale, "Today 08:17", "النهاردة ٨:١٧ ص") },
    { id: "#10480", customer: t(locale, "Nour El-Din", "نور الدين"), phone: "0122 555 0198", city: t(locale, "Mansoura", "المنصورة"), items: 5, total: 2130, status: "pending", when: t(locale, "Yesterday", "امبارح") },
    { id: "#10479", customer: t(locale, "Hana Mostafa", "هنا مصطفى"), phone: "0155 246 8135", city: t(locale, "6th of October", "٦ أكتوبر"), items: 2, total: 540, status: "delivered", when: t(locale, "Yesterday", "امبارح") },
    { id: "#10478", customer: t(locale, "Karim Nabil", "كريم نبيل"), phone: "0109 876 5432", city: t(locale, "Tanta", "طنطا"), items: 4, total: 1750, status: "paid", when: t(locale, "Mon", "الاتنين") },
    { id: "#10477", customer: t(locale, "Dina Samir", "دينا سمير"), phone: "0114 135 7924", city: t(locale, "Zagazig", "الزقازيق"), items: 1, total: 320, status: "cancelled", when: t(locale, "Mon", "الاتنين") },
    { id: "#10476", customer: t(locale, "Youssef Adel", "يوسف عادل"), phone: "0127 864 2097", city: t(locale, "Aswan", "أسوان"), items: 6, total: 2980, status: "pending", when: t(locale, "Sun", "الأحد") },
  ]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [selected, setSelected] = useState<string[]>([]);
  const visible = orders.filter((o) =>
    (filter === "all" || o.status === filter) &&
    `${o.id} ${o.customer} ${o.city} ${o.phone}`.toLowerCase().includes(query.trim().toLowerCase()));
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);
  const setStatus = (ids: string[], status: OrderStatus) => {
    onStatusChange?.(ids, status);
    setOrders((prev) => prev.map((o) => (ids.includes(o.id) ? { ...o, status } : o)));
    setSelected([]);
    toast.push("success", t(locale, `${ids.length} order(s) updated`, `اتحدّث ${fmtNum(ids.length, locale)} طلب`),
      { body: t(locale, "The customer got a WhatsApp update.", "العميل وصله تحديث على واتساب.") });
  };
  const filters: Array<{ id: OrderStatus | "all"; en: string; ar: string }> = [
    { id: "all", en: "All", ar: "الكل" }, { id: "pending", en: "Pending", ar: "مستني" },
    { id: "paid", en: "Paid", ar: "اتدفع" }, { id: "shipped", en: "Shipped", ar: "اتشحن" },
    { id: "delivered", en: "Delivered", ar: "اتسلّم" }, { id: "cancelled", en: "Cancelled", ar: "اتلغى" },
  ];
  return (
    <AppShell locale={locale} activeNav={1} title={t(locale, "Orders", "الطلبات")}
      subtitle={t(locale, "Track, ship and follow up every order.", "تابع واشحن وكلّم عملاءك من مكان واحد.")}
      actions={(
        <button className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold transition hover:-translate-y-px" style={primaryBtn}
          onClick={() => toast.push("info", t(locale, "New order form", "فورم طلب جديد"), { body: t(locale, "Wire this button to your create flow.", "وصّل الزرار ده بصفحة إنشاء الطلب عندك.") })}>
          <ShoppingBag className="size-4" aria-hidden />{t(locale, "New order", "طلب جديد")}
        </button>
      )}>
      {toast.viewport}
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <StatCard locale={locale} variant="compact" icon={ShoppingCart} label={t(locale, "Orders this week", "طلبات الأسبوع")} value={fmtNum(148, locale)} delta={9.2} />
        <StatCard locale={locale} variant="compact" icon={Truck} label={t(locale, "Awaiting shipping", "مستنيين الشحن")} value={fmtNum(counts.paid ?? 0, locale)} />
        <StatCard locale={locale} variant="compact" icon={Wallet} label={t(locale, "Collected (COD)", "اتحصّل كاش")} value={fmtMoney(48200, locale)} delta={12.6} />
      </div>
      <section className="overflow-hidden" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
        <div className="flex flex-wrap items-center gap-3 p-4 pb-3">
          <label className="relative min-w-52 flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" style={{ color: gui.muted }} aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder={t(locale, "Search by order, customer, city, phone…", "دوّر برقم الطلب أو العميل أو المدينة أو الموبايل…")}
              aria-label={t(locale, "Search orders", "دوّر في الطلبات")}
              className="w-full py-2.5 pe-3 ps-9 text-sm font-semibold outline-none" style={inputStyle} />
          </label>
          {selected.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold">{fmtNum(selected.length, locale)} {t(locale, "selected", "متعلم عليهم")}</span>
              <button className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-extrabold" style={primaryBtn}
                onClick={() => setStatus(selected, "shipped")}>
                <Truck className="size-4" aria-hidden />{t(locale, "Ship selected", "اشحن المحدد")}
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5 px-4 pb-3" role="group" aria-label={t(locale, "Filter by status", "فلتر بالحالة")}>
          {filters.map((f) => (
            <button key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
              className="rounded-full px-3.5 py-1.5 text-xs font-extrabold transition"
              style={filter === f.id ? { background: gui.brand, color: gui.brandInk } : { border: `1px solid ${gui.line}`, color: gui.muted }}>
              {t(locale, f.en, f.ar)} · {fmtNum(counts[f.id] ?? 0, locale)}
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <EmptyState locale={locale} variant="search"
            action={<button className="rounded-full px-4 py-2 text-sm font-extrabold" style={ghostBtn}
              onClick={() => { setQuery(""); setFilter("all"); }}>{t(locale, "Clear search & filters", "امسح البحث والفلاتر")}</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-y text-xs font-extrabold" style={{ borderColor: gui.line, color: gui.muted, background: soft(gui.ink, 3) }}>
                  <th className="w-10 px-4 py-2.5"><span className="sr-only">{t(locale, "Select", "اختيار")}</span></th>
                  <th className="px-2 py-2.5 text-start">{t(locale, "Order", "الطلب")}</th>
                  <th className="px-2 py-2.5 text-start">{t(locale, "Customer", "العميل")}</th>
                  <th className="px-2 py-2.5 text-start">{t(locale, "Items", "المنتجات")}</th>
                  <th className="px-2 py-2.5 text-start">{t(locale, "Total", "الإجمالي")}</th>
                  <th className="px-2 py-2.5 text-start">{t(locale, "Status", "الحالة")}</th>
                  <th className="px-4 py-2.5 text-start">{t(locale, "Action", "إجراء")}</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((order) => (
                  <tr key={order.id} className="border-b transition hover:bg-black/[.02]" style={{ borderColor: gui.line }}>
                    <td className="px-4 py-3">
                      <input type="checkbox" className="size-4 accent-emerald-700" checked={selected.includes(order.id)}
                        aria-label={`${t(locale, "Select order", "علّم على طلب")} ${order.id}`}
                        onChange={(e) => setSelected((s) => e.target.checked ? [...s, order.id] : s.filter((x) => x !== order.id))} />
                    </td>
                    <td className="px-2 py-3">
                      <span className="block font-extrabold" dir="ltr">{order.id}</span>
                      <span className="block text-xs font-semibold" style={{ color: gui.muted }}>{order.when}</span>
                    </td>
                    <td className="px-2 py-3">
                      <span className="flex items-center gap-2.5"><Avatar name={order.customer} size={32} />
                        <span><span className="block font-bold leading-tight">{order.customer}</span>
                        <span className="block text-xs font-semibold" style={{ color: gui.muted }}>{order.city} · <span dir="ltr">{order.phone}</span></span></span></span>
                    </td>
                    <td className="px-2 py-3 font-bold">{fmtNum(order.items, locale)}</td>
                    <td className="px-2 py-3 font-extrabold">{fmtMoney(order.total, locale)}</td>
                    <td className="px-2 py-3"><StatusPill locale={locale} status={order.status} /></td>
                    <td className="px-4 py-3">
                      {order.status === "pending" && (
                        <button className="rounded-full px-3 py-1.5 text-xs font-extrabold" style={{ background: soft("#2563eb", 12), color: "#2563eb" }}
                          onClick={() => setStatus([order.id], "paid")}>{t(locale, "Mark paid", "علّمه اتدفع")}</button>
                      )}
                      {order.status === "paid" && (
                        <button className="rounded-full px-3 py-1.5 text-xs font-extrabold" style={{ background: soft(gui.brand, 12), color: gui.brand }}
                          onClick={() => setStatus([order.id], "shipped")}>{t(locale, "Ship it", "اشحنه")}</button>
                      )}
                      {order.status === "shipped" && (
                        <button className="rounded-full px-3 py-1.5 text-xs font-extrabold" style={{ background: soft(gui.success, 12), color: gui.success }}
                          onClick={() => setStatus([order.id], "delivered")}>{t(locale, "Delivered", "اتسلّم")}</button>
                      )}
                      {(order.status === "delivered" || order.status === "cancelled") && (
                        <span className="text-xs font-bold" style={{ color: gui.muted }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <footer className="flex flex-wrap items-center gap-2 p-4 text-sm font-semibold" style={{ color: gui.muted }}>
          <span>{t(locale, `Showing ${visible.length} of ${orders.length} orders`, `عارض ${fmtNum(visible.length, locale)} من ${fmtNum(orders.length, locale)} طلب`)}</span>
          <span className="ms-auto font-extrabold" style={{ color: gui.ink }}>
            {t(locale, "Visible total:", "إجمالي المعروض:")} {fmtMoney(visible.reduce((s, o) => s + o.total, 0), locale)}
          </span>
        </footer>
      </section>
    </AppShell>
  );
}

/* ------------------------------------------------------------------ */
/* InvoicePage — editable quantities, VAT, discount, print, paid stamp */
/* ------------------------------------------------------------------ */
type InvoiceLine = { id: string; name: string; detail: string; qty: number; price: number };
export type InvoicePageLine = InvoiceLine;
export function InvoicePage({ locale = "en", initialLines, customerName, invoiceNumber = "INV-2026-014",
  initialDiscountPct = 10, vatRate = 0.14, onPaidChange }: {
  locale?: Locale; initialLines?: InvoicePageLine[]; customerName?: string;
  invoiceNumber?: string; initialDiscountPct?: number; vatRate?: number;
  onPaidChange?: (paid: boolean, total: number) => void;
}) {
  const toast = useToast(locale);
  const [lines, setLines] = useState<InvoiceLine[]>(initialLines ?? [
    { id: "l1", name: t(locale, "Laravel store setup", "تجهيز متجر Laravel"), detail: t(locale, "Catalog, checkout, Paymob payments", "كتالوج ودفع Paymob وشحن"), qty: 1, price: 18500 },
    { id: "l2", name: t(locale, "Arabic RTL theme", "ثيم عربي RTL"), detail: t(locale, "Warm identity, mobile-first", "هوية دافية، موبايل أولًا"), qty: 1, price: 6500 },
    { id: "l3", name: t(locale, "Staff training session", "جلسة تدريب الفريق"), detail: t(locale, "2 hours, recorded", "ساعتين، متسجلة"), qty: 2, price: 900 },
    { id: "l4", name: t(locale, "Monthly maintenance", "صيانة شهرية"), detail: t(locale, "Updates, backups, small fixes", "تحديثات ونسخ احتياطي وإصلاحات صغيرة"), qty: 3, price: 1200 },
  ]);
  const [discountPct, setDiscountPct] = useState(initialDiscountPct);
  const [paid, setPaid] = useState(false);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const discount = Math.round(subtotal * discountPct / 100);
  const vat = Math.round((subtotal - discount) * vatRate);
  const total = subtotal - discount + vat;
  const setQty = (id: string, qty: number) =>
    setLines((prev) => prev.map((l) => l.id === id ? { ...l, qty: Math.max(0, qty) } : l));
  return (
    <AppShell locale={locale} activeNav={1} title={`${t(locale, "Invoice", "فاتورة")} ${invoiceNumber}`}
      subtitle={t(locale, "Issued 14 Dec 2026 · Due 28 Dec 2026", "اتصدرت ١٤ ديسمبر ٢٠٢٦ · الاستحقاق ٢٨ ديسمبر ٢٠٢٦")}
      actions={(
        <>
          <button className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold transition hover:-translate-y-px" style={ghostBtn}
            onClick={() => window.print()}>
            <Printer className="size-4" aria-hidden />{t(locale, "Print", "اطبع")}
          </button>
          <button className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold transition hover:-translate-y-px" style={primaryBtn}
            onClick={() => { setPaid(!paid); onPaidChange?.(!paid, total); toast.push(paid ? "info" : "success", paid ? t(locale, "Marked as unpaid", "اتعلّمت غير مدفوعة") : t(locale, "Payment recorded", "اتسجل الدفع"), { body: fmtMoney(total, locale) }); }}>
            <Wallet className="size-4" aria-hidden />{paid ? t(locale, "Mark unpaid", "علّمها غير مدفوعة") : t(locale, "Record payment", "سجّل الدفع")}
          </button>
        </>
      )}>
      {toast.viewport}
      <section className="relative overflow-hidden p-6 sm:p-8" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
        {paid && (
          <span className="gui-anim pointer-events-none absolute end-8 top-24 -rotate-12 rounded-xl border-4 px-4 py-1 text-2xl font-black uppercase tracking-widest [animation:gui-pop_.35s_ease_both]"
            style={{ borderColor: gui.success, color: gui.success, opacity: 0.85 }}>
            {t(locale, "Paid", "اتدفعت")}
          </span>
        )}
        <div className="flex flex-wrap gap-6">
          <div className="min-w-52 flex-1">
            <p className="flex items-center gap-2 text-lg font-black">
              <span className="grid size-9 place-items-center rounded-xl" style={{ background: gui.brand, color: gui.brandInk }}><LayoutGrid className="size-4.5" aria-hidden /></span>
              {t(locale, "Haroun Dev Studio", "استوديو هارون ديف")}
            </p>
            <p className="mt-2 text-sm font-semibold leading-relaxed" style={{ color: gui.muted }}>
              {t(locale, "Cairo, Egypt", "القاهرة، مصر")}<br />
              <span dir="ltr">mohamed@mohamedharoun.site</span><br />
              {t(locale, "Tax ID", "الرقم الضريبي")}: <span dir="ltr">123-456-789</span>
            </p>
          </div>
          <div className="text-start sm:text-end">
            <p className="text-xs font-black uppercase tracking-wide" style={{ color: gui.muted }}>{t(locale, "Billed to", "الفاتورة لـ")}</p>
            <p className="mt-1 font-black">{customerName ?? t(locale, "Nile Store LLC", "شركة متجر النيل")}</p>
            <p className="text-sm font-semibold leading-relaxed" style={{ color: gui.muted }}>
              {t(locale, "Tahrir St, Dokki, Giza", "شارع التحرير، الدقي، الجيزة")}<br />
              <span dir="ltr">accounts@nilestore.example</span>
            </p>
            <p className="mt-3 inline-flex rounded-full px-3 py-1 text-xs font-extrabold"
              style={{ background: soft(paid ? gui.success : gui.accent, 16), color: paid ? gui.success : gui.ink }}>
              {paid ? t(locale, "Paid in full", "اتدفعت بالكامل") : t(locale, "Awaiting payment", "مستنية الدفع")}
            </p>
          </div>
        </div>

        <div className="mt-7 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-y text-xs font-extrabold" style={{ borderColor: gui.line, color: gui.muted }}>
                <th className="py-2.5 text-start">{t(locale, "Item", "البند")}</th>
                <th className="py-2.5 text-center">{t(locale, "Qty", "الكمية")}</th>
                <th className="py-2.5 text-end">{t(locale, "Unit price", "سعر الوحدة")}</th>
                <th className="py-2.5 text-end">{t(locale, "Amount", "المبلغ")}</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={line.id} className="border-b" style={{ borderColor: gui.line }}>
                  <td className="py-3.5 pe-3">
                    <span className="block font-extrabold">{line.name}</span>
                    <span className="block text-xs font-semibold" style={{ color: gui.muted }}>{line.detail}</span>
                  </td>
                  <td className="py-3.5">
                    <span className="inline-flex items-center gap-1 rounded-full p-1" style={{ background: soft(gui.ink, 5) }}>
                      <button className="grid size-6 place-items-center rounded-full font-black" style={{ background: gui.surface }}
                        aria-label={t(locale, `Decrease ${line.name}`, `قلل ${line.name}`)} onClick={() => setQty(line.id, line.qty - 1)}>−</button>
                      <span className="w-7 text-center font-extrabold" aria-label={t(locale, "Quantity", "الكمية")}>{fmtNum(line.qty, locale)}</span>
                      <button className="grid size-6 place-items-center rounded-full font-black" style={{ background: gui.surface }}
                        aria-label={t(locale, `Increase ${line.name}`, `زوّد ${line.name}`)} onClick={() => setQty(line.id, line.qty + 1)}>+</button>
                    </span>
                  </td>
                  <td className="py-3.5 text-end font-semibold">{fmtMoney(line.price, locale)}</td>
                  <td className="py-3.5 text-end font-extrabold">{fmtMoney(line.qty * line.price, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap gap-6">
          <div className="min-w-56 flex-1">
            <label className="text-sm font-extrabold" htmlFor="gui-discount">
              {t(locale, "Discount", "الخصم")} · {fmtNum(discountPct, locale)}%
            </label>
            <input id="gui-discount" type="range" min={0} max={30} step={5} value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value))} className="mt-2 w-full accent-emerald-700" />
            <p className="mt-3 flex items-start gap-2 rounded-2xl p-3.5 text-xs font-semibold leading-relaxed" style={{ background: soft(gui.brand, 7), color: gui.muted }}>
              <FileText className="mt-0.5 size-4 shrink-0" style={{ color: gui.brand }} aria-hidden />
              {t(locale, `Pay by bank transfer or InstaPay. Please quote ${invoiceNumber} so we can match your payment fast.`,
                   `الدفع تحويل بنكي أو InstaPay. اكتب رقم الفاتورة ${invoiceNumber} عشان نطابق الدفع بسرعة.`)}
            </p>
          </div>
          <dl className="w-64 space-y-2 text-sm font-semibold">
            <div className="flex justify-between"><dt style={{ color: gui.muted }}>{t(locale, "Subtotal", "المجموع الفرعي")}</dt><dd className="font-extrabold">{fmtMoney(subtotal, locale)}</dd></div>
            <div className="flex justify-between"><dt style={{ color: gui.muted }}>{t(locale, "Discount", "الخصم")}</dt><dd className="font-extrabold" style={{ color: gui.success }}>−{fmtMoney(discount, locale)}</dd></div>
            <div className="flex justify-between"><dt style={{ color: gui.muted }}>{t(locale, `VAT ${Math.round(vatRate * 100)}%`, `ضريبة قيمة مضافة ${fmtNum(Math.round(vatRate * 100), locale)}٪`)}</dt><dd className="font-extrabold">{fmtMoney(vat, locale)}</dd></div>
            <div className="flex justify-between border-t pt-3 text-base" style={{ borderColor: gui.line }}>
              <dt className="font-black">{t(locale, "Total due", "الإجمالي المستحق")}</dt>
              <dd className="font-black" style={{ color: gui.brand }}>{fmtMoney(total, locale)}</dd>
            </div>
          </dl>
        </div>
      </section>
    </AppShell>
  );
}

/* ------------------------------------------------------------------ */
/* LoginPage — validation, show/hide password, demo success state      */
/* ------------------------------------------------------------------ */
export function LoginPage({ locale = "en", onLogin, brandName }: { locale?: Locale; onLogin?: (email: string) => void; brandName?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t(locale, "Enter a valid email address.", "اكتب بريد إلكتروني صحيح.");
    if (password.length < 8) next.password = t(locale, "Password must be at least 8 characters.", "كلمة السر لازم تكون ٨ حروف على الأقل.");
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); onLogin?.(email); }, 700);
  };
  return (
    <div className="grid overflow-hidden md:grid-cols-2" style={{ border: `1px solid ${gui.line}`, borderRadius: gui.radius, color: gui.ink, background: gui.surface }}>
      <GuiKeyframes />
      <div className="relative hidden flex-col justify-between p-8 md:flex"
        style={{ background: `linear-gradient(160deg, ${gui.brand}, color-mix(in srgb, ${gui.brand} 55%, #000))`, color: "#fff" }}>
        <p className="flex items-center gap-2 text-lg font-black">
          <span className="grid size-9 place-items-center rounded-xl" style={{ background: gui.accent, color: "#3a2403" }}><LayoutGrid className="size-4.5" aria-hidden /></span>
          {brandName ?? t(locale, "Nile Store", "متجر النيل")}
        </p>
        <div>
          <h2 className="text-3xl font-black leading-tight">{t(locale, "Your whole store, one calm dashboard.", "متجرك كله، في داشبورد واحدة هادية.")}</h2>
          <ul className="mt-5 grid gap-3 text-sm font-bold">
            {[
              t(locale, "Orders, shipping and COD in one place", "الطلبات والشحن والتحصيل في مكان واحد"),
              t(locale, "Arabic RTL and English, switch anytime", "عربي RTL وإنجليزي، بدّل في أي وقت"),
              t(locale, "WhatsApp updates your customers actually read", "تحديثات واتساب عملاءك بيقروها فعلًا"),
            ].map((line) => (
              <li key={line} className="flex items-center gap-2.5">
                <span className="grid size-6 shrink-0 place-items-center rounded-full" style={{ background: "rgb(255 255 255/.18)" }}><Check className="size-3.5" aria-hidden /></span>{line}
              </li>
            ))}
          </ul>
          <figure className="mt-7 rounded-2xl p-4" style={{ background: "rgb(255 255 255/.1)" }}>
            <blockquote className="text-sm font-semibold leading-relaxed">
              {t(locale, "“We stopped losing orders in WhatsApp threads. Everything is tracked now.”", "«بطلنا نضيّع طلبات في محادثات واتساب. كل حاجة بقت متسجلة.»")}
            </blockquote>
            <figcaption className="mt-2 flex items-center gap-2 text-xs font-extrabold">
              <Avatar name={t(locale, "Salma Adel", "سلمى عادل")} size={26} />
              {t(locale, "Salma Adel — owner, Dokki branch", "سلمى عادل — صاحبة فرع الدقي")}
            </figcaption>
          </figure>
        </div>
        <p className="text-xs font-semibold opacity-75">{t(locale, "Demo screen — no real account is created.", "شاشة تجريبية — مش بيتنشأ حساب حقيقي.")}</p>
      </div>

      <div className="p-6 sm:p-9">
        {done ? (
          <div className="grid h-full place-items-center">
            <EmptyState locale={locale} variant="success"
              title={t(locale, "Welcome back!", "نورتنا تاني!")}
              hint={t(locale, `Signed in as ${email}. This demo stops here — wire onLogin to your auth.`,
                        `دخلت بـ ${email}. الديمو بيقف هنا — وصّل onLogin بنظام الدخول عندك.`)}
              action={<button className="rounded-full px-5 py-2.5 font-extrabold" style={primaryBtn} onClick={() => setDone(false)}>
                {t(locale, "Back to sign in", "ارجع لتسجيل الدخول")}</button>} />
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 className="text-2xl font-black tracking-tight">{t(locale, "Sign in", "تسجيل الدخول")}</h2>
            <p className="mt-1 text-sm font-semibold" style={{ color: gui.muted }}>
              {t(locale, "Use your work email to open the dashboard.", "استخدم بريد الشغل عشان تفتح الداشبورد.")}
            </p>
            <div className="mt-6 grid gap-4">
              <label className="grid gap-1.5 text-sm font-extrabold">
                {t(locale, "Email", "البريد الإلكتروني")}
                <span className="relative">
                  <Mail className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" style={{ color: gui.muted }} aria-hidden />
                  <input type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email"
                    placeholder="you@store.com" aria-invalid={!!errors.email}
                    className="w-full py-3 pe-3 ps-10 font-semibold outline-none" style={{ ...inputStyle, borderColor: errors.email ? gui.danger : gui.line }} />
                </span>
                {errors.email && <span role="alert" className="text-xs font-bold" style={{ color: gui.danger }}>{errors.email}</span>}
              </label>
              <label className="grid gap-1.5 text-sm font-extrabold">
                {t(locale, "Password", "كلمة السر")}
                <span className="relative">
                  <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" style={{ color: gui.muted }} aria-hidden />
                  <input type={show ? "text" : "password"} dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"
                    placeholder="••••••••" aria-invalid={!!errors.password}
                    className="w-full py-3 pe-11 ps-10 font-semibold outline-none" style={{ ...inputStyle, borderColor: errors.password ? gui.danger : gui.line }} />
                  <button type="button" onClick={() => setShow(!show)} aria-label={show ? t(locale, "Hide password", "اخفي كلمة السر") : t(locale, "Show password", "اظهر كلمة السر")}
                    className="absolute end-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full" style={{ color: gui.muted }}>
                    {show ? <EyeOff className="size-4.5" aria-hidden /> : <Eye className="size-4.5" aria-hidden />}
                  </button>
                </span>
                {errors.password && <span role="alert" className="text-xs font-bold" style={{ color: gui.danger }}>{errors.password}</span>}
              </label>
              <div className="flex items-center justify-between text-sm font-bold">
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-emerald-700" />
                  {t(locale, "Remember me", "افتكرني")}
                </label>
                <button type="button" className="font-extrabold underline underline-offset-2" style={{ color: gui.brand }}>
                  {t(locale, "Forgot password?", "نسيت كلمة السر؟")}
                </button>
              </div>
              <button type="submit" disabled={busy}
                className="inline-flex items-center justify-center gap-2 rounded-full py-3 font-extrabold transition enabled:hover:-translate-y-px disabled:opacity-60" style={primaryBtn}>
                <LogIn className="size-4.5 rtl:-scale-x-100" aria-hidden />
                {busy ? t(locale, "Signing in…", "جاري الدخول…") : t(locale, "Sign in", "ادخل")}
              </button>
              <div className="flex items-center gap-3 text-xs font-extrabold" style={{ color: gui.muted }} aria-hidden>
                <span className="h-px flex-1" style={{ background: gui.line }} />{t(locale, "or", "أو")}<span className="h-px flex-1" style={{ background: gui.line }} />
              </div>
              <button type="button" className="rounded-full py-3 font-extrabold transition hover:-translate-y-px" style={ghostBtn}>
                {t(locale, "Continue with Google", "كمّل بحساب جوجل")}
              </button>
              <p className="flex items-center justify-center gap-1.5 text-xs font-semibold" style={{ color: gui.muted }}>
                <ShieldCheck className="size-4" style={{ color: gui.success }} aria-hidden />
                {t(locale, "Protected by two-factor authentication.", "محمي بالتحقق بخطوتين.")}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* SettingsPage — profile / notifications / billing / security tabs    */
/* ------------------------------------------------------------------ */
function Toggle({ locale, label, hint, checked, onChange }: { locale: Locale; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="font-extrabold">{label}</p>
        {hint && <p className="text-xs font-semibold" style={{ color: gui.muted }}>{hint}</p>}
      </div>
      <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className="relative h-7 w-12 shrink-0 rounded-full transition-colors" style={{ background: checked ? gui.brand : soft(gui.ink, 18) }}>
        <span className="absolute top-1 size-5 rounded-full bg-white shadow transition-all"
          style={{ insetInlineStart: checked ? "1.5rem" : ".25rem" }} />
        <span className="sr-only">{checked ? t(locale, "On", "شغال") : t(locale, "Off", "مقفول")}</span>
      </button>
    </div>
  );
}
export interface SettingsProfile { name?: string; store?: string; city?: string; email?: string }
export function SettingsPage({ locale = "en", initialProfile, onSave }: {
  locale?: Locale; initialProfile?: SettingsProfile;
  onSave?: (profile: Required<SettingsProfile>) => void;
}) {
  const toast = useToast(locale);
  const [name, setName] = useState(initialProfile?.name ?? t(locale, "Mohamed Haroun", "محمد هارون"));
  const [store, setStore] = useState(initialProfile?.store ?? t(locale, "Nile Store", "متجر النيل"));
  const [city, setCity] = useState(initialProfile?.city ?? t(locale, "Cairo", "القاهرة"));
  const email = initialProfile?.email ?? "mohamed@mohamedharoun.site";
  const [prefs, setPrefs] = useState({ orders: true, whatsapp: true, weekly: false, lowStock: true, twoFactor: true, sessions: false });
  const setPref = (key: keyof typeof prefs) => (v: boolean) => setPrefs((p) => ({ ...p, [key]: v }));
  const saved = () => { onSave?.({ name, store, city, email }); toast.push("success", t(locale, "Settings saved", "اتحفظت الإعدادات"),
    { body: t(locale, "Changes apply to the whole team.", "التغييرات هتتطبق على الفريق كله.") }); };
  const field = (label: string, value: string, onChange: (v: string) => void, dir?: "ltr") => (
    <label className="grid gap-1.5 text-sm font-extrabold">{label}
      <input value={value} dir={dir} onChange={(e) => onChange(e.target.value)}
        className="px-3.5 py-2.5 font-semibold outline-none" style={inputStyle} />
    </label>
  );
  const saveRow = (
    <div className="mt-5 flex justify-end gap-2">
      <button className="rounded-full px-4 py-2.5 text-sm font-extrabold" style={ghostBtn}
        onClick={() => toast.push("info", t(locale, "Changes discarded", "اتلغت التغييرات"))}>{t(locale, "Cancel", "إلغاء")}</button>
      <button className="rounded-full px-5 py-2.5 text-sm font-extrabold transition hover:-translate-y-px" style={primaryBtn} onClick={saved}>
        {t(locale, "Save changes", "احفظ التغييرات")}
      </button>
    </div>
  );
  const panel = (children: ReactNode) => (
    <section className="p-5 sm:p-6" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>{children}</section>
  );
  return (
    <AppShell locale={locale} activeNav={5} title={t(locale, "Settings", "الإعدادات")}
      subtitle={t(locale, "Store profile, notifications, billing and security.", "بيانات المتجر والإشعارات والدفع والأمان.")}>
      {toast.viewport}
      <Tabs locale={locale} variant="boxed" tabs={[
        {
          id: "profile", label: t(locale, "Profile", "البيانات"),
          content: panel(
            <>
              <div className="mb-5 flex items-center gap-4">
                <Avatar name={name} size={64} ring={false} />
                <div>
                  <p className="text-lg font-black">{name}</p>
                  <p className="text-sm font-semibold" style={{ color: gui.muted }} dir="ltr">{email}</p>
                  <button className="mt-1.5 rounded-full px-3 py-1 text-xs font-extrabold" style={{ background: soft(gui.brand, 10), color: gui.brand }}>
                    {t(locale, "Change photo", "غيّر الصورة")}
                  </button>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {field(t(locale, "Your name", "اسمك"), name, setName)}
                {field(t(locale, "Store name", "اسم المتجر"), store, setStore)}
                {field(t(locale, "City", "المدينة"), city, setCity)}
                <label className="grid gap-1.5 text-sm font-extrabold">{t(locale, "Currency", "العملة")}
                  <span className="relative">
                    <select className="w-full appearance-none px-3.5 py-2.5 font-semibold outline-none" style={inputStyle} defaultValue="EGP">
                      <option value="EGP">{t(locale, "Egyptian pound (EGP)", "جنيه مصري (EGP)")}</option>
                      <option value="SAR">{t(locale, "Saudi riyal (SAR)", "ريال سعودي (SAR)")}</option>
                      <option value="AED">{t(locale, "UAE dirham (AED)", "درهم إماراتي (AED)")}</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2" style={{ color: gui.muted }} aria-hidden />
                  </span>
                </label>
              </div>
              {saveRow}
            </>,
          ),
        },
        {
          id: "notifications", label: t(locale, "Notifications", "الإشعارات"), badge: 2,
          content: panel(
            <>
              <div className="divide-y" style={{ borderColor: gui.line }}>
                <Toggle locale={locale} checked={prefs.orders} onChange={setPref("orders")}
                  label={t(locale, "New order alerts", "تنبيهات الطلبات الجديدة")}
                  hint={t(locale, "Instant ping for every paid order.", "تنبيه فوري مع كل طلب اتدفع.")} />
                <Toggle locale={locale} checked={prefs.whatsapp} onChange={setPref("whatsapp")}
                  label={t(locale, "WhatsApp customer updates", "تحديثات واتساب للعملاء")}
                  hint={t(locale, "Shipping and delivery messages, automatically.", "رسائل الشحن والتسليم تلقائيًا.")} />
                <Toggle locale={locale} checked={prefs.lowStock} onChange={setPref("lowStock")}
                  label={t(locale, "Low-stock warnings", "تحذيرات قرب نفاد المخزون")}
                  hint={t(locale, "When a product drops under 10 pieces.", "لما منتج يقل عن ١٠ قطع.")} />
                <Toggle locale={locale} checked={prefs.weekly} onChange={setPref("weekly")}
                  label={t(locale, "Weekly summary email", "ملخص أسبوعي بالإيميل")}
                  hint={t(locale, "Every Sunday morning, sales and top products.", "كل أحد الصبح، المبيعات والأكتر مبيعًا.")} />
              </div>
              {saveRow}
            </>,
          ),
        },
        {
          id: "billing", label: t(locale, "Billing", "الدفع والاشتراك"),
          content: panel(
            <>
              <div className="flex flex-wrap items-center gap-4 rounded-2xl p-5" style={{ background: soft(gui.brand, 8) }}>
                <span className="grid size-12 place-items-center rounded-2xl" style={{ background: gui.brand, color: gui.brandInk }}>
                  <CreditCard className="size-5" aria-hidden />
                </span>
                <div className="min-w-48 flex-1">
                  <p className="font-black">{t(locale, "Growth plan", "باقة النمو")} · {fmtMoney(499, locale)}/{t(locale, "month", "شهر")}</p>
                  <p className="text-sm font-semibold" style={{ color: gui.muted }}>
                    {t(locale, "Renews 1 Jan 2027 · Visa ending 4242", "بيتجدد ١ يناير ٢٠٢٧ · فيزا آخرها 4242")}
                  </p>
                </div>
                <button className="rounded-full px-4 py-2.5 text-sm font-extrabold" style={primaryBtn}
                  onClick={() => toast.push("info", t(locale, "Plan upgrade", "ترقية الباقة"), { body: t(locale, "Wire this to your billing provider.", "وصّلها بمزود الدفع عندك.") })}>
                  {t(locale, "Upgrade", "رقّي الباقة")}
                </button>
              </div>
              <ul className="mt-5 grid gap-2.5 text-sm font-semibold">
                {[
                  { label: t(locale, "December 2026", "ديسمبر ٢٠٢٦"), amount: 499 },
                  { label: t(locale, "November 2026", "نوفمبر ٢٠٢٦"), amount: 499 },
                  { label: t(locale, "October 2026", "أكتوبر ٢٠٢٦"), amount: 349 },
                ].map((row) => (
                  <li key={row.label} className="flex items-center gap-3 rounded-2xl border px-4 py-3" style={{ borderColor: gui.line }}>
                    <FileText className="size-4.5" style={{ color: gui.muted }} aria-hidden />
                    <span className="flex-1 font-bold">{row.label}</span>
                    <span className="font-extrabold">{fmtMoney(row.amount, locale)}</span>
                    <span className="rounded-full px-2 py-0.5 text-xs font-extrabold" style={{ background: soft(gui.success, 14), color: gui.success }}>
                      {t(locale, "Paid", "اتدفعت")}
                    </span>
                  </li>
                ))}
              </ul>
            </>,
          ),
        },
        {
          id: "security", label: t(locale, "Security", "الأمان"),
          content: panel(
            <>
              <div className="divide-y" style={{ borderColor: gui.line }}>
                <Toggle locale={locale} checked={prefs.twoFactor} onChange={setPref("twoFactor")}
                  label={t(locale, "Two-factor authentication", "التحقق بخطوتين")}
                  hint={t(locale, "A code from your authenticator app at sign-in.", "كود من تطبيق المصادقة وقت الدخول.")} />
                <Toggle locale={locale} checked={prefs.sessions} onChange={setPref("sessions")}
                  label={t(locale, "Alert on new device sign-in", "تنبيه عند الدخول من جهاز جديد")}
                  hint={t(locale, "Email you whenever a new device signs in.", "إيميل كل ما جهاز جديد يدخل حسابك.")} />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl p-4" style={{ background: soft(gui.accent, 12) }}>
                <ShieldCheck className="size-5" style={{ color: gui.accent }} aria-hidden />
                <p className="min-w-48 flex-1 text-sm font-bold">
                  {t(locale, "Last password change: 3 months ago.", "آخر تغيير لكلمة السر: من ٣ شهور.")}
                </p>
                <button className="rounded-full px-4 py-2 text-sm font-extrabold" style={ghostBtn}
                  onClick={() => toast.push("info", t(locale, "Password reset sent", "اتبعت رابط تغيير كلمة السر"))}>
                  {t(locale, "Change password", "غيّر كلمة السر")}
                </button>
              </div>
              {saveRow}
            </>,
          ),
        },
      ]} />
    </AppShell>
  );
}

/* ------------------------------------------------------------------ */
/* ApprovalsPage — queue with approve / reject + reason                */
/* ------------------------------------------------------------------ */
type Approval = { id: string; kind: "refund" | "discount" | "leave" | "expense"; title: string; detail: string; requester: string; amount?: number; when: string };
export type ApprovalItem = Approval;
export function ApprovalsPage({ locale = "en", initialQueue, onDecision }: {
  locale?: Locale; initialQueue?: ApprovalItem[];
  onDecision?: (approval: ApprovalItem, approved: boolean, reason?: string) => void;
}) {
  const toast = useToast(locale);
  const [queue, setQueue] = useState<Approval[]>(initialQueue ?? [
    { id: "a1", kind: "refund", title: t(locale, "Refund order #10455", "استرجاع طلب #10455"), detail: t(locale, "Customer received a cracked mug set; photo attached.", "العميل وصله طقم مجات مشروخ؛ الصورة مرفقة."), requester: t(locale, "Salma Adel", "سلمى عادل"), amount: 640, when: t(locale, "20 min ago", "من ٢٠ دقيقة") },
    { id: "a2", kind: "discount", title: t(locale, "15% discount for a wholesale buyer", "خصم ١٥٪ لعميل جملة"), detail: t(locale, "First order of 120 hoodies for a Giza gym chain.", "أول طلب ١٢٠ هودي لسلسلة جيمات في الجيزة."), requester: t(locale, "Omar Fathy", "عمر فتحي"), amount: 5400, when: t(locale, "1 hour ago", "من ساعة") },
    { id: "a3", kind: "expense", title: t(locale, "New packing machine", "ماكينة تغليف جديدة"), detail: t(locale, "Cuts packing time per order from 6 to 2 minutes.", "هتقلل وقت تغليف الطلب من ٦ دقايق لدقيقتين."), requester: t(locale, "Karim Nabil", "كريم نبيل"), amount: 18500, when: t(locale, "Yesterday", "امبارح") },
    { id: "a4", kind: "leave", title: t(locale, "Annual leave — 5 days", "إجازة سنوية — ٥ أيام"), detail: t(locale, "26–30 Dec, support shifts already covered by Dina.", "٢٦–٣٠ ديسمبر، دينا هتغطي شيفتات الدعم."), requester: t(locale, "Hana Mostafa", "هنا مصطفى"), when: t(locale, "Yesterday", "امبارح") },
  ]);
  const [decided, setDecided] = useState<Array<{ approval: Approval; ok: boolean }>>([]);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const total = queue.length + decided.length;
  const decide = (approval: Approval, ok: boolean, why?: string) => {
    onDecision?.(approval, ok, why);
    setQueue((q) => q.filter((x) => x.id !== approval.id));
    setDecided((d) => [{ approval, ok }, ...d]);
    setRejecting(null); setReason("");
    toast.push(ok ? "success" : "info",
      ok ? t(locale, "Approved", "اتعتمد") : t(locale, "Rejected", "اترفض"),
      { body: approval.title, actionLabel: t(locale, "Undo", "تراجع"),
        onAction: () => { setQueue((q) => [approval, ...q]); setDecided((d) => d.filter((x) => x.approval.id !== approval.id)); } });
  };
  const kindMeta: Record<Approval["kind"], { icon: LucideIcon; en: string; ar: string; color: string }> = {
    refund: { icon: Wallet, en: "Refund", ar: "استرجاع", color: gui.danger },
    discount: { icon: BadgeCheck, en: "Discount", ar: "خصم", color: gui.accent },
    expense: { icon: Building2, en: "Expense", ar: "مصروف", color: "#2563eb" },
    leave: { icon: UserRound, en: "Leave", ar: "إجازة", color: "#7c3aed" },
  };
  return (
    <AppShell locale={locale} activeNav={4} title={t(locale, "Approvals", "الاعتمادات")}
      subtitle={t(locale, "Decisions waiting for you, oldest last.", "قرارات مستنياك، الأحدث فوق.")}>
      {toast.viewport}
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <StatCard locale={locale} variant="compact" icon={BadgeCheck} label={t(locale, "Waiting", "مستنيين قرارك")} value={fmtNum(queue.length, locale)} />
        <StatCard locale={locale} variant="compact" icon={Check} label={t(locale, "Decided today", "اتحسموا النهاردة")} value={fmtNum(decided.length, locale)} />
        <div className="flex items-center gap-4 p-4" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
          <ProgressRing locale={locale} size={64} value={total ? Math.round((decided.length / total) * 100) : 100} />
          <p className="text-sm font-extrabold leading-snug">{t(locale, "of today's queue cleared", "من قائمة النهاردة خلصت")}</p>
        </div>
      </div>

      {queue.length === 0 ? (
        <section style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
          <EmptyState locale={locale} variant="success"
            title={t(locale, "Queue cleared 🎉", "القائمة خلصت 🎉")}
            hint={t(locale, "Every request has a decision. New ones will land here.", "كل الطلبات اتاخد فيها قرار. أي طلب جديد هيظهر هنا.")} />
        </section>
      ) : (
        <ul className="grid gap-3">
          {queue.map((approval) => {
            const meta = kindMeta[approval.kind];
            return (
              <li key={approval.id} className="p-5" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
                <div className="flex flex-wrap items-start gap-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: soft(meta.color, 13), color: meta.color }}>
                    <meta.icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-56 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-black">
                      {approval.title}
                      <span className="rounded-full px-2 py-0.5 text-[11px] font-extrabold" style={{ background: soft(meta.color, 13), color: meta.color }}>
                        {t(locale, meta.en, meta.ar)}
                      </span>
                    </p>
                    <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: gui.muted }}>{approval.detail}</p>
                    <p className="mt-2 flex items-center gap-2 text-xs font-bold" style={{ color: gui.muted }}>
                      <Avatar name={approval.requester} size={22} /> {approval.requester} · {approval.when}
                    </p>
                  </div>
                  {approval.amount !== undefined && (
                    <p className="text-lg font-black">{fmtMoney(approval.amount, locale)}</p>
                  )}
                </div>
                {rejecting === approval.id ? (
                  <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); decide(approval, false, reason); }}>
                    <input autoFocus value={reason} onChange={(e) => setReason(e.target.value)} required
                      placeholder={t(locale, "Why are you rejecting this? The requester will see it.", "ليه هترفض؟ صاحب الطلب هيشوف السبب.")}
                      aria-label={t(locale, "Rejection reason", "سبب الرفض")}
                      className="min-w-60 flex-1 px-3.5 py-2.5 text-sm font-semibold outline-none" style={inputStyle} />
                    <button type="submit" className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-extrabold text-white" style={{ background: gui.danger }}>
                      <X className="size-4" aria-hidden />{t(locale, "Confirm reject", "أكّد الرفض")}
                    </button>
                    <button type="button" className="rounded-full px-4 py-2.5 text-sm font-extrabold" style={ghostBtn} onClick={() => setRejecting(null)}>
                      {t(locale, "Back", "رجوع")}
                    </button>
                  </form>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold transition hover:-translate-y-px" style={primaryBtn}
                      onClick={() => decide(approval, true)}>
                      <Check className="size-4" aria-hidden />{t(locale, "Approve", "اعتمد")}
                    </button>
                    <button className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold transition hover:-translate-y-px"
                      style={{ border: `1px solid ${soft(gui.danger, 50)}`, color: gui.danger, background: gui.surface }}
                      onClick={() => setRejecting(approval.id)}>
                      <X className="size-4" aria-hidden />{t(locale, "Reject", "ارفض")}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {decided.length > 0 && (
        <section className="mt-5 p-5" style={{ background: gui.surface, border: `1px solid ${gui.line}`, borderRadius: gui.radius }}>
          <h3 className="mb-3 font-black">{t(locale, "Decided", "اتحسموا")}</h3>
          <ul className="grid gap-2 text-sm font-semibold">
            {decided.map(({ approval, ok }) => (
              <li key={approval.id} className="flex items-center gap-2.5">
                <span className="grid size-6 shrink-0 place-items-center rounded-full"
                  style={{ background: soft(ok ? gui.success : gui.danger, 14), color: ok ? gui.success : gui.danger }}>
                  {ok ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}
                </span>
                <span className="flex-1 truncate">{approval.title}</span>
                <span style={{ color: gui.muted }}>{ok ? t(locale, "Approved", "اتعتمد") : t(locale, "Rejected", "اترفض")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AppShell>
  );
}
