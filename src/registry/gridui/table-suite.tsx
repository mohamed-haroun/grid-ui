/**
 * @gridui
 * name: table-suite
 * title: Table suite — six professional tables
 * titleAr: مجموعة جداول — ستة جداول احترافية
 * description: Six distinct free tables, not colour swaps: orders (fulfilment + payment + channel), employees (department, attendance, performance, contact), products (art tiles, stock health, margin), finance ledger (debit/credit, running balance, reconciliation, totals), inline-editable price list (validation, dirty tracking, save/undo, spreadsheet keys) and a collapsible tree table (rollups, ancestor-aware search, cascading selection). Every table: tolerant Arabic search, filter chips with counts, sorting, selection with meaningful bulk actions, loading/empty/error via the state prop, pagination, mobile cards or safe scrolling, full keyboard support, Arabic RTL and English LTR, formatted numbers/currency, realistic fictional Egyptian demo data. ستة جداول مختلفة فعلًا مش نسخ لونية: طلبات (تنفيذ ودفع وقناة)، موظفون (قسم وحضور وأداء وتواصل)، منتجات (بلاطات فنية وصحة مخزون وهامش)، دفتر مالي (مدين ودائن ورصيد جارٍ وتسوية وإجماليات)، جدول تحرير مباشر (تحقق وتتبع تعديلات وحفظ وتراجع وكيبورد جداول)، وجدول شجري قابل للطي (تجميعات وبحث يفتح الأسلاف وتحديد متسلسل). كل جدول: بحث عربي متسامح، فلاتر بعدّادات، ترتيب، تحديد وإجراءات جماعية حقيقية، حالات تحميل/فراغ/خطأ من prop اسمها state، صفحات، بطاقات موبايل أو تمرير آمن، دعم كيبورد كامل، عربي RTL وإنجليزي LTR، أرقام وعملة منسقة، وبيانات مصرية واقعية خيالية.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives, status-badge
 * categories: data
 * variants: orders, employees, products, finance, editable, tree
 */
import {
  useEffect, useMemo, useRef, useState,
  type KeyboardEvent, type ReactNode,
} from "react";
import {
  ArrowDown, ArrowUp, ArrowUpDown, Armchair, Baby, BadgeCheck, Banknote, Boxes,
  Briefcase, Building2, Check, ChevronDown,
  ChevronLeft, ChevronRight, CircleCheck, ClipboardList, Clock3, Coffee, Copy,
  Download, Eye, EyeOff, Flower2, FolderTree, Footprints, HandCoins, Headphones, Lamp, Mail, MapPin,
  MessageCircle, Package, PackageCheck, Percent, Phone, Plus, Printer, ReceiptText,
  RotateCcw, Save, Scale, Search, Send, Shirt, ShoppingBag, Smartphone, Sparkles,
  Star, Store, Trash2, TrendingUp, Truck, Undo2, UserCheck, Users, Wallet, Watch,
  X, type LucideIcon,
} from "lucide-react";
import {
  AsyncBoundary, Avatar, Button, Card, Checkbox, GuiRoot, IconButton, ProgressBar,
  download, fmtDate, fmtMoney, fmtNum, t, toCsv,
  type AsyncState, type GuiCommonProps, type Lang,
} from "./primitives";
import { StatusBadge, type StatusKey, type StatusTone } from "./status-badge";

/* ================================================================== shared */

export const TABLE_SUITE_VARIANTS = [
  "orders", "employees", "products", "finance", "editable", "tree",
] as const;
export type TableSuiteVariant = (typeof TABLE_SUITE_VARIANTS)[number];

/** Common props for every table in the suite. All render demo data with zero props. */
export interface TableSuiteProps<Row> extends GuiCommonProps {
  /** Your rows. Omit for the built-in fictional Egyptian demo data. */
  rows?: Row[];
  /** loading / empty / error / ready — drive it from your fetch state. */
  state?: AsyncState;
  title?: string;
  subtitle?: string;
  pageSize?: number;
  onRetry?: () => void;
  onRowClick?: (row: Row) => void;
  /** Fired after a bulk action runs locally (optimistic). Wire your API here. */
  onBulkAction?: (action: string, ids: string[]) => void;
}

/* Density: 36px controls, 32px chips — same data-surface rhythm as resource-table.
   `!` because gui-* CSS is unlayered and beats Tailwind's layered utilities. */
const BTN = "min-h-9! px-3! py-0! text-[13px]! font-semibold!";
const INPUT = "h-9! min-h-9! py-0! text-sm! leading-normal! max-sm:h-10! max-sm:text-base!";
const CHIP = "min-h-8! shrink-0! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!";
const ICON = "size-8! max-sm:size-9!";
const TD = { padding: ".6rem .75rem", lineHeight: 1.45 } as const;
const TH = { padding: ".4rem .75rem", fontSize: ".75rem", fontWeight: 600 } as const;

/**
 * Tolerant Arabic matching: diacritics, ة/ه, ى/ي, إأآ/ا, ؤ/و, ئ/ي and
 * Eastern digits (٠١٢٣) all fold together, spaces/dashes are ignored —
 * so "احمد الشاذلى", "أحمد الشاذلي" and "01001234567" all find the row.
 */
export const normalizeArabic = (v: string) => v.toLowerCase()
  .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
  .replace(/[ً-ٰٟ]/g, "")
  .replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[إأآ]/g, "ا")
  .replace(/ؤ/g, "و").replace(/ئ/g, "ي")
  .replace(/[\s\-()_]/g, "");

const matches = (query: string, haystack: string) => {
  const q = normalizeArabic(query.trim());
  return !q || normalizeArabic(haystack).includes(q);
};

/** Parse a typed amount: accepts ١٢٣٤, 1,234, 1234.5 — returns NaN when invalid. */
const parseAmount = (v: string) => {
  const clean = v.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[,\s_]/g, "").replace(/٫/g, ".");
  return clean === "" || clean === "-" ? NaN : Number(clean);
};

const fmtPct = (v: number, lang: Lang) =>
  new Intl.NumberFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US",
    { style: "percent", maximumFractionDigits: 0 }).format(v / 100);

const pick = (lang: Lang, ar: string, en: string) => (lang === "ar" ? ar : en);

interface SortState { key: string; dir: 1 | -1 }

function useSuite<Row extends { id: string }>(opts: {
  rows: Row[];
  pageSize: number;
  lang: Lang;
  searchText: (row: Row) => string;
  filterOf: (row: Row) => string;
  extraFilter?: (row: Row) => boolean;
  resetKey?: string;
  sortValue: (row: Row, key: string) => string | number;
  initialSort: SortState;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState<SortState>(opts.initialSort);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => opts.rows.filter((r) =>
    (filter === "all" || opts.filterOf(r) === filter) &&
    (!opts.extraFilter || opts.extraFilter(r)) &&
    matches(query, opts.searchText(r))),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [opts.rows, filter, query, opts.resetKey]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const va = opts.sortValue(a, sort.key), vb = opts.sortValue(b, sort.key);
    const cmp = typeof va === "number" && typeof vb === "number"
      ? va - vb : String(va).localeCompare(String(vb), opts.lang);
    return cmp * sort.dir;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [filtered, sort, opts.lang]);

  const pages = Math.max(1, Math.ceil(sorted.length / opts.pageSize));
  const safePage = Math.min(page, pages - 1);
  const view = sorted.slice(safePage * opts.pageSize, safePage * opts.pageSize + opts.pageSize);
  useEffect(() => { setPage(0); }, [query, filter, opts.resetKey]);

  const toggleSort = (key: string) =>
    setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : 1 }));
  const toggle = (id: string) => setSelected((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const viewIds = view.map((r) => r.id);
  const allChecked = viewIds.length > 0 && viewIds.every((id) => selected.has(id));
  const someChecked = viewIds.some((id) => selected.has(id));
  const togglePage = (on: boolean) => setSelected((prev) => {
    const next = new Set(prev);
    viewIds.forEach((id) => (on ? next.add(id) : next.delete(id)));
    return next;
  });

  return {
    query, setQuery, filter, setFilter, sort, toggleSort,
    page: safePage, setPage, pages, view, filtered, sorted,
    selected, setSelected, toggle, allChecked, someChecked, togglePage,
    clearFilters: () => { setQuery(""); setFilter("all"); },
    hasFilters: query.trim() !== "" || filter !== "all",
  };
}

/** Arrow keys walk visible rows (table or cards); Enter activates, Space selects. */
function rowKeyDown(
  e: KeyboardEvent<HTMLElement>,
  handlers: { onActivate?: () => void; onToggle?: () => void },
) {
  if (e.target !== e.currentTarget) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const root = e.currentTarget.closest("[data-suite-root]");
    if (!root) return;
    const rows = [...root.querySelectorAll<HTMLElement>("[data-suite-row]")]
      .filter((el) => el.getClientRects().length > 0);
    const i = rows.indexOf(e.currentTarget);
    rows[i + (e.key === "ArrowDown" ? 1 : -1)]?.focus();
  } else if (e.key === "Enter" && handlers.onActivate) {
    e.preventDefault(); handlers.onActivate();
  } else if (e.key === " " && handlers.onToggle) {
    e.preventDefault(); handlers.onToggle();
  }
}

function SortTh({ lang, label, sortKey, sort, onSort, align = "start", style }: {
  lang: Lang; label: string; sortKey: string; sort: SortState;
  onSort: (key: string) => void; align?: "start" | "end" | "center";
  style?: React.CSSProperties;
}) {
  const active = sort.key === sortKey;
  return (
    <th scope="col" aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
      style={{ ...TH, textAlign: align, ...style }}>
      <button type="button"
        className="-mx-1 flex h-8 w-[calc(100%+.5rem)] items-center gap-1 whitespace-nowrap rounded-md px-1 text-xs font-semibold normal-case tracking-normal transition-colors hover:text-[var(--gui-ink)]"
        style={{
          color: active ? "var(--gui-brand-strong)" : undefined,
          justifyContent: align === "end" ? "flex-end" : align === "center" ? "center" : "flex-start",
        }}
        aria-label={t(lang,
          `Sort by ${label}${active ? (sort.dir === 1 ? ", ascending" : ", descending") : ""}`,
          `رتّب حسب ${label}${active ? (sort.dir === 1 ? "، تصاعدي" : "، تنازلي") : ""}`)}
        onClick={() => onSort(sortKey)}>
        {label}
        {active
          ? (sort.dir === 1 ? <ArrowUp size={14} aria-hidden /> : <ArrowDown size={14} aria-hidden />)
          : <ArrowUpDown size={13} aria-hidden style={{ opacity: .4 }} />}
      </button>
    </th>
  );
}

const PlainTh = ({ children, align = "start", style }: {
  children: ReactNode; align?: "start" | "end" | "center"; style?: React.CSSProperties;
}) => <th scope="col" style={{ ...TH, textAlign: align, ...style }}>{children}</th>;

function CheckTh({ lang, checked, indeterminate, onChange }: {
  lang: Lang; checked: boolean; indeterminate: boolean; onChange: (on: boolean) => void;
}) {
  return (
    <th scope="col" style={{ width: 44, padding: ".35rem .5rem .35rem .85rem" }}>
      <Checkbox aria-label={t(lang, "Select all on this page", "حدّد كل اللي في الصفحة")}
        checked={checked} indeterminate={indeterminate}
        onChange={(e) => onChange(e.target.checked)} />
    </th>
  );
}

const CheckTd = ({ lang, id, label, checked, onToggle }: {
  lang: Lang; id: string; label?: string; checked: boolean; onToggle: () => void;
}) => (
  <td style={{ padding: ".55rem .5rem .55rem .85rem" }} onClick={(e) => e.stopPropagation()}>
    <Checkbox aria-label={label ?? t(lang, `Select row ${id}`, `حدّد الصف ${id}`)}
      checked={checked} onChange={onToggle} />
  </td>
);

export interface SuiteKpi {
  icon: LucideIcon; label: string; value: string; hint?: ReactNode;
  tone?: "brand" | "success" | "warning" | "danger" | "info" | "accent";
}
const KPI_TONE: Record<NonNullable<SuiteKpi["tone"]>, string> = {
  brand: "var(--gui-brand-strong)", success: "var(--gui-success)",
  warning: "var(--gui-warning)", danger: "var(--gui-danger)",
  info: "var(--gui-info)", accent: "var(--gui-accent-strong)",
};

function KpiStrip({ items }: { items: SuiteKpi[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 px-4 pb-3 sm:px-5 lg:grid-cols-4">
      {items.map((k) => (
        <div key={k.label} className="gui-inset min-w-0 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-xs font-bold gui-muted">
            <k.icon size={14} aria-hidden style={{ color: KPI_TONE[k.tone ?? "brand"] }} />
            <span className="truncate">{k.label}</span>
          </p>
          <p className="gui-num mt-0.5 truncate text-lg font-extrabold leading-tight">{k.value}</p>
          {k.hint && <div className="mt-1 text-xs leading-relaxed gui-muted">{k.hint}</div>}
        </div>
      ))}
    </div>
  );
}

interface ChipOption { value: string; label: string; count: number }

function SuiteShell(props: {
  lang: Lang; dir?: "rtl" | "ltr"; className?: string;
  title: string; subtitle: string;
  kpis?: SuiteKpi[];
  primaryAction?: ReactNode;
  search: { value: string; onChange: (v: string) => void; placeholder: string; label: string };
  chips?: { value: string; options: ChipOption[]; onChange: (v: string) => void; label: string };
  toolbarExtra?: ReactNode;
  bulk?: { count: number; onClear: () => void; children: ReactNode } | null;
  notice?: { text: string; actionLabel?: string; onAction?: () => void; onDismiss: () => void } | null;
  state: AsyncState; onRetry?: () => void;
  isEmpty: boolean; emptyTitle: string; emptyHint: string;
  hasFilters: boolean; onClearFilters: () => void;
  pagination?: {
    page: number; pages: number; total: number; pageSize: number;
    onPage: (p: number) => void;
  } | null;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const { lang } = props;
  const pg = props.pagination;
  return (
    <GuiRoot lang={lang} dir={props.dir} className={`min-w-0 max-w-full ${props.className ?? ""}`}>
      <Card className="min-w-0 overflow-hidden">
        <div data-suite-root className="min-w-0">
          {/* header */}
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 pb-3 pt-4 sm:px-5">
            <div className="me-auto grid min-w-0 leading-tight">
              <h3 className="truncate text-base font-bold">{props.title}</h3>
              <p className="text-[13px] leading-relaxed gui-muted" aria-live="polite">{props.subtitle}</p>
            </div>
            {props.primaryAction}
          </div>

          {props.kpis && props.state === "ready" && <KpiStrip items={props.kpis} />}

          {/* toolbar: search + filter chips + extras */}
          <div className="flex min-w-0 flex-wrap items-center gap-2 px-4 pb-3 sm:px-5">
            <label className="relative min-w-0 flex-1 basis-full sm:basis-56 sm:max-w-72">
              <Search size={16} aria-hidden className="absolute top-1/2 -translate-y-1/2"
                style={{ insetInlineStart: ".65rem", color: "var(--gui-faint)" }} />
              <input type="search" className={`gui-input ${INPUT}`}
                style={{ paddingInlineStart: "2.15rem", paddingInlineEnd: props.search.value ? "2.4rem" : undefined }}
                value={props.search.value} onChange={(e) => props.search.onChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && props.search.value) {
                    e.stopPropagation(); props.search.onChange("");
                  }
                }}
                placeholder={props.search.placeholder} aria-label={props.search.label} />
              {props.search.value && (
                <button type="button" aria-label={t(lang, "Clear search", "امسح البحث")}
                  onClick={(e) => {
                    props.search.onChange("");
                    e.currentTarget.closest("label")?.querySelector("input")?.focus();
                  }}
                  className="absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md"
                  style={{ insetInlineEnd: ".15rem", color: "var(--gui-faint)" }}>
                  <X size={15} aria-hidden />
                </button>
              )}
            </label>
            {props.chips && (
              <div className="-mx-1 flex min-w-0 flex-1 flex-wrap items-center gap-1.5 px-1 py-1"
                style={{ scrollbarWidth: "none", scrollPaddingInlineEnd: "1rem" }}
                role="group" aria-label={props.chips.label}>
                {props.chips.options.map((o) => (
                  <button key={o.value} type="button" className={`gui-chip ${CHIP}`}
                    data-active={props.chips!.value === o.value}
                    aria-pressed={props.chips!.value === o.value}
                    onClick={() => props.chips!.onChange(o.value)}>
                    {o.label}
                    <span className="gui-count gui-num">{fmtNum(o.count, lang)}</span>
                  </button>
                ))}
                {/* Trailing spacer: flex scroll containers drop end-padding in
                    some browsers, which clips the last chip — this keeps it whole. */}
                <span aria-hidden className="w-3 flex-none" />
              </div>
            )}
            {props.toolbarExtra}
          </div>

          {/* bulk action bar */}
          {props.bulk && props.bulk.count > 0 && (
            <div className="gui-rise mx-4 mb-3 flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 sm:mx-5"
              style={{ background: "var(--gui-brand-soft)", border: "1px solid color-mix(in srgb, var(--gui-brand) 35%, transparent)" }}
              role="region" aria-label={t(lang, "Bulk actions", "إجراءات جماعية")}>
              <strong className="text-[13px] font-bold" style={{ color: "var(--gui-brand-strong)" }} aria-live="polite">
                {t(lang, `${props.bulk.count} selected`, `تم تحديد ${fmtNum(props.bulk.count, lang)}`)}
              </strong>
              <span className="flex flex-wrap items-center gap-1.5">{props.bulk.children}</span>
              <button type="button" onClick={props.bulk.onClear}
                className="ms-auto inline-flex min-h-8 items-center gap-1 px-1 text-[13px] font-semibold underline underline-offset-2">
                <X size={14} aria-hidden />{t(lang, "Clear selection", "إلغاء التحديد")}
              </button>
            </div>
          )}

          {/* notice / undo */}
          {props.notice && (
            <div className="mx-4 mb-3 flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold sm:mx-5"
              style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }}
              role="status">
              <CircleCheck size={16} aria-hidden className="flex-none" />
              <span className="min-w-0">{props.notice.text}</span>
              {props.notice.actionLabel && props.notice.onAction && (
                <button type="button" onClick={props.notice.onAction}
                  className="inline-flex min-h-8 items-center gap-1 px-1 font-bold underline underline-offset-2">
                  <Undo2 size={14} aria-hidden />{props.notice.actionLabel}
                </button>
              )}
              <button type="button" onClick={props.notice.onDismiss}
                aria-label={t(lang, "Dismiss", "إغلاق")}
                className="ms-auto grid size-8 place-items-center rounded-md">
                <X size={15} aria-hidden />
              </button>
            </div>
          )}

          {/* body */}
          {props.state !== "ready" ? (
            <div className="px-5 py-4">
              <AsyncBoundary state={props.state} lang={lang} onRetry={props.onRetry}
                emptyTitle={props.emptyTitle} emptyHint={props.emptyHint}>{null}</AsyncBoundary>
            </div>
          ) : props.isEmpty ? (
            <AsyncBoundary state="empty" lang={lang}
              emptyTitle={props.emptyTitle} emptyHint={props.emptyHint}
              emptyAction={props.hasFilters && (
                <Button variant="soft" size="sm" className={BTN} onClick={props.onClearFilters}>
                  {t(lang, "Clear filters", "امسح الفلاتر")}
                </Button>
              )}>{null}</AsyncBoundary>
          ) : props.children}

          {props.footer}

          {/* pagination */}
          {pg && props.state === "ready" && !props.isEmpty && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t px-4 py-2.5 text-[13px] sm:px-5"
              style={{ borderColor: "var(--gui-line)" }}>
              <span className="gui-muted">
                {t(lang,
                  `Showing ${pg.page * pg.pageSize + 1}–${Math.min(pg.total, (pg.page + 1) * pg.pageSize)} of ${pg.total}`,
                  `عرض ${fmtNum(pg.page * pg.pageSize + 1, lang)}–${fmtNum(Math.min(pg.total, (pg.page + 1) * pg.pageSize), lang)} من ${fmtNum(pg.total, lang)}`)}
              </span>
              <nav className="ms-auto flex items-center gap-1" aria-label={t(lang, "Pagination", "الصفحات")}>
                <IconButton label={t(lang, "Previous page", "الصفحة اللي قبلها")} className={ICON}
                  disabled={pg.page === 0} onClick={() => pg.onPage(pg.page - 1)}>
                  <ChevronLeft size={17} aria-hidden className="rtl:rotate-180" />
                </IconButton>
                {Array.from({ length: pg.pages }, (_, i) => i)
                  .filter((i) => pg.pages <= 7 || i === 0 || i === pg.pages - 1 || Math.abs(i - pg.page) <= 1)
                  .flatMap((i, idx, arr) => (idx > 0 && i - arr[idx - 1] > 1 ? [-1, i] : [i]))
                  .map((i) => i === -1 ? (
                    <span key="ellipsis" aria-hidden className="px-1 gui-faint">…</span>
                  ) : (
                    <button key={i} type="button" aria-current={i === pg.page ? "page" : undefined}
                      aria-label={t(lang, `Page ${i + 1}`, `صفحة ${fmtNum(i + 1, lang)}`)}
                      onClick={() => pg.onPage(i)}
                      className="gui-page-btn gui-num grid size-8 min-w-8! min-h-8! place-items-center rounded-md text-[13px] font-semibold transition-colors hover:bg-[var(--gui-surface-2)] max-sm:size-9 max-sm:min-w-9! max-sm:min-h-9!"
                      style={i === pg.page
                        ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)" }
                        : { color: "var(--gui-muted)" }}>
                      {fmtNum(i + 1, lang)}
                    </button>
                  ))}
                <IconButton label={t(lang, "Next page", "الصفحة اللي بعدها")} className={ICON}
                  disabled={pg.page >= pg.pages - 1} onClick={() => pg.onPage(pg.page + 1)}>
                  <ChevronRight size={17} aria-hidden className="rtl:rotate-180" />
                </IconButton>
              </nav>
            </div>
          )}
        </div>
      </Card>
    </GuiRoot>
  );
}

const exportCsv = (filename: string, rows: Array<Record<string, unknown>>) =>
  download(filename, toCsv(rows), "text/csv;charset=utf-8");

const countBy = <Row,>(rows: Row[], of: (r: Row) => string) => {
  const map = new Map<string, number>();
  rows.forEach((r) => map.set(of(r), (map.get(of(r)) ?? 0) + 1));
  return map;
};

/* ============================================================ 1 · orders */

export type FulfilmentStatus = "new" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "paid" | "partial" | "pending" | "overdue";
export type OrderChannel = "store" | "whatsapp" | "instagram" | "phone";

export interface SuiteOrderLine { name: string; nameEn: string; qty: number; price: number }
export interface SuiteOrder {
  id: string;
  customer: string; customerEn: string; phone: string;
  city: string; cityEn: string;
  channel: OrderChannel;
  fulfilment: FulfilmentStatus;
  payment: PaymentStatus;
  paymentMethod: string; paymentMethodEn: string;
  paidAmount: number; shipping: number; total: number;
  date: string; promisedDate: string;
  lines: SuiteOrderLine[];
}

const FULFILMENT: Record<FulfilmentStatus, { ar: string; en: string; badge: StatusKey; step: number }> = {
  new: { ar: "جديد", en: "New", badge: "new", step: 0 },
  processing: { ar: "قيد التجهيز", en: "Preparing", badge: "processing", step: 1 },
  shipped: { ar: "تم الشحن", en: "Shipped", badge: "shipped", step: 2 },
  delivered: { ar: "تم التوصيل", en: "Delivered", badge: "delivered", step: 3 },
  cancelled: { ar: "ملغي", en: "Cancelled", badge: "cancelled", step: -1 },
};
const PAYMENT: Record<PaymentStatus, { ar: string; en: string; badge: StatusKey }> = {
  paid: { ar: "مدفوع", en: "Paid", badge: "paid" },
  partial: { ar: "مدفوع جزئيًا", en: "Partly paid", badge: "partial" },
  pending: { ar: "عند الاستلام", en: "Cash on delivery", badge: "pending" },
  overdue: { ar: "متأخر السداد", en: "Overdue", badge: "overdue" },
};
const CHANNEL: Record<OrderChannel, { ar: string; en: string; icon: LucideIcon }> = {
  store: { ar: "المتجر", en: "Store", icon: Store },
  whatsapp: { ar: "واتساب", en: "WhatsApp", icon: MessageCircle },
  instagram: { ar: "انستجرام", en: "Instagram", icon: Sparkles },
  phone: { ar: "مكالمة", en: "Phone", icon: Phone },
};

export const DEMO_SUITE_ORDERS: SuiteOrder[] = [
  { id: "ORD-2048", customer: "أحمد الشاذلي", customerEn: "Ahmed Elshazly", phone: "0100 123 4567", city: "مدينة نصر، القاهرة", cityEn: "Nasr City, Cairo", channel: "store", fulfilment: "processing", payment: "paid", paymentMethod: "بطاقة", paymentMethodEn: "Card", paidAmount: 4850, shipping: 60, total: 4850, date: "2026-12-16", promisedDate: "2026-12-18", lines: [{ name: "قميص كتان بيج — مقاس L", nameEn: "Beige linen shirt — L", qty: 2, price: 1450 }, { name: "بنطلون جبردين كحلي", nameEn: "Navy gabardine trousers", qty: 1, price: 1890 }] },
  { id: "ORD-2047", customer: "سارة محمود", customerEn: "Sara Mahmoud", phone: "0111 987 6543", city: "الدقي، الجيزة", cityEn: "Dokki, Giza", channel: "whatsapp", fulfilment: "new", payment: "pending", paymentMethod: "عند الاستلام", paymentMethodEn: "COD", paidAmount: 0, shipping: 50, total: 1290, date: "2026-12-16", promisedDate: "2026-12-19", lines: [{ name: "عباية مطرزة سوداء", nameEn: "Black embroidered abaya", qty: 1, price: 1240 }] },
  { id: "ORD-2046", customer: "محمود عبد الرحمن", customerEn: "Mahmoud Abdelrahman", phone: "0122 555 0184", city: "سموحة، الإسكندرية", cityEn: "Smouha, Alexandria", channel: "store", fulfilment: "shipped", payment: "partial", paymentMethod: "تحويل بنكي", paymentMethodEn: "Bank transfer", paidAmount: 6000, shipping: 120, total: 12750, date: "2026-12-15", promisedDate: "2026-12-17", lines: [{ name: "كرسي مكتب شبكي", nameEn: "Mesh office chair", qty: 4, price: 2750 }, { name: "مكتب خشب زان ١٤٠سم", nameEn: "Beech desk 140cm", qty: 1, price: 1630 }] },
  { id: "ORD-2045", customer: "نورهان خالد", customerEn: "Nourhan Khaled", phone: "0155 321 7788", city: "المنصورة", cityEn: "Mansoura", channel: "instagram", fulfilment: "delivered", payment: "overdue", paymentMethod: "عند الاستلام", paymentMethodEn: "COD", paidAmount: 0, shipping: 70, total: 640, date: "2026-12-12", promisedDate: "2026-12-14", lines: [{ name: "حقيبة يد جلد طبيعي", nameEn: "Leather handbag", qty: 1, price: 570 }] },
  { id: "ORD-2044", customer: "كريم سامي", customerEn: "Karim Samy", phone: "0109 876 1122", city: "طنطا", cityEn: "Tanta", channel: "store", fulfilment: "shipped", payment: "paid", paymentMethod: "فودافون كاش", paymentMethodEn: "Vodafone Cash", paidAmount: 3320, shipping: 65, total: 3320, date: "2026-12-14", promisedDate: "2026-12-16", lines: [{ name: "سماعات بلوتوث بعزل ضوضاء", nameEn: "Noise-cancelling earbuds", qty: 1, price: 2450 }, { name: "جراب حماية سيليكون", nameEn: "Silicone case", qty: 2, price: 402 }] },
  { id: "ORD-2043", customer: "هبة الله مصطفى", customerEn: "Hebatallah Mostafa", phone: "0114 222 9900", city: "أسيوط", cityEn: "Assiut", channel: "whatsapp", fulfilment: "processing", payment: "partial", paymentMethod: "إنستاباي", paymentMethodEn: "InstaPay", paidAmount: 1000, shipping: 85, total: 2100, date: "2026-12-14", promisedDate: "2026-12-18", lines: [{ name: "طقم ملايات قطن مصري", nameEn: "Egyptian cotton bedding set", qty: 1, price: 2015 }] },
  { id: "ORD-2042", customer: "عمر فاروق", customerEn: "Omar Farouk", phone: "0127 654 3321", city: "التجمع الخامس، القاهرة", cityEn: "New Cairo", channel: "store", fulfilment: "delivered", payment: "paid", paymentMethod: "بطاقة", paymentMethodEn: "Card", paidAmount: 899, shipping: 45, total: 899, date: "2026-12-11", promisedDate: "2026-12-13", lines: [{ name: "تيشيرت قطن أبيض ×٣", nameEn: "White cotton tees ×3", qty: 1, price: 854 }] },
  { id: "ORD-2041", customer: "ريم أشرف", customerEn: "Reem Ashraf", phone: "0106 111 4455", city: "الزقازيق", cityEn: "Zagazig", channel: "instagram", fulfilment: "new", payment: "pending", paymentMethod: "عند الاستلام", paymentMethodEn: "COD", paidAmount: 0, shipping: 70, total: 5640, date: "2026-12-16", promisedDate: "2026-12-20", lines: [{ name: "فستان سواريه ساتان", nameEn: "Satin evening dress", qty: 1, price: 4200 }, { name: "حذاء كعب جلد", nameEn: "Leather heels", qty: 1, price: 1370 }] },
  { id: "ORD-2040", customer: "يوسف ناصر", customerEn: "Youssef Nasser", phone: "0150 999 8877", city: "الإسماعيلية", cityEn: "Ismailia", channel: "phone", fulfilment: "cancelled", payment: "pending", paymentMethod: "عند الاستلام", paymentMethodEn: "COD", paidAmount: 0, shipping: 75, total: 1750, date: "2026-12-10", promisedDate: "2026-12-13", lines: [{ name: "جاكيت شتوي مبطن", nameEn: "Padded winter jacket", qty: 1, price: 1675 }] },
  { id: "ORD-2039", customer: "منى حسان", customerEn: "Mona Hassan", phone: "0112 333 2211", city: "بنها", cityEn: "Benha", channel: "whatsapp", fulfilment: "new", payment: "paid", paymentMethod: "إنستاباي", paymentMethodEn: "InstaPay", paidAmount: 980, shipping: 55, total: 980, date: "2026-12-16", promisedDate: "2026-12-19", lines: [{ name: "عطر عود ملكي ١٠٠مل", nameEn: "Royal oud perfume 100ml", qty: 1, price: 925 }] },
  { id: "ORD-2038", customer: "طارق عزيز", customerEn: "Tarek Aziz", phone: "0103 777 6655", city: "الفيوم", cityEn: "Fayoum", channel: "store", fulfilment: "processing", payment: "paid", paymentMethod: "بطاقة", paymentMethodEn: "Card", paidAmount: 7410, shipping: 90, total: 7410, date: "2026-12-13", promisedDate: "2026-12-17", lines: [{ name: "لابتوب مجدد ١٤ بوصة", nameEn: "Refurbished 14\" laptop", qty: 1, price: 7320 }] },
  { id: "ORD-2037", customer: "دينا وليد", customerEn: "Dina Walid", phone: "0128 444 1100", city: "بورسعيد", cityEn: "Port Said", channel: "instagram", fulfilment: "delivered", payment: "paid", paymentMethod: "فودافون كاش", paymentMethodEn: "Vodafone Cash", paidAmount: 2600, shipping: 80, total: 2600, date: "2026-12-09", promisedDate: "2026-12-12", lines: [{ name: "ساعة يد كلاسيك", nameEn: "Classic wrist watch", qty: 1, price: 2520 }] },
];

function FulfilmentSteps({ lang, status }: { lang: Lang; status: FulfilmentStatus }) {
  const meta = FULFILMENT[status];
  if (status === "cancelled") {
    return <StatusBadge status="cancelled" lang={lang} size="sm" className="whitespace-nowrap" />;
  }
  const labels = [
    t(lang, "New", "جديد"), t(lang, "Preparing", "تجهيز"),
    t(lang, "Shipped", "شحن"), t(lang, "Delivered", "توصيل"),
  ];
  return (
    <span className="grid gap-1.5">
      <StatusBadge status={meta.badge} lang={lang} size="sm" className="w-fit whitespace-nowrap"
        label={pick(lang, meta.ar, meta.en)} pulse={status === "new"} />
      <span className="flex items-center gap-1" role="img"
        aria-label={t(lang, `Step ${meta.step + 1} of 4: ${labels[meta.step]}`,
          `خطوة ${fmtNum(meta.step + 1, lang)} من 4: ${labels[meta.step]}`)}>
        {labels.map((label, i) => (
          <span key={label} aria-hidden className="h-1.5 w-7 rounded-full"
            style={{
              background: i <= meta.step ? "var(--gui-brand)" : "var(--gui-line-strong)",
              opacity: i <= meta.step ? 1 : .45,
            }} />
        ))}
      </span>
    </span>
  );
}

export interface OrdersTableProps extends TableSuiteProps<SuiteOrder> {
  /** Fired when fulfilment advances (row button or bulk). */
  onFulfilmentChange?: (ids: string[], next: FulfilmentStatus) => void;
}

export function OrdersTable(props: OrdersTableProps) {
  const { locale, lang = locale ?? "ar", dir, state = "ready", pageSize = 6 } = props;
  const [rows, setRows] = useState<SuiteOrder[]>(props.rows ?? DEMO_SUITE_ORDERS);
  useEffect(() => { if (props.rows) setRows(props.rows); }, [props.rows]);
  const [channel, setChannel] = useState<"all" | OrderChannel>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; undo?: () => void } | null>(null);

  const suite = useSuite({
    rows, pageSize, lang, resetKey: channel,
    searchText: (r) => [r.id, r.customer, r.customerEn, r.phone, r.city, r.cityEn,
      CHANNEL[r.channel].ar, CHANNEL[r.channel].en,
      ...r.lines.map((l) => `${l.name} ${l.nameEn}`)].join(" "),
    filterOf: (r) => r.fulfilment,
    extraFilter: (r) => channel === "all" || r.channel === channel,
    sortValue: (r, key) => key === "total" ? r.total
      : key === "customer" ? pick(lang, r.customer, r.customerEn)
      : key === "items" ? r.lines.reduce((s, l) => s + l.qty, 0)
      : r.date,
    initialSort: { key: "date", dir: -1 },
  });

  const counts = countBy(rows, (r) => r.fulfilment);
  const live = suite.filtered.filter((r) => r.fulfilment !== "cancelled");
  const revenue = live.reduce((s, r) => s + r.total, 0);
  const unpaid = live.reduce((s, r) => s + Math.max(0, r.total - r.paidAmount), 0);
  const awaiting = rows.filter((r) => r.fulfilment === "new" || r.fulfilment === "processing").length;

  const advance = (ids: string[], next: FulfilmentStatus, action: string) => {
    const before = rows;
    setRows(rows.map((r) => ids.includes(r.id) && r.fulfilment !== "cancelled"
      ? { ...r, fulfilment: next } : r));
    props.onFulfilmentChange?.(ids, next);
    props.onBulkAction?.(action, ids);
    setNotice({
      text: t(lang, `${ids.length} order(s) moved to “${FULFILMENT[next].en}”.`,
        `اتنقل ${fmtNum(ids.length, lang)} طلب لحالة «${FULFILMENT[next].ar}».`),
      undo: () => setRows(before),
    });
    suite.setSelected(new Set());
  };

  const printLabels = (ids: string[]) => {
    const chosen = rows.filter((r) => ids.includes(r.id));
    exportCsv("shipping-labels.csv", chosen.map((r) => ({
      [t(lang, "Order", "الطلب")]: r.id,
      [t(lang, "Customer", "العميل")]: pick(lang, r.customer, r.customerEn),
      [t(lang, "Phone", "الموبايل")]: r.phone,
      [t(lang, "City", "المدينة")]: pick(lang, r.city, r.cityEn),
      [t(lang, "Collect (EGP)", "المطلوب تحصيله")]: Math.max(0, r.total - r.paidAmount),
    })));
    props.onBulkAction?.("print-labels", ids);
    setNotice({ text: t(lang, `Shipping labels for ${ids.length} order(s) downloaded.`,
      `اتنزّلت بوالص شحن ${fmtNum(ids.length, lang)} طلب.`) });
  };

  const nextStep = (s: FulfilmentStatus): FulfilmentStatus | null =>
    s === "new" ? "processing" : s === "processing" ? "shipped"
    : s === "shipped" ? "delivered" : null;

  const detail = (r: SuiteOrder) => (
    <div className="grid gap-2">
      <ul className="grid gap-1">
        {r.lines.map((l) => (
          <li key={l.name} className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
            <span className="min-w-0 flex-1">{pick(lang, l.name, l.nameEn)}</span>
            <span className="gui-num gui-muted">×{fmtNum(l.qty, lang)}</span>
            <strong className="gui-num">{fmtMoney(l.qty * l.price, lang)}</strong>
          </li>
        ))}
        <li className="flex flex-wrap items-baseline gap-x-2 border-t pt-1.5 text-[13px]"
          style={{ borderColor: "var(--gui-line)" }}>
          <span className="flex-1 gui-muted">{t(lang, "Shipping", "الشحن")}</span>
          <span className="gui-num">{fmtMoney(r.shipping, lang)}</span>
        </li>
        <li className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
          <span className="flex-1 gui-muted">
            {t(lang, "Promised delivery", "ميعاد التوصيل المتفق عليه")}:{" "}
            <span className="gui-num">{fmtDate(r.promisedDate, lang)}</span>
          </span>
          <strong className="gui-num">{fmtMoney(r.total, lang)}</strong>
        </li>
      </ul>
    </div>
  );

  const customerCell = (r: SuiteOrder) => (
    <span className="flex min-w-36 items-center gap-2.5">
      <Avatar name={pick(lang, r.customer, r.customerEn)} size={34} />
      <span className="grid min-w-0 leading-tight">
        <strong className="truncate text-sm font-semibold">{pick(lang, r.customer, r.customerEn)}</strong>
        <span className="gui-ltr gui-num text-xs gui-muted"
          style={{ textAlign: lang === "ar" ? "right" : "left" }}>{r.phone}</span>
        <span className="flex items-center gap-1 truncate text-xs gui-muted">
          <MapPin size={11} aria-hidden className="flex-none" />{pick(lang, r.city, r.cityEn)}
        </span>
      </span>
    </span>
  );

  const paymentCell = (r: SuiteOrder) => (
    <span className="grid justify-items-start gap-1">
      <StatusBadge status={PAYMENT[r.payment].badge} lang={lang} size="sm"
        className="w-fit whitespace-nowrap" label={pick(lang, PAYMENT[r.payment].ar, PAYMENT[r.payment].en)}
        pulse={r.payment === "overdue"} />
      <span className="text-xs gui-muted">
        {pick(lang, r.paymentMethod, r.paymentMethodEn)}
        {r.paidAmount > 0 && r.paidAmount < r.total && (
          <> · {t(lang, "paid", "اتدفع")} <span className="gui-num">{fmtMoney(r.paidAmount, lang)}</span></>
        )}
      </span>
    </span>
  );

  return (
    <SuiteShell
      lang={lang} dir={dir} className={props.className} state={state} onRetry={props.onRetry}
      title={props.title ?? t(lang, "Orders", "طلبات المتجر")}
      subtitle={props.subtitle ?? t(lang,
        `${suite.filtered.length} of ${rows.length} orders · ${fmtMoney(revenue, lang)} in view`,
        `${fmtNum(suite.filtered.length, lang)} من ${fmtNum(rows.length, lang)} طلب · قيمة المعروض ${fmtMoney(revenue, lang)}`)}
      kpis={[
        { icon: Banknote, label: t(lang, "Revenue in view", "قيمة الطلبات المعروضة"),
          value: fmtMoney(revenue, lang), tone: "success",
          hint: t(lang, `Average order ${fmtMoney(live.length ? revenue / live.length : 0, lang)}`,
            `متوسط الطلب ${fmtMoney(live.length ? revenue / live.length : 0, lang)}`) },
        { icon: PackageCheck, label: t(lang, "Awaiting fulfilment", "بانتظار التنفيذ"),
          value: fmtNum(awaiting, lang), tone: "warning",
          hint: t(lang, "New + preparing, all channels", "جديد + قيد التجهيز من كل القنوات") },
        { icon: Wallet, label: t(lang, "Still to collect", "لسه هيتحصّل"),
          value: fmtMoney(unpaid, lang), tone: unpaid > 0 ? "danger" : "success",
          hint: t(lang, "COD and part-payments in view", "دفع عند الاستلام ودفعات جزئية") },
        { icon: Truck, label: t(lang, "Delivered", "تم توصيلها"),
          value: fmtNum(counts.get("delivered") ?? 0, lang), tone: "info",
          hint: t(lang, `of ${rows.length} orders overall`, `من إجمالي ${fmtNum(rows.length, lang)} طلب`) },
      ]}
      search={{
        value: suite.query, onChange: suite.setQuery,
        placeholder: t(lang, "Search name, phone, order, product…", "دوّر بالاسم أو الموبايل أو المنتج…"),
        label: t(lang, "Search orders", "ابحث في الطلبات"),
      }}
      chips={{
        value: suite.filter, onChange: suite.setFilter,
        label: t(lang, "Filter by fulfilment", "فلتر بحالة التنفيذ"),
        options: [
          { value: "all", label: t(lang, "All", "الكل"), count: rows.length },
          ...(Object.keys(FULFILMENT) as FulfilmentStatus[]).map((s) => ({
            value: s, label: pick(lang, FULFILMENT[s].ar, FULFILMENT[s].en),
            count: counts.get(s) ?? 0,
          })),
        ],
      }}
      toolbarExtra={(
        <label className="flex items-center gap-2 text-[13px] gui-muted">
          <span className="sr-only">{t(lang, "Channel", "القناة")}</span>
          <select className={`gui-input ${INPUT} w-auto! text-[13px]!`}
            style={{ paddingInlineStart: ".6rem" }} value={channel}
            onChange={(e) => setChannel(e.target.value as "all" | OrderChannel)}
            aria-label={t(lang, "Filter by channel", "فلتر بقناة البيع")}>
            <option value="all">{t(lang, "All channels", "كل القنوات")}</option>
            {(Object.keys(CHANNEL) as OrderChannel[]).map((c) => (
              <option key={c} value={c}>{pick(lang, CHANNEL[c].ar, CHANNEL[c].en)}</option>
            ))}
          </select>
        </label>
      )}
      bulk={suite.selected.size ? {
        count: suite.selected.size, onClear: () => suite.setSelected(new Set()),
        children: (<>
          <Button variant="soft" size="sm" className={BTN}
            onClick={() => advance([...suite.selected], "processing", "confirm")}>
            <PackageCheck size={15} aria-hidden />{t(lang, "Confirm & prepare", "تأكيد وتجهيز")}
          </Button>
          <Button variant="soft" size="sm" className={BTN}
            onClick={() => advance([...suite.selected], "shipped", "ship")}>
            <Truck size={15} aria-hidden />{t(lang, "Mark shipped", "تعليم كمشحون")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN}
            onClick={() => printLabels([...suite.selected])}>
            <Printer size={15} aria-hidden />{t(lang, "Shipping labels", "بوالص الشحن")}
          </Button>
          <Button variant="danger-soft" size="sm" className={BTN}
            onClick={() => advance([...suite.selected], "cancelled", "cancel")}>
            <X size={15} aria-hidden />{t(lang, "Cancel orders", "إلغاء الطلبات")}
          </Button>
        </>),
      } : null}
      notice={notice && {
        text: notice.text, onDismiss: () => setNotice(null),
        actionLabel: notice.undo ? t(lang, "Undo", "تراجع") : undefined,
        onAction: notice.undo ? () => { notice.undo?.(); setNotice(null); } : undefined,
      }}
      isEmpty={suite.sorted.length === 0}
      emptyTitle={suite.hasFilters || channel !== "all"
        ? t(lang, "No orders match your filters", "مفيش طلبات مطابقة للفلاتر")
        : t(lang, "No orders yet", "لسه مفيش طلبات")}
      emptyHint={t(lang, "Try a different search, or clear the filters to see everything.",
        "جرّب بحث تاني، أو امسح الفلاتر عشان تشوف الكل.")}
      hasFilters={suite.hasFilters || channel !== "all"}
      onClearFilters={() => { suite.clearFilters(); setChannel("all"); }}
      pagination={{
        page: suite.page, pages: suite.pages, total: suite.sorted.length,
        pageSize, onPage: suite.setPage,
      }}>
      {/* desktop / tablet table */}
      <div className="gui-scroll hidden max-w-full overflow-x-auto md:block">
        <table className="gui-table" style={{ minWidth: 766, tableLayout: "fixed", fontSize: ".875rem" }}>
          <colgroup><col style={{ width: 36 }} /><col style={{ width: 148 }} /><col style={{ width: 86 }} /><col style={{ width: 76 }} /><col style={{ width: 44 }} /><col style={{ width: 110 }} /><col style={{ width: 110 }} /><col style={{ width: 78 }} /><col style={{ width: 78 }} /></colgroup>
          <caption className="sr-only">
            {t(lang, `Orders, ${suite.sorted.length} rows`, `الطلبات، ${fmtNum(suite.sorted.length, lang)} صف`)}
          </caption>
          <thead>
            <tr>
              <CheckTh lang={lang} checked={suite.allChecked}
                indeterminate={suite.someChecked && !suite.allChecked} onChange={suite.togglePage} />
              <SortTh lang={lang} label={t(lang, "Customer", "العميل")} sortKey="customer"
                sort={suite.sort} onSort={suite.toggleSort} />
              <SortTh lang={lang} label={t(lang, "Order", "الطلب")} sortKey="date"
                sort={suite.sort} onSort={suite.toggleSort} />
              <PlainTh>{t(lang, "Channel", "القناة")}</PlainTh>
              <SortTh lang={lang} label={t(lang, "Items", "المنتجات")} sortKey="items"
                sort={suite.sort} onSort={suite.toggleSort} align="center" />
              <PlainTh>{t(lang, "Fulfilment", "التنفيذ")}</PlainTh>
              <PlainTh>{t(lang, "Payment", "الدفع")}</PlainTh>
              <SortTh lang={lang} label={t(lang, "Total", "الإجمالي")} sortKey="total"
                sort={suite.sort} onSort={suite.toggleSort} align="end" />
              <th scope="col" style={{ width: 92, ...TH }}>
                <span className="sr-only">{t(lang, "Actions", "إجراءات")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {suite.view.map((r) => {
              const next = nextStep(r.fulfilment);
              const ChannelIcon = CHANNEL[r.channel].icon;
              return [
                <tr key={r.id} data-suite-row tabIndex={0}
                  data-selected={suite.selected.has(r.id) || undefined}
                  aria-label={t(lang, `Order ${r.id}, ${r.customerEn}`, `طلب ${r.id}، ${r.customer}`)}
                  onKeyDown={(e) => rowKeyDown(e, {
                    onActivate: () => props.onRowClick?.(r),
                    onToggle: () => suite.toggle(r.id),
                  })}
                  onClick={() => props.onRowClick?.(r)}
                  style={{ cursor: props.onRowClick ? "pointer" : undefined }}>
                  <CheckTd lang={lang} id={r.id} checked={suite.selected.has(r.id)}
                    onToggle={() => suite.toggle(r.id)} />
                  <td style={TD}>{customerCell(r)}</td>
                  <td style={TD}>
                    <span className="grid leading-tight">
                      <code dir="ltr" className="gui-num text-[13px] font-bold"
                        style={{ color: "var(--gui-brand-strong)", textAlign: "start" }}>{r.id}</code>
                      <span className="gui-num text-xs gui-muted">{fmtDate(r.date, lang)}</span>
                    </span>
                  </td>
                  <td style={TD}>
                    <span className="gui-tag">
                      <ChannelIcon size={13} aria-hidden />
                      {pick(lang, CHANNEL[r.channel].ar, CHANNEL[r.channel].en)}
                    </span>
                  </td>
                  <td style={{ ...TD, textAlign: "center" }}>
                    <span className="gui-num text-sm font-semibold">
                      {fmtNum(r.lines.reduce((s, l) => s + l.qty, 0), lang)}
                    </span>
                  </td>
                  <td style={TD}><FulfilmentSteps lang={lang} status={r.fulfilment} /></td>
                  <td style={TD}>{paymentCell(r)}</td>
                  <td style={{ ...TD, textAlign: "end" }}>
                    <strong className="gui-num whitespace-nowrap text-sm font-bold">
                      {fmtMoney(r.total, lang)}
                    </strong>
                  </td>
                  <td style={{ padding: ".4rem .5rem" }} onClick={(e) => e.stopPropagation()}>
                    <span className="flex flex-wrap items-center gap-1">
                      <IconButton className={ICON}
                        label={expanded === r.id
                          ? t(lang, `Hide items of ${r.id}`, `اخفي منتجات ${r.id}`)
                          : t(lang, `Show items of ${r.id}`, `اعرض منتجات ${r.id}`)}
                        aria-expanded={expanded === r.id}
                        onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                        <ChevronDown size={17} aria-hidden
                          style={{ transform: expanded === r.id ? "rotate(180deg)" : undefined, transition: "transform .15s" }} />
                      </IconButton>
                      {next && (
                        <Button variant="soft" size="sm" className={`${BTN} px-2 text-xs`}
                          onClick={() => advance([r.id], next, `advance-${next}`)}>
                          {next === "processing" ? t(lang, "Prepare", "تجهيز")
                            : next === "shipped" ? t(lang, "Ship", "شحن")
                            : t(lang, "Delivered", "تم التوصيل")}
                        </Button>
                      )}
                    </span>
                  </td>
                </tr>,
                expanded === r.id && (
                  <tr key={`${r.id}-detail`}>
                    <td colSpan={9} style={{ padding: ".75rem 1rem 1rem", background: "var(--gui-surface-2)" }}>
                      {detail(r)}
                    </td>
                  </tr>
                ),
              ];
            })}
          </tbody>
        </table>
      </div>

      {/* mobile cards */}
      <div className="grid gap-3 px-4 pb-3 md:hidden">
        {suite.view.map((r, i) => {
          const next = nextStep(r.fulfilment);
          const ChannelIcon = CHANNEL[r.channel].icon;
          return (
            <article key={r.id} data-suite-row tabIndex={0}
              className="gui-inset gui-rise p-3.5"
              style={{
                animationDelay: `${i * 45}ms`,
                borderColor: suite.selected.has(r.id) ? "var(--gui-brand)" : undefined,
                boxShadow: suite.selected.has(r.id)
                  ? "0 0 0 2px color-mix(in srgb,var(--gui-brand) 35%,transparent)" : undefined,
              }}
              aria-label={t(lang, `Order ${r.id}`, `طلب ${r.id}`)}
              onKeyDown={(e) => rowKeyDown(e, {
                onActivate: () => props.onRowClick?.(r),
                onToggle: () => suite.toggle(r.id),
              })}>
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">{customerCell(r)}</div>
                <Checkbox aria-label={t(lang, `Select ${r.id}`, `حدّد ${r.id}`)}
                  checked={suite.selected.has(r.id)} onChange={() => suite.toggle(r.id)} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <code dir="ltr" className="gui-num text-[13px] font-bold"
                  style={{ color: "var(--gui-brand-strong)" }}>{r.id}</code>
                <span className="gui-tag"><ChannelIcon size={13} aria-hidden />
                  {pick(lang, CHANNEL[r.channel].ar, CHANNEL[r.channel].en)}</span>
                <span className="gui-num text-xs gui-muted">{fmtDate(r.date, lang)}</span>
                <strong className="gui-num ms-auto text-base font-extrabold">{fmtMoney(r.total, lang)}</strong>
              </div>
              <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                <FulfilmentSteps lang={lang} status={r.fulfilment} />
                {paymentCell(r)}
              </div>
              <div className="mt-3 flex gap-2 border-t pt-2.5" style={{ borderColor: "var(--gui-line)" }}>
                <Button variant="ghost" size="sm" className={`flex-1 ${BTN}`}
                  aria-expanded={expanded === r.id}
                  onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                  <Eye size={15} aria-hidden />
                  {expanded === r.id ? t(lang, "Hide items", "اخفي المنتجات")
                    : t(lang, "Items", "المنتجات")}
                </Button>
                {next && (
                  <Button variant="soft" size="sm" className={`flex-1 ${BTN}`}
                    onClick={() => advance([r.id], next, `advance-${next}`)}>
                    {next === "processing" ? t(lang, "Prepare", "تجهيز")
                      : next === "shipped" ? t(lang, "Ship", "شحن")
                      : t(lang, "Delivered", "تم التوصيل")}
                  </Button>
                )}
              </div>
              {expanded === r.id && <div className="mt-3">{detail(r)}</div>}
            </article>
          );
        })}
      </div>
    </SuiteShell>
  );
}

/* ========================================================= 2 · employees */

export type AttendanceStatus = "present" | "late" | "absent" | "leave" | "remote";
export interface SuiteEmployee {
  id: string;
  name: string; nameEn: string;
  title: string; titleEn: string;
  department: string; departmentEn: string;
  branch: string; branchEn: string;
  phone: string; email: string;
  attendance: AttendanceStatus;
  checkIn?: string; // "08:47"
  performance: number; // 0–100
  salary: number;
  hireDate: string;
  active: boolean;
}

const ATTENDANCE: Record<AttendanceStatus, { ar: string; en: string; badge: StatusKey; tone: StatusTone }> = {
  present: { ar: "حاضر", en: "Present", badge: "active", tone: "success" },
  late: { ar: "متأخر", en: "Late", badge: "pending", tone: "warning" },
  absent: { ar: "غائب", en: "Absent", badge: "overdue", tone: "danger" },
  leave: { ar: "إجازة", en: "On leave", badge: "draft", tone: "neutral" },
  remote: { ar: "عن بُعد", en: "Remote", badge: "processing", tone: "info" },
};

export const DEMO_SUITE_EMPLOYEES: SuiteEmployee[] = [
  { id: "EMP-101", name: "مريم سامح", nameEn: "Mariam Sameh", title: "مديرة مبيعات", titleEn: "Sales manager", department: "المبيعات", departmentEn: "Sales", branch: "مدينة نصر", branchEn: "Nasr City", phone: "0100 445 2211", email: "mariam.sameh@example.com", attendance: "present", checkIn: "08:47", performance: 94, salary: 28500, hireDate: "2021-03-14", active: true },
  { id: "EMP-102", name: "أحمد الشاذلي", nameEn: "Ahmed Elshazly", title: "مطوّر واجهات", titleEn: "Frontend developer", department: "التقنية", departmentEn: "Engineering", branch: "المعادي", branchEn: "Maadi", phone: "0111 902 3345", email: "ahmed.shazly@example.com", attendance: "remote", checkIn: "09:05", performance: 91, salary: 34000, hireDate: "2022-07-03", active: true },
  { id: "EMP-103", name: "فاطمة الزهراء علي", nameEn: "Fatma Alzahraa Ali", title: "محاسبة أولى", titleEn: "Senior accountant", department: "الحسابات", departmentEn: "Finance", branch: "مدينة نصر", branchEn: "Nasr City", phone: "0122 778 9012", email: "fatma.ali@example.com", attendance: "present", checkIn: "08:32", performance: 88, salary: 23000, hireDate: "2020-11-22", active: true },
  { id: "EMP-104", name: "كريم عادل", nameEn: "Karim Adel", title: "أخصائي مخزن", titleEn: "Warehouse specialist", department: "العمليات", departmentEn: "Operations", branch: "العاشر من رمضان", branchEn: "10th of Ramadan", phone: "0155 610 4478", email: "karim.adel@example.com", attendance: "late", checkIn: "09:41", performance: 72, salary: 12500, hireDate: "2023-02-19", active: true },
  { id: "EMP-105", name: "نور الدين حسن", nameEn: "Nour Eldin Hassan", title: "خدمة عملاء", titleEn: "Customer support", department: "خدمة العملاء", departmentEn: "Support", branch: "الدقي", branchEn: "Dokki", phone: "0109 334 7781", email: "nour.hassan@example.com", attendance: "present", checkIn: "08:58", performance: 85, salary: 14000, hireDate: "2023-09-10", active: true },
  { id: "EMP-106", name: "سارة محمود", nameEn: "Sara Mahmoud", title: "مصممة جرافيك", titleEn: "Graphic designer", department: "التسويق", departmentEn: "Marketing", branch: "المعادي", branchEn: "Maadi", phone: "0114 556 2093", email: "sara.mahmoud@example.com", attendance: "leave", performance: 90, salary: 21000, hireDate: "2022-01-16", active: true },
  { id: "EMP-107", name: "محمود عبد الرحمن", nameEn: "Mahmoud Abdelrahman", title: "مشرف توصيل", titleEn: "Delivery supervisor", department: "العمليات", departmentEn: "Operations", branch: "سموحة", branchEn: "Smouha", phone: "0127 881 6650", email: "mahmoud.ar@example.com", attendance: "present", checkIn: "07:55", performance: 79, salary: 16500, hireDate: "2019-06-30", active: true },
  { id: "EMP-108", name: "هبة الله مصطفى", nameEn: "Hebatallah Mostafa", title: "أخصائية موارد بشرية", titleEn: "HR specialist", department: "الموارد البشرية", departmentEn: "People", branch: "مدينة نصر", branchEn: "Nasr City", phone: "0106 220 9914", email: "heba.mostafa@example.com", attendance: "present", checkIn: "08:41", performance: 93, salary: 19500, hireDate: "2021-10-05", active: true },
  { id: "EMP-109", name: "عمر فاروق", nameEn: "Omar Farouk", title: "مطوّر خلفيات", titleEn: "Backend developer", department: "التقنية", departmentEn: "Engineering", branch: "المعادي", branchEn: "Maadi", phone: "0150 447 3326", email: "omar.farouk@example.com", attendance: "absent", performance: 68, salary: 32000, hireDate: "2024-04-21", active: true },
  { id: "EMP-110", name: "ريم أشرف", nameEn: "Reem Ashraf", title: "مندوبة مبيعات", titleEn: "Sales rep", department: "المبيعات", departmentEn: "Sales", branch: "المنصورة", branchEn: "Mansoura", phone: "0112 664 1087", email: "reem.ashraf@example.com", attendance: "late", checkIn: "09:26", performance: 81, salary: 15000, hireDate: "2023-05-28", active: true },
  { id: "EMP-111", name: "يوسف ناصر", nameEn: "Youssef Nasser", title: "محاسب", titleEn: "Accountant", department: "الحسابات", departmentEn: "Finance", branch: "الدقي", branchEn: "Dokki", phone: "0103 995 5519", email: "youssef.nasser@example.com", attendance: "remote", checkIn: "08:50", performance: 76, salary: 17500, hireDate: "2022-12-11", active: true },
  { id: "EMP-112", name: "دينا وليد", nameEn: "Dina Walid", title: "قائدة خدمة عملاء", titleEn: "Support lead", department: "خدمة العملاء", departmentEn: "Support", branch: "بورسعيد", branchEn: "Port Said", phone: "0128 117 8842", email: "dina.walid@example.com", attendance: "present", checkIn: "08:36", performance: 96, salary: 24000, hireDate: "2020-02-09", active: false },
];

const perfTone = (v: number) =>
  v >= 90 ? "var(--gui-success)" : v >= 75 ? "var(--gui-brand)" : v >= 60 ? "var(--gui-warning)" : "var(--gui-danger)";

export interface EmployeesTableProps extends TableSuiteProps<SuiteEmployee> {
  onDepartmentChange?: (ids: string[], department: string) => void;
}

export function EmployeesTable(props: EmployeesTableProps) {
  const { locale, lang = locale ?? "ar", dir, state = "ready", pageSize = 6 } = props;
  const [rows, setRows] = useState<SuiteEmployee[]>(props.rows ?? DEMO_SUITE_EMPLOYEES);
  useEffect(() => { if (props.rows) setRows(props.rows); }, [props.rows]);
  const [attendance, setAttendance] = useState<"all" | AttendanceStatus>("all");
  const [notice, setNotice] = useState<{ text: string; undo?: () => void } | null>(null);
  const [moveTo, setMoveTo] = useState("");

  const departments = useMemo(() => {
    const seen = new Map<string, string>();
    rows.forEach((r) => seen.set(r.department, r.departmentEn));
    return [...seen.entries()].map(([ar, en]) => ({ ar, en }));
  }, [rows]);

  const suite = useSuite({
    rows, pageSize, lang, resetKey: attendance,
    searchText: (r) => [r.id, r.name, r.nameEn, r.title, r.titleEn, r.department,
      r.departmentEn, r.branch, r.branchEn, r.phone, r.email].join(" "),
    filterOf: (r) => r.department,
    extraFilter: (r) => attendance === "all" || r.attendance === attendance,
    sortValue: (r, key) => key === "performance" ? r.performance
      : key === "salary" ? r.salary
      : key === "hireDate" ? r.hireDate
      : pick(lang, r.name, r.nameEn),
    initialSort: { key: "name", dir: 1 },
  });

  const deptCounts = countBy(rows, (r) => r.department);
  const presentToday = rows.filter((r) =>
    r.attendance === "present" || r.attendance === "remote" || r.attendance === "late").length;
  const lateToday = rows.filter((r) => r.attendance === "late").length;
  const avgPerf = rows.length
    ? Math.round(rows.reduce((s, r) => s + r.performance, 0) / rows.length) : 0;
  const payroll = suite.filtered.reduce((s, r) => s + r.salary, 0);

  const notify = (ids: string[]) => {
    props.onBulkAction?.("notify", ids);
    setNotice({ text: t(lang,
      `Announcement queued for ${ids.length} employee(s) (demo — nothing was sent).`,
      `اتجهّز إشعار لـ ${fmtNum(ids.length, lang)} موظف (عرض تجريبي — مفيش حاجة اتبعتت).`) });
  };
  const exportSheet = (ids: string[]) => {
    exportCsv("attendance.csv", rows.filter((r) => ids.includes(r.id)).map((r) => ({
      [t(lang, "Code", "الكود")]: r.id,
      [t(lang, "Name", "الاسم")]: pick(lang, r.name, r.nameEn),
      [t(lang, "Department", "القسم")]: pick(lang, r.department, r.departmentEn),
      [t(lang, "Attendance", "الحضور")]: pick(lang, ATTENDANCE[r.attendance].ar, ATTENDANCE[r.attendance].en),
      [t(lang, "Check-in", "وقت الحضور")]: r.checkIn ?? "—",
      [t(lang, "Performance %", "الأداء %")]: r.performance,
    })));
    props.onBulkAction?.("export-attendance", ids);
    setNotice({ text: t(lang, "Attendance sheet downloaded.", "اتنزّل كشف الحضور.") });
  };
  const moveDepartment = (ids: string[]) => {
    const dept = departments.find((d) => d.ar === moveTo);
    if (!dept) return;
    const before = rows;
    setRows(rows.map((r) => ids.includes(r.id)
      ? { ...r, department: dept.ar, departmentEn: dept.en } : r));
    props.onDepartmentChange?.(ids, dept.ar);
    props.onBulkAction?.("move-department", ids);
    setNotice({
      text: t(lang, `${ids.length} employee(s) moved to ${dept.en}.`,
        `اتنقل ${fmtNum(ids.length, lang)} موظف لقسم ${dept.ar}.`),
      undo: () => setRows(before),
    });
    suite.setSelected(new Set()); setMoveTo("");
  };

  const personCell = (r: SuiteEmployee) => (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar name={pick(lang, r.name, r.nameEn)} size={36} />
      <span className="grid min-w-0 leading-tight">
        <strong className="flex items-center gap-1.5 truncate text-sm font-semibold">
          <span className="truncate">{pick(lang, r.name, r.nameEn)}</span>
          {!r.active && (
            <span className="gui-tag flex-none">{t(lang, "Suspended", "موقوف")}</span>
          )}
        </strong>
        <span className="truncate text-xs gui-muted">
          {pick(lang, r.title, r.titleEn)} · <code dir="ltr" className="gui-num">{r.id}</code>
        </span>
      </span>
    </span>
  );

  const attendanceCell = (r: SuiteEmployee) => (
    <span className="grid justify-items-start gap-1">
      <StatusBadge status={ATTENDANCE[r.attendance].badge} tone={ATTENDANCE[r.attendance].tone}
        lang={lang} size="sm" className="whitespace-nowrap"
        label={pick(lang, ATTENDANCE[r.attendance].ar, ATTENDANCE[r.attendance].en)}
        pulse={r.attendance === "absent"} />
      <span className="text-xs gui-muted">
        {r.checkIn
          ? <>{t(lang, "In at", "حضر")} <span className="gui-ltr gui-num">{r.checkIn}</span></>
          : t(lang, "No check-in", "مفيش تسجيل حضور")}
      </span>
    </span>
  );

  const performanceCell = (r: SuiteEmployee) => (
    <span className="grid min-w-28 gap-1">
      <span className="flex items-center justify-between gap-2 text-xs">
        <span className="gui-muted">{t(lang, "This quarter", "الربع دا")}</span>
        <strong className="gui-num" style={{ color: perfTone(r.performance) }}>
          {fmtPct(r.performance, lang)}
        </strong>
      </span>
      <ProgressBar value={r.performance} tone={perfTone(r.performance)}
        label={t(lang, `${r.nameEn} performance ${r.performance}%`,
          `أداء ${r.name} ${fmtPct(r.performance, lang)}`)} />
    </span>
  );

  const contactCell = (r: SuiteEmployee) => (
    <span className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <a href={`tel:${r.phone.replace(/[^+\d]/g, "")}`}
        aria-label={t(lang, `Call ${r.nameEn}`, `اتصل بـ ${r.name}`)} title={r.phone}
        className="gui-icon-btn grid size-8! place-items-center max-sm:size-9!">
        <Phone size={15} aria-hidden />
      </a>
      <a href={`https://wa.me/20${r.phone.replace(/\D/g, "").replace(/^0/, "")}`}
        target="_blank" rel="noreferrer"
        aria-label={t(lang, `WhatsApp ${r.nameEn}`, `واتساب ${r.name}`)}
        className="gui-icon-btn grid size-8! place-items-center max-sm:size-9!">
        <MessageCircle size={15} aria-hidden />
      </a>
      <a href={`mailto:${r.email}`}
        aria-label={t(lang, `Email ${r.nameEn}`, `ابعت إيميل لـ ${r.name}`)} title={r.email}
        className="gui-icon-btn grid size-8! place-items-center max-sm:size-9!">
        <Mail size={15} aria-hidden />
      </a>
    </span>
  );

  return (
    <SuiteShell
      lang={lang} dir={dir} className={props.className} state={state} onRetry={props.onRetry}
      title={props.title ?? t(lang, "Employees", "الموظفون")}
      subtitle={props.subtitle ?? t(lang,
        `${suite.filtered.length} of ${rows.length} employees · payroll in view ${fmtMoney(payroll, lang)}/month`,
        `${fmtNum(suite.filtered.length, lang)} من ${fmtNum(rows.length, lang)} موظف · مرتبات المعروض ${fmtMoney(payroll, lang)} شهريًا`)}
      kpis={[
        { icon: Users, label: t(lang, "Headcount", "إجمالي الموظفين"),
          value: fmtNum(rows.length, lang), tone: "brand",
          hint: t(lang, `${departments.length} departments`, `${fmtNum(departments.length, lang)} أقسام`) },
        { icon: UserCheck, label: t(lang, "In today", "حاضرين النهارده"),
          value: `${fmtNum(presentToday, lang)} / ${fmtNum(rows.length, lang)}`, tone: "success",
          hint: <ProgressBar value={rows.length ? (presentToday / rows.length) * 100 : 0}
            tone="var(--gui-success)" label={t(lang, "Attendance rate", "نسبة الحضور")} /> },
        { icon: Clock3, label: t(lang, "Late today", "متأخرين النهارده"),
          value: fmtNum(lateToday, lang), tone: lateToday ? "warning" : "success",
          hint: t(lang, "After 09:15 check-in", "حضور بعد 09:15") },
        { icon: TrendingUp, label: t(lang, "Average performance", "متوسط الأداء"),
          value: fmtPct(avgPerf, lang), tone: "info",
          hint: t(lang, "Current quarter, all teams", "الربع الحالي، كل الفرق") },
      ]}
      search={{
        value: suite.query, onChange: suite.setQuery,
        placeholder: t(lang, "Search name, title, branch, phone…", "دوّر بالاسم أو الوظيفة أو الفرع…"),
        label: t(lang, "Search employees", "ابحث في الموظفين"),
      }}
      chips={{
        value: suite.filter, onChange: suite.setFilter,
        label: t(lang, "Filter by department", "فلتر بالقسم"),
        options: [
          { value: "all", label: t(lang, "All departments", "كل الأقسام"), count: rows.length },
          ...departments.map((d) => ({
            value: d.ar, label: pick(lang, d.ar, d.en), count: deptCounts.get(d.ar) ?? 0,
          })),
        ],
      }}
      toolbarExtra={(
        <select className={`gui-input ${INPUT} w-auto! text-[13px]!`}
          style={{ paddingInlineStart: ".6rem" }} value={attendance}
          onChange={(e) => setAttendance(e.target.value as "all" | AttendanceStatus)}
          aria-label={t(lang, "Filter by attendance today", "فلتر بحضور النهارده")}>
          <option value="all">{t(lang, "Any attendance", "أي حضور")}</option>
          {(Object.keys(ATTENDANCE) as AttendanceStatus[]).map((a) => (
            <option key={a} value={a}>{pick(lang, ATTENDANCE[a].ar, ATTENDANCE[a].en)}</option>
          ))}
        </select>
      )}
      bulk={suite.selected.size ? {
        count: suite.selected.size, onClear: () => suite.setSelected(new Set()),
        children: (<>
          <Button variant="soft" size="sm" className={BTN}
            onClick={() => notify([...suite.selected])}>
            <Send size={15} aria-hidden />{t(lang, "Send announcement", "إرسال إشعار")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN}
            onClick={() => exportSheet([...suite.selected])}>
            <Download size={15} aria-hidden />{t(lang, "Attendance sheet", "كشف الحضور")}
          </Button>
          <span className="flex items-center gap-1.5">
            <select className={`gui-input ${INPUT} w-auto! text-[13px]!`}
              style={{ paddingInlineStart: ".6rem" }} value={moveTo}
              onChange={(e) => setMoveTo(e.target.value)}
              aria-label={t(lang, "Move selected to department", "انقل المحددين لقسم")}>
              <option value="">{t(lang, "Move to department…", "نقل لقسم…")}</option>
              {departments.map((d) => (
                <option key={d.ar} value={d.ar}>{pick(lang, d.ar, d.en)}</option>
              ))}
            </select>
            <Button variant="soft" size="sm" className={BTN} disabled={!moveTo}
              onClick={() => moveDepartment([...suite.selected])}>
              {t(lang, "Move", "نقل")}
            </Button>
          </span>
        </>),
      } : null}
      notice={notice && {
        text: notice.text, onDismiss: () => setNotice(null),
        actionLabel: notice.undo ? t(lang, "Undo", "تراجع") : undefined,
        onAction: notice.undo ? () => { notice.undo?.(); setNotice(null); } : undefined,
      }}
      isEmpty={suite.sorted.length === 0}
      emptyTitle={t(lang, "No employees match your filters", "مفيش موظفين مطابقين للفلاتر")}
      emptyHint={t(lang, "Try a different name, department or attendance filter.",
        "جرّب اسم أو قسم أو فلتر حضور تاني.")}
      hasFilters={suite.hasFilters || attendance !== "all"}
      onClearFilters={() => { suite.clearFilters(); setAttendance("all"); }}
      pagination={{
        page: suite.page, pages: suite.pages, total: suite.sorted.length,
        pageSize, onPage: suite.setPage,
      }}>
      <div className="gui-scroll hidden max-w-full overflow-x-auto lg:block">
        <table className="gui-table" style={{ minWidth: 740, tableLayout: "fixed", fontSize: ".875rem" }}>
          <colgroup><col style={{ width: 36 }} /><col style={{ width: 140 }} /><col style={{ width: 100 }} /><col style={{ width: 92 }} /><col style={{ width: 100 }} /><col style={{ width: 78 }} /><col style={{ width: 82 }} /><col style={{ width: 112 }} /></colgroup>
          <caption className="sr-only">
            {t(lang, `Employees, ${suite.sorted.length} rows`, `الموظفون، ${fmtNum(suite.sorted.length, lang)} صف`)}
          </caption>
          <thead>
            <tr>
              <CheckTh lang={lang} checked={suite.allChecked}
                indeterminate={suite.someChecked && !suite.allChecked} onChange={suite.togglePage} />
              <SortTh lang={lang} label={t(lang, "Employee", "الموظف")} sortKey="name"
                sort={suite.sort} onSort={suite.toggleSort} />
              <PlainTh>{t(lang, "Department · branch", "القسم · الفرع")}</PlainTh>
              <PlainTh>{t(lang, "Attendance today", "حضور النهارده")}</PlainTh>
              <SortTh lang={lang} label={t(lang, "Performance", "الأداء")} sortKey="performance"
                sort={suite.sort} onSort={suite.toggleSort} />
              <SortTh lang={lang} label={t(lang, "Salary", "المرتب")} sortKey="salary"
                sort={suite.sort} onSort={suite.toggleSort} align="end" />
              <SortTh lang={lang} label={t(lang, "Hired", "تاريخ التعيين")} sortKey="hireDate"
                sort={suite.sort} onSort={suite.toggleSort} />
              <PlainTh align="center">{t(lang, "Contact", "التواصل")}</PlainTh>
            </tr>
          </thead>
          <tbody>
            {suite.view.map((r) => (
              <tr key={r.id} data-suite-row tabIndex={0}
                data-selected={suite.selected.has(r.id) || undefined}
                aria-label={t(lang, `${r.nameEn}, ${r.titleEn}`, `${r.name}، ${r.title}`)}
                onKeyDown={(e) => rowKeyDown(e, {
                  onActivate: () => props.onRowClick?.(r),
                  onToggle: () => suite.toggle(r.id),
                })}
                onClick={() => props.onRowClick?.(r)}
                style={{ cursor: props.onRowClick ? "pointer" : undefined, opacity: r.active ? 1 : .65 }}>
                <CheckTd lang={lang} id={r.id}
                  label={t(lang, `Select ${r.nameEn}`, `حدّد ${r.name}`)}
                  checked={suite.selected.has(r.id)} onToggle={() => suite.toggle(r.id)} />
                <td style={TD}>{personCell(r)}</td>
                <td style={TD}>
                  <span className="grid justify-items-start gap-1">
                    <span className="gui-tag"><Briefcase size={12} aria-hidden />
                      {pick(lang, r.department, r.departmentEn)}</span>
                    <span className="flex items-center gap-1 text-xs gui-muted">
                      <Building2 size={11} aria-hidden />{pick(lang, r.branch, r.branchEn)}
                    </span>
                  </span>
                </td>
                <td style={TD}>{attendanceCell(r)}</td>
                <td style={TD}>{performanceCell(r)}</td>
                <td style={{ ...TD, textAlign: "end" }}>
                  <strong className="gui-num whitespace-nowrap text-sm font-bold">
                    {fmtMoney(r.salary, lang)}
                  </strong>
                  <span className="block text-xs gui-muted">{t(lang, "per month", "شهريًا")}</span>
                </td>
                <td style={TD}>
                  <span className="gui-num whitespace-nowrap text-[13px] gui-muted">
                    {fmtDate(r.hireDate, lang)}
                  </span>
                </td>
                <td style={{ ...TD, textAlign: "center" }}>{contactCell(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 px-4 pb-3 sm:grid-cols-2 lg:hidden">
        {suite.view.map((r, i) => (
          <article key={r.id} data-suite-row tabIndex={0}
            className="gui-inset gui-rise p-3.5"
            style={{
              animationDelay: `${i * 45}ms`, opacity: r.active ? 1 : .7,
              borderColor: suite.selected.has(r.id) ? "var(--gui-brand)" : undefined,
              boxShadow: suite.selected.has(r.id)
                ? "0 0 0 2px color-mix(in srgb,var(--gui-brand) 35%,transparent)" : undefined,
            }}
            aria-label={t(lang, r.nameEn, r.name)}
            onKeyDown={(e) => rowKeyDown(e, {
              onActivate: () => props.onRowClick?.(r),
              onToggle: () => suite.toggle(r.id),
            })}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">{personCell(r)}</div>
              <Checkbox aria-label={t(lang, `Select ${r.nameEn}`, `حدّد ${r.name}`)}
                checked={suite.selected.has(r.id)} onChange={() => suite.toggle(r.id)} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="gui-tag"><Briefcase size={12} aria-hidden />
                {pick(lang, r.department, r.departmentEn)}</span>
              <span className="flex items-center gap-1 text-xs gui-muted">
                <Building2 size={11} aria-hidden />{pick(lang, r.branch, r.branchEn)}
              </span>
              <strong className="gui-num ms-auto text-sm font-extrabold">{fmtMoney(r.salary, lang)}</strong>
            </div>
            <div className="mt-3 grid grid-cols-2 items-start gap-3">
              {attendanceCell(r)}
              {performanceCell(r)}
            </div>
            <div className="mt-3 flex items-center justify-between border-t pt-2"
              style={{ borderColor: "var(--gui-line)" }}>
              <span className="gui-ltr gui-num text-xs gui-muted">{r.phone}</span>
              {contactCell(r)}
            </div>
          </article>
        ))}
      </div>
    </SuiteShell>
  );
}

/* ========================================================== 3 · products */

export type ProductArt = "shirt" | "coffee" | "lamp" | "watch" | "bag" | "headphones"
  | "chair" | "perfume" | "shoes" | "phone" | "plant" | "toy";
export interface SuiteProduct {
  id: string; sku: string;
  name: string; nameEn: string;
  category: string; categoryEn: string;
  art: ProductArt; hue: number;
  price: number; compareAt?: number; cost: number;
  stock: number; reorderPoint: number;
  sold30d: number; rating: number; // 0–5
  published: boolean;
}

const ART_ICON: Record<ProductArt, LucideIcon> = {
  shirt: Shirt, coffee: Coffee, lamp: Lamp, watch: Watch, bag: ShoppingBag,
  headphones: Headphones, chair: Armchair, perfume: Sparkles, shoes: Footprints,
  phone: Smartphone, plant: Flower2, toy: Baby,
};

/** Elegant in-component product tile: layered gradient + pattern + icon, no external assets. */
function ProductTile({ product, size = 52 }: { product: SuiteProduct; size?: number }) {
  const Icon = ART_ICON[product.art];
  const h = product.hue;
  return (
    <span aria-hidden className="relative grid flex-none place-items-center overflow-hidden"
      style={{
        width: size, height: size, borderRadius: Math.round(size * .28),
        background: `linear-gradient(140deg, hsl(${h} 62% 88%), hsl(${(h + 40) % 360} 58% 74%))`,
        border: `1px solid hsl(${h} 45% 68% / .55)`,
        boxShadow: `inset 0 1px 0 hsl(${h} 80% 96% / .8), 0 6px 14px -8px hsl(${h} 50% 40% / .55)`,
      }}>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <circle cx="88" cy="8" r="34" fill={`hsl(${h} 70% 60% / .28)`} />
        <circle cx="6" cy="96" r="26" fill={`hsl(${(h + 40) % 360} 65% 55% / .25)`} />
        <path d="M0 78 Q 30 62 55 76 T 100 70 V100 H0 Z" fill={`hsl(${h} 55% 50% / .18)`} />
      </svg>
      <Icon size={Math.round(size * .48)} strokeWidth={1.7} className="relative"
        style={{ color: `hsl(${h} 55% 30%)` }} />
    </span>
  );
}

export const DEMO_SUITE_PRODUCTS: SuiteProduct[] = [
  { id: "PRD-01", sku: "SHR-LIN-BGE-L", name: "قميص كتان بيج", nameEn: "Beige linen shirt", category: "ملابس", categoryEn: "Clothing", art: "shirt", hue: 36, price: 1450, compareAt: 1800, cost: 820, stock: 64, reorderPoint: 20, sold30d: 213, rating: 4.7, published: true },
  { id: "PRD-02", sku: "COF-ARB-250", name: "قهوة عربي بالهيل ٢٥٠جم", nameEn: "Arabic coffee with cardamom 250g", category: "بقالة فاخرة", categoryEn: "Gourmet", art: "coffee", hue: 24, price: 340, cost: 190, stock: 8, reorderPoint: 30, sold30d: 486, rating: 4.9, published: true },
  { id: "PRD-03", sku: "LMP-BRS-01", name: "أباجورة نحاس شرقية", nameEn: "Oriental brass table lamp", category: "المنزل", categoryEn: "Home", art: "lamp", hue: 42, price: 2250, compareAt: 2700, cost: 1310, stock: 17, reorderPoint: 10, sold30d: 58, rating: 4.6, published: true },
  { id: "PRD-04", sku: "WCH-CLS-BRN", name: "ساعة يد كلاسيك جلد بني", nameEn: "Classic watch, brown leather", category: "إكسسوارات", categoryEn: "Accessories", art: "watch", hue: 28, price: 2520, cost: 1480, stock: 0, reorderPoint: 12, sold30d: 97, rating: 4.8, published: true },
  { id: "PRD-05", sku: "BAG-LTH-BLK", name: "حقيبة يد جلد طبيعي", nameEn: "Natural leather handbag", category: "إكسسوارات", categoryEn: "Accessories", art: "bag", hue: 350, price: 1980, compareAt: 2400, cost: 1120, stock: 23, reorderPoint: 15, sold30d: 141, rating: 4.5, published: true },
  { id: "PRD-06", sku: "AUD-ANC-WHT", name: "سماعات بعزل ضوضاء", nameEn: "Noise-cancelling earbuds", category: "إلكترونيات", categoryEn: "Electronics", art: "headphones", hue: 210, price: 2450, cost: 1690, stock: 112, reorderPoint: 40, sold30d: 329, rating: 4.4, published: true },
  { id: "PRD-07", sku: "CHR-MSH-GRY", name: "كرسي مكتب شبكي", nameEn: "Mesh office chair", category: "المنزل", categoryEn: "Home", art: "chair", hue: 200, price: 2750, compareAt: 3200, cost: 1840, stock: 31, reorderPoint: 12, sold30d: 76, rating: 4.3, published: true },
  { id: "PRD-08", sku: "PRF-OUD-100", name: "عطر عود ملكي ١٠٠مل", nameEn: "Royal oud perfume 100ml", category: "عطور", categoryEn: "Perfume", art: "perfume", hue: 265, price: 925, cost: 470, stock: 5, reorderPoint: 25, sold30d: 264, rating: 4.9, published: true },
  { id: "PRD-09", sku: "SHO-RUN-42", name: "حذاء جري خفيف", nameEn: "Lightweight running shoes", category: "ملابس", categoryEn: "Clothing", art: "shoes", hue: 160, price: 1690, compareAt: 1990, cost: 980, stock: 48, reorderPoint: 20, sold30d: 187, rating: 4.6, published: true },
  { id: "PRD-10", sku: "PHN-A55-256", name: "هاتف ٢٥٦ جيجا", nameEn: "Phone 256GB", category: "إلكترونيات", categoryEn: "Electronics", art: "phone", hue: 230, price: 16499, cost: 14900, stock: 14, reorderPoint: 8, sold30d: 63, rating: 4.7, published: true },
  { id: "PRD-11", sku: "PLT-MON-POT", name: "مونستيرا في أصيص فخار", nameEn: "Monstera in clay pot", category: "المنزل", categoryEn: "Home", art: "plant", hue: 130, price: 480, cost: 260, stock: 39, reorderPoint: 15, sold30d: 118, rating: 4.8, published: false },
  { id: "PRD-12", sku: "TOY-WOD-SET", name: "طقم مكعبات خشب للأطفال", nameEn: "Wooden blocks set for kids", category: "أطفال", categoryEn: "Kids", art: "toy", hue: 18, price: 620, compareAt: 780, cost: 330, stock: 3, reorderPoint: 20, sold30d: 205, rating: 4.9, published: true },
];

type StockState = "in" | "low" | "out" | "draft";
const stockState = (p: SuiteProduct): StockState =>
  !p.published ? "draft" : p.stock === 0 ? "out" : p.stock <= p.reorderPoint ? "low" : "in";
const STOCK_META: Record<StockState, { ar: string; en: string; badge: StatusKey; tone: StatusTone }> = {
  in: { ar: "متوفر", en: "In stock", badge: "active", tone: "success" },
  low: { ar: "مخزون منخفض", en: "Low stock", badge: "pending", tone: "warning" },
  out: { ar: "نفد المخزون", en: "Out of stock", badge: "overdue", tone: "danger" },
  draft: { ar: "مسودة", en: "Draft", badge: "draft", tone: "neutral" },
};

export interface ProductsTableProps extends TableSuiteProps<SuiteProduct> {
  onPublishChange?: (ids: string[], published: boolean) => void;
}

export function ProductsTable(props: ProductsTableProps) {
  const { locale, lang = locale ?? "ar", dir, state = "ready", pageSize = 6 } = props;
  const [rows, setRows] = useState<SuiteProduct[]>(props.rows ?? DEMO_SUITE_PRODUCTS);
  useEffect(() => { if (props.rows) setRows(props.rows); }, [props.rows]);
  const [stock, setStock] = useState<"all" | StockState>("all");
  const [notice, setNotice] = useState<{ text: string; undo?: () => void } | null>(null);

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    rows.forEach((r) => seen.set(r.category, r.categoryEn));
    return [...seen.entries()].map(([ar, en]) => ({ ar, en }));
  }, [rows]);

  const suite = useSuite({
    rows, pageSize, lang, resetKey: stock,
    searchText: (r) => [r.sku, r.name, r.nameEn, r.category, r.categoryEn].join(" "),
    filterOf: (r) => r.category,
    extraFilter: (r) => stock === "all" || stockState(r) === stock,
    sortValue: (r, key) => key === "price" ? r.price
      : key === "stock" ? r.stock
      : key === "sold" ? r.sold30d
      : key === "margin" ? (r.price - r.cost) / r.price
      : pick(lang, r.name, r.nameEn),
    initialSort: { key: "sold", dir: -1 },
  });

  const catCounts = countBy(rows, (r) => r.category);
  const inventoryValue = suite.filtered.reduce((s, r) => s + r.stock * r.cost, 0);
  const lowCount = rows.filter((r) => stockState(r) === "low").length;
  const outCount = rows.filter((r) => stockState(r) === "out").length;
  const avgMargin = suite.filtered.length
    ? suite.filtered.reduce((s, r) => s + ((r.price - r.cost) / r.price) * 100, 0)
      / suite.filtered.length : 0;

  const setPublished = (ids: string[], published: boolean) => {
    const before = rows;
    setRows(rows.map((r) => ids.includes(r.id) ? { ...r, published } : r));
    props.onPublishChange?.(ids, published);
    props.onBulkAction?.(published ? "publish" : "unpublish", ids);
    setNotice({
      text: published
        ? t(lang, `${ids.length} product(s) published.`, `اتنشر ${fmtNum(ids.length, lang)} منتج.`)
        : t(lang, `${ids.length} product(s) hidden from the store.`,
            `اتخفى ${fmtNum(ids.length, lang)} منتج من المتجر.`),
      undo: () => setRows(before),
    });
    suite.setSelected(new Set());
  };
  const applyDiscount = (ids: string[]) => {
    const before = rows;
    setRows(rows.map((r) => ids.includes(r.id)
      ? { ...r, compareAt: r.compareAt ?? r.price, price: Math.round(r.price * 0.9) } : r));
    props.onBulkAction?.("discount-10", ids);
    setNotice({
      text: t(lang, `10% discount applied to ${ids.length} product(s).`,
        `اتطبّق خصم 10% على ${fmtNum(ids.length, lang)} منتج.`),
      undo: () => setRows(before),
    });
    suite.setSelected(new Set());
  };
  const exportSelected = (ids: string[]) => {
    exportCsv("products.csv", rows.filter((r) => ids.includes(r.id)).map((r) => ({
      SKU: r.sku,
      [t(lang, "Product", "المنتج")]: pick(lang, r.name, r.nameEn),
      [t(lang, "Category", "التصنيف")]: pick(lang, r.category, r.categoryEn),
      [t(lang, "Price (EGP)", "السعر")]: r.price,
      [t(lang, "Stock", "المخزون")]: r.stock,
    })));
    props.onBulkAction?.("export", ids);
    setNotice({ text: t(lang, "Products exported to CSV.", "اتصدّرت المنتجات لملف CSV.") });
  };

  const productCell = (r: SuiteProduct) => (
    <span className="flex min-w-52 items-center gap-3">
      <ProductTile product={r} />
      <span className="grid min-w-0 leading-tight">
        <strong className="truncate text-sm font-semibold">{pick(lang, r.name, r.nameEn)}</strong>
        <span className="flex items-center gap-1.5 text-xs gui-muted">
          <code dir="ltr" className="gui-num">{r.sku}</code>
          <span aria-hidden>·</span>
          <span className="flex items-center gap-0.5">
            <Star size={12} aria-hidden fill="currentColor" style={{ color: "var(--gui-warning)" }} />
            <span className="gui-num font-semibold">{fmtNum(r.rating, lang)}</span>
          </span>
        </span>
        <span className="text-xs gui-muted">{pick(lang, r.category, r.categoryEn)}</span>
      </span>
    </span>
  );

  const priceCell = (r: SuiteProduct) => {
    const margin = ((r.price - r.cost) / r.price) * 100;
    return (
      <span className="grid justify-items-end gap-0.5 text-end">
        <strong className="gui-num whitespace-nowrap text-sm font-extrabold">
          {fmtMoney(r.price, lang)}
        </strong>
        {r.compareAt && r.compareAt > r.price && (
          <span className="flex items-center gap-1.5 text-xs">
            <s className="gui-num gui-faint">{fmtMoney(r.compareAt, lang)}</s>
            <span className="gui-tag" style={{ color: "var(--gui-danger)", borderColor: "color-mix(in srgb, var(--gui-danger) 40%, transparent)" }}>
              −{fmtPct(((r.compareAt - r.price) / r.compareAt) * 100, lang)}
            </span>
          </span>
        )}
        <span className="text-xs gui-muted">
          {t(lang, "margin", "هامش")} <span className="gui-num font-semibold"
            style={{ color: margin >= 35 ? "var(--gui-success)" : "var(--gui-warning)" }}>
            {fmtPct(margin, lang)}</span>
        </span>
      </span>
    );
  };

  const stockCell = (r: SuiteProduct) => {
    const st = stockState(r);
    const pct = Math.min(100, (r.stock / Math.max(1, r.reorderPoint * 3)) * 100);
    const tone = st === "out" ? "var(--gui-danger)" : st === "low" ? "var(--gui-warning)" : "var(--gui-success)";
    return (
      <span className="grid min-w-32 gap-1">
        <span className="flex items-center justify-between gap-2">
          <StatusBadge status={STOCK_META[st].badge} tone={STOCK_META[st].tone} lang={lang}
            size="sm" className="whitespace-nowrap"
            label={pick(lang, STOCK_META[st].ar, STOCK_META[st].en)} pulse={st === "out"} />
          <strong className="gui-num text-sm" style={{ color: tone }}>{fmtNum(r.stock, lang)}</strong>
        </span>
        <ProgressBar value={pct} tone={tone}
          label={t(lang, `${r.nameEn} stock ${r.stock}, reorder at ${r.reorderPoint}`,
            `مخزون ${r.name} ${fmtNum(r.stock, lang)}، حد الطلب ${fmtNum(r.reorderPoint, lang)}`)} />
        <span className="text-xs gui-muted">
          {st === "low" || st === "out"
            ? t(lang, `Reorder point ${r.reorderPoint} — order soon`,
                `حد الطلب ${fmtNum(r.reorderPoint, lang)} — اطلب قريب`)
            : t(lang, `Reorder at ${r.reorderPoint}`, `إعادة طلب عند ${fmtNum(r.reorderPoint, lang)}`)}
        </span>
      </span>
    );
  };

  return (
    <SuiteShell
      lang={lang} dir={dir} className={props.className} state={state} onRetry={props.onRetry}
      title={props.title ?? t(lang, "Products", "المنتجات")}
      subtitle={props.subtitle ?? t(lang,
        `${suite.filtered.length} of ${rows.length} products · stock value ${fmtMoney(inventoryValue, lang)} at cost`,
        `${fmtNum(suite.filtered.length, lang)} من ${fmtNum(rows.length, lang)} منتج · قيمة المخزون بالتكلفة ${fmtMoney(inventoryValue, lang)}`)}
      kpis={[
        { icon: Boxes, label: t(lang, "Stock value (cost)", "قيمة المخزون بالتكلفة"),
          value: fmtMoney(inventoryValue, lang), tone: "brand",
          hint: t(lang, "For the products in view", "للمنتجات المعروضة حاليًا") },
        { icon: Clock3, label: t(lang, "Low stock", "مخزون منخفض"),
          value: fmtNum(lowCount, lang), tone: lowCount ? "warning" : "success",
          hint: t(lang, "At or below reorder point", "عند حد الطلب أو أقل") },
        { icon: Package, label: t(lang, "Out of stock", "نفد من المخزون"),
          value: fmtNum(outCount, lang), tone: outCount ? "danger" : "success",
          hint: t(lang, "Still published in the store", "ولسه منشورة في المتجر") },
        { icon: Percent, label: t(lang, "Average margin", "متوسط الهامش"),
          value: fmtPct(avgMargin, lang), tone: "info",
          hint: t(lang, "Price minus cost, in view", "السعر ناقص التكلفة، للمعروض") },
      ]}
      search={{
        value: suite.query, onChange: suite.setQuery,
        placeholder: t(lang, "Search product, SKU, category…", "دوّر باسم المنتج أو الكود أو التصنيف…"),
        label: t(lang, "Search products", "ابحث في المنتجات"),
      }}
      chips={{
        value: suite.filter, onChange: suite.setFilter,
        label: t(lang, "Filter by category", "فلتر بالتصنيف"),
        options: [
          { value: "all", label: t(lang, "All categories", "كل التصنيفات"), count: rows.length },
          ...categories.map((c) => ({
            value: c.ar, label: pick(lang, c.ar, c.en), count: catCounts.get(c.ar) ?? 0,
          })),
        ],
      }}
      toolbarExtra={(
        <select className={`gui-input ${INPUT} w-auto! text-[13px]!`}
          style={{ paddingInlineStart: ".6rem" }} value={stock}
          onChange={(e) => setStock(e.target.value as "all" | StockState)}
          aria-label={t(lang, "Filter by stock state", "فلتر بحالة المخزون")}>
          <option value="all">{t(lang, "Any stock", "أي مخزون")}</option>
          {(Object.keys(STOCK_META) as StockState[]).map((s) => (
            <option key={s} value={s}>{pick(lang, STOCK_META[s].ar, STOCK_META[s].en)}</option>
          ))}
        </select>
      )}
      bulk={suite.selected.size ? {
        count: suite.selected.size, onClear: () => suite.setSelected(new Set()),
        children: (<>
          <Button variant="soft" size="sm" className={BTN}
            onClick={() => setPublished([...suite.selected], true)}>
            <Eye size={15} aria-hidden />{t(lang, "Publish", "نشر")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN}
            onClick={() => setPublished([...suite.selected], false)}>
            <EyeOff size={15} aria-hidden />{t(lang, "Hide", "إخفاء")}
          </Button>
          <Button variant="soft" size="sm" className={BTN}
            onClick={() => applyDiscount([...suite.selected])}>
            <Percent size={15} aria-hidden />{t(lang, "10% off", "خصم 10%")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN}
            onClick={() => exportSelected([...suite.selected])}>
            <Download size={15} aria-hidden />CSV
          </Button>
        </>),
      } : null}
      notice={notice && {
        text: notice.text, onDismiss: () => setNotice(null),
        actionLabel: notice.undo ? t(lang, "Undo", "تراجع") : undefined,
        onAction: notice.undo ? () => { notice.undo?.(); setNotice(null); } : undefined,
      }}
      isEmpty={suite.sorted.length === 0}
      emptyTitle={t(lang, "No products match your filters", "مفيش منتجات مطابقة للفلاتر")}
      emptyHint={t(lang, "Try another search, category or stock filter.",
        "جرّب بحث أو تصنيف أو فلتر مخزون تاني.")}
      hasFilters={suite.hasFilters || stock !== "all"}
      onClearFilters={() => { suite.clearFilters(); setStock("all"); }}
      pagination={{
        page: suite.page, pages: suite.pages, total: suite.sorted.length,
        pageSize, onPage: suite.setPage,
      }}>
      <div className="gui-scroll hidden max-w-full overflow-x-auto lg:block">
        <table className="gui-table" style={{ minWidth: 780, fontSize: ".875rem" }}>
          <caption className="sr-only">
            {t(lang, `Products, ${suite.sorted.length} rows`, `المنتجات، ${fmtNum(suite.sorted.length, lang)} صف`)}
          </caption>
          <thead>
            <tr>
              <CheckTh lang={lang} checked={suite.allChecked}
                indeterminate={suite.someChecked && !suite.allChecked} onChange={suite.togglePage} />
              <SortTh lang={lang} label={t(lang, "Product", "المنتج")} sortKey="name"
                sort={suite.sort} onSort={suite.toggleSort} />
              <SortTh lang={lang} label={t(lang, "Price · margin", "السعر · الهامش")} sortKey="price"
                sort={suite.sort} onSort={suite.toggleSort} align="end" />
              <SortTh lang={lang} label={t(lang, "Stock health", "حالة المخزون")} sortKey="stock"
                sort={suite.sort} onSort={suite.toggleSort} />
              <SortTh lang={lang} label={t(lang, "Sold · 30 days", "مبيعات ٣٠ يوم")} sortKey="sold"
                sort={suite.sort} onSort={suite.toggleSort} align="center" />
              <PlainTh align="center">{t(lang, "Visibility", "الظهور")}</PlainTh>
            </tr>
          </thead>
          <tbody>
            {suite.view.map((r) => (
              <tr key={r.id} data-suite-row tabIndex={0}
                data-selected={suite.selected.has(r.id) || undefined}
                aria-label={t(lang, r.nameEn, r.name)}
                onKeyDown={(e) => rowKeyDown(e, {
                  onActivate: () => props.onRowClick?.(r),
                  onToggle: () => suite.toggle(r.id),
                })}
                onClick={() => props.onRowClick?.(r)}
                style={{ cursor: props.onRowClick ? "pointer" : undefined, opacity: r.published ? 1 : .68 }}>
                <CheckTd lang={lang} id={r.id}
                  label={t(lang, `Select ${r.nameEn}`, `حدّد ${r.name}`)}
                  checked={suite.selected.has(r.id)} onToggle={() => suite.toggle(r.id)} />
                <td style={TD}>{productCell(r)}</td>
                <td style={{ ...TD, textAlign: "end" }}>{priceCell(r)}</td>
                <td style={TD}>{stockCell(r)}</td>
                <td style={{ ...TD, textAlign: "center" }}>
                  <strong className="gui-num text-sm font-bold">{fmtNum(r.sold30d, lang)}</strong>
                  <span className="block text-xs gui-muted">{t(lang, "units", "وحدة")}</span>
                </td>
                <td style={{ ...TD, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                  <button type="button"
                    className="gui-chip min-h-8! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!"
                    aria-pressed={r.published}
                    aria-label={r.published
                      ? t(lang, `Hide ${r.nameEn} from store`, `اخفي ${r.name} من المتجر`)
                      : t(lang, `Publish ${r.nameEn}`, `انشر ${r.name}`)}
                    onClick={() => setPublished([r.id], !r.published)}>
                    {r.published ? <Eye size={14} aria-hidden /> : <EyeOff size={14} aria-hidden />}
                    {r.published ? t(lang, "Published", "منشور") : t(lang, "Hidden", "مخفي")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 px-4 pb-3 sm:grid-cols-2 lg:hidden">
        {suite.view.map((r, i) => (
          <article key={r.id} data-suite-row tabIndex={0}
            className="gui-inset gui-rise p-3.5"
            style={{
              animationDelay: `${i * 45}ms`, opacity: r.published ? 1 : .75,
              borderColor: suite.selected.has(r.id) ? "var(--gui-brand)" : undefined,
              boxShadow: suite.selected.has(r.id)
                ? "0 0 0 2px color-mix(in srgb,var(--gui-brand) 35%,transparent)" : undefined,
            }}
            aria-label={t(lang, r.nameEn, r.name)}
            onKeyDown={(e) => rowKeyDown(e, {
              onActivate: () => props.onRowClick?.(r),
              onToggle: () => suite.toggle(r.id),
            })}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">{productCell(r)}</div>
              <Checkbox aria-label={t(lang, `Select ${r.nameEn}`, `حدّد ${r.name}`)}
                checked={suite.selected.has(r.id)} onChange={() => suite.toggle(r.id)} />
            </div>
            <div className="mt-3 flex items-start justify-between gap-3">
              <span className="text-[13px] gui-muted">
                {t(lang, "Sold in 30 days", "مبيعات ٣٠ يوم")}:{" "}
                <strong className="gui-num" style={{ color: "var(--gui-ink)" }}>
                  {fmtNum(r.sold30d, lang)}</strong>
              </span>
              {priceCell(r)}
            </div>
            <div className="mt-3 border-t pt-3" style={{ borderColor: "var(--gui-line)" }}>
              {stockCell(r)}
            </div>
          </article>
        ))}
      </div>
    </SuiteShell>
  );
}

/* =========================================================== 4 · finance */

export interface SuiteLedgerEntry {
  id: string; // journal entry no, e.g. "JV-3118"
  date: string;
  account: string; accountEn: string;
  description: string; descriptionEn: string;
  source: string; sourceEn: string;
  debit: number; credit: number;
  reconciled: boolean;
}

export const DEMO_SUITE_LEDGER: SuiteLedgerEntry[] = [
  { id: "JV-3118", date: "2026-12-16", account: "النقدية — خزنة مدينة نصر", accountEn: "Cash — Nasr City safe", description: "تحصيل مبيعات نقدية من فرع مدينة نصر", descriptionEn: "Cash sales collected, Nasr City branch", source: "نقطة بيع", sourceEn: "POS", debit: 18450, credit: 0, reconciled: false },
  { id: "JV-3117", date: "2026-12-16", account: "مصروفات شحن وتوصيل", accountEn: "Shipping & delivery expense", description: "فواتير شركة الشحن — أسبوع ٥٠", descriptionEn: "Courier invoices — week 50", source: "فاتورة مورد", sourceEn: "Supplier bill", debit: 3920, credit: 0, reconciled: false },
  { id: "JV-3116", date: "2026-12-15", account: "إيرادات مبيعات المتجر", accountEn: "Store sales revenue", description: "مبيعات المتجر الإلكتروني — ١٥ ديسمبر", descriptionEn: "Online store sales — 15 Dec", source: "المتجر", sourceEn: "Store", debit: 0, credit: 26180, reconciled: true },
  { id: "JV-3115", date: "2026-12-15", account: "البنك — الحساب الجاري", accountEn: "Bank — current account", description: "تحويلات إنستاباي من العملاء", descriptionEn: "Customer InstaPay transfers", source: "كشف بنك", sourceEn: "Bank feed", debit: 12400, credit: 0, reconciled: true },
  { id: "JV-3114", date: "2026-12-14", account: "موردون — شركة النيل للتوريدات", accountEn: "Suppliers — Nile Supplies Co.", description: "دفعة على الحساب مقابل فاتورة ٨٨٢", descriptionEn: "Payment on account, invoice 882", source: "تحويل بنكي", sourceEn: "Bank transfer", debit: 0, credit: 30000, reconciled: true },
  { id: "JV-3113", date: "2026-12-14", account: "مخزون بضاعة", accountEn: "Merchandise inventory", description: "استلام بضاعة — فاتورة ٨٨٢", descriptionEn: "Goods received — invoice 882", source: "إذن استلام", sourceEn: "Goods receipt", debit: 30000, credit: 0, reconciled: true },
  { id: "JV-3112", date: "2026-12-13", account: "مرتبات وأجور", accountEn: "Salaries & wages", description: "مرتبات ديسمبر — دفعة أولى", descriptionEn: "December salaries — first run", source: "مسير مرتبات", sourceEn: "Payroll", debit: 96400, credit: 0, reconciled: false },
  { id: "JV-3111", date: "2026-12-12", account: "إيرادات مبيعات المتجر", accountEn: "Store sales revenue", description: "مبيعات المتجر الإلكتروني — ١٢ ديسمبر", descriptionEn: "Online store sales — 12 Dec", source: "المتجر", sourceEn: "Store", debit: 0, credit: 21940, reconciled: true },
  { id: "JV-3110", date: "2026-12-11", account: "مصروفات إعلانات", accountEn: "Advertising expense", description: "حملة إعلانات ممولة — ديسمبر", descriptionEn: "Paid ads campaign — December", source: "بطاقة شركة", sourceEn: "Company card", debit: 7500, credit: 0, reconciled: false },
  { id: "JV-3109", date: "2026-12-10", account: "عملاء — حسابات مدينة", accountEn: "Customers — receivables", description: "بيع آجل لشركة الأفق للتجارة", descriptionEn: "Credit sale to Al-Ufuq Trading", source: "فاتورة بيع", sourceEn: "Sales invoice", debit: 45200, credit: 0, reconciled: false },
  { id: "JV-3108", date: "2026-12-09", account: "إيجار فروع", accountEn: "Branch rent", description: "إيجار فرع المعادي — ديسمبر", descriptionEn: "Maadi branch rent — December", source: "تحويل بنكي", sourceEn: "Bank transfer", debit: 22000, credit: 0, reconciled: true },
  { id: "JV-3107", date: "2026-12-08", account: "البنك — الحساب الجاري", accountEn: "Bank — current account", description: "تحصيل شيك عميل رقم ٤٥١٩", descriptionEn: "Customer cheque 4519 cleared", source: "كشف بنك", sourceEn: "Bank feed", debit: 15800, credit: 0, reconciled: true },
];

export interface FinanceTableProps extends TableSuiteProps<SuiteLedgerEntry> {
  /** Balance before the first entry in view (running balance starts here). */
  openingBalance?: number;
  onReconcileChange?: (ids: string[], reconciled: boolean) => void;
}

type LedgerFilter = "all" | "debit" | "credit" | "unreconciled";

export function FinanceTable(props: FinanceTableProps) {
  const { locale, lang = locale ?? "ar", dir, state = "ready", pageSize = 7 } = props;
  const opening = props.openingBalance ?? 142300;
  const [rows, setRows] = useState<SuiteLedgerEntry[]>(props.rows ?? DEMO_SUITE_LEDGER);
  useEffect(() => { if (props.rows) setRows(props.rows); }, [props.rows]);
  const [account, setAccount] = useState("all");
  const [notice, setNotice] = useState<{ text: string; undo?: () => void } | null>(null);

  const accounts = useMemo(() => {
    const seen = new Map<string, string>();
    rows.forEach((r) => seen.set(r.account, r.accountEn));
    return [...seen.entries()].map(([ar, en]) => ({ ar, en }));
  }, [rows]);

  const suite = useSuite({
    rows, pageSize, lang, resetKey: account,
    searchText: (r) => [r.id, r.account, r.accountEn, r.description, r.descriptionEn,
      r.source, r.sourceEn, String(r.debit || r.credit)].join(" "),
    filterOf: (r): LedgerFilter => r.debit > 0 ? "debit" : "credit",
    extraFilter: (r) => account === "all" || r.account === account,
    sortValue: (r, key) => key === "amount" ? Math.max(r.debit, r.credit)
      : key === "account" ? pick(lang, r.account, r.accountEn)
      : r.date,
    initialSort: { key: "date", dir: -1 },
  });

  /* The chip row needs a 4th state (unreconciled) that filterOf can't express
     alone, so re-filter when it is active. */
  const chipFilter = suite.filter as LedgerFilter | "all";
  const visible = useMemo(() => chipFilter === "unreconciled"
    ? rows.filter((r) => !r.reconciled
        && (account === "all" || r.account === account)
        && matches(suite.query, [r.id, r.account, r.accountEn, r.description,
            r.descriptionEn, r.source, r.sourceEn].join(" ")))
    : suite.filtered,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [chipFilter, rows, account, suite.query, suite.filtered]);
  const visibleSorted = useMemo(() => chipFilter === "unreconciled"
    ? [...visible].sort((a, b) => {
        const va = suite.sort.key === "amount" ? Math.max(a.debit, a.credit)
          : suite.sort.key === "account" ? pick(lang, a.account, a.accountEn) : a.date;
        const vb = suite.sort.key === "amount" ? Math.max(b.debit, b.credit)
          : suite.sort.key === "account" ? pick(lang, b.account, b.accountEn) : b.date;
        const cmp = typeof va === "number" && typeof vb === "number"
          ? va - vb : String(va).localeCompare(String(vb), lang);
        return cmp * suite.sort.dir;
      })
    : suite.sorted,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [visible, chipFilter, suite.sorted, suite.sort, lang]);
  const pages = Math.max(1, Math.ceil(visibleSorted.length / pageSize));
  const page = Math.min(suite.page, pages - 1);
  const view = visibleSorted.slice(page * pageSize, page * pageSize + pageSize);

  /* Running balance is chronological over the filtered set, whatever the sort. */
  const balanceById = useMemo(() => {
    const chrono = [...visible].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
    let balance = opening;
    const map = new Map<string, number>();
    chrono.forEach((r) => { balance += r.debit - r.credit; map.set(r.id, balance); });
    return { map, closing: balance };
  }, [visible, opening]);

  const totalDebit = visible.reduce((s, r) => s + r.debit, 0);
  const totalCredit = visible.reduce((s, r) => s + r.credit, 0);
  const unreconciled = rows.filter((r) => !r.reconciled);
  const unreconciledValue = unreconciled.reduce((s, r) => s + Math.max(r.debit, r.credit), 0);
  const balanced = Math.abs((opening + totalDebit - totalCredit) - balanceById.closing) < 0.005;

  const setReconciled = (ids: string[], reconciled: boolean) => {
    const before = rows;
    setRows(rows.map((r) => ids.includes(r.id) ? { ...r, reconciled } : r));
    props.onReconcileChange?.(ids, reconciled);
    props.onBulkAction?.(reconciled ? "reconcile" : "unreconcile", ids);
    setNotice({
      text: reconciled
        ? t(lang, `${ids.length} entr${ids.length === 1 ? "y" : "ies"} reconciled.`,
            `اتسوّى ${fmtNum(ids.length, lang)} قيد.`)
        : t(lang, `${ids.length} entr${ids.length === 1 ? "y" : "ies"} marked unreconciled.`,
            `اتعلّم ${fmtNum(ids.length, lang)} قيد كغير مسوّى.`),
      undo: () => setRows(before),
    });
    suite.setSelected(new Set());
  };
  const exportStatement = (ids: string[]) => {
    exportCsv("ledger-statement.csv",
      rows.filter((r) => ids.includes(r.id)).map((r) => ({
        [t(lang, "Entry", "القيد")]: r.id,
        [t(lang, "Date", "التاريخ")]: r.date,
        [t(lang, "Account", "الحساب")]: pick(lang, r.account, r.accountEn),
        [t(lang, "Description", "البيان")]: pick(lang, r.description, r.descriptionEn),
        [t(lang, "Debit", "مدين")]: r.debit || "",
        [t(lang, "Credit", "دائن")]: r.credit || "",
        [t(lang, "Reconciled", "مسوّى")]: r.reconciled
          ? t(lang, "Yes", "نعم") : t(lang, "No", "لا"),
      })));
    props.onBulkAction?.("export-statement", ids);
    setNotice({ text: t(lang, "Statement downloaded.", "اتنزّل كشف الحساب.") });
  };

  const money = (v: number, strong = false) => v === 0
    ? <span className="gui-faint" aria-hidden>—</span>
    : <span className={`gui-num whitespace-nowrap text-sm ${strong ? "font-extrabold" : "font-semibold"}`}>
        {fmtMoney(v, lang, "EGP", 2)}
      </span>;

  return (
    <SuiteShell
      lang={lang} dir={dir} className={props.className} state={state} onRetry={props.onRetry}
      title={props.title ?? t(lang, "General ledger", "دفتر القيود اليومية")}
      subtitle={props.subtitle ?? t(lang,
        `${visible.length} of ${rows.length} entries · opening ${fmtMoney(opening, lang)} → closing ${fmtMoney(balanceById.closing, lang)}`,
        `${fmtNum(visible.length, lang)} من ${fmtNum(rows.length, lang)} قيد · رصيد أول المدة ${fmtMoney(opening, lang)} ← رصيد الإقفال ${fmtMoney(balanceById.closing, lang)}`)}
      kpis={[
        { icon: ArrowDown, label: t(lang, "Total debit (in view)", "إجمالي المدين (المعروض)"),
          value: fmtMoney(totalDebit, lang), tone: "success",
          hint: t(lang, `${visible.filter((r) => r.debit > 0).length} debit entries`,
            `${fmtNum(visible.filter((r) => r.debit > 0).length, lang)} قيد مدين`) },
        { icon: ArrowUp, label: t(lang, "Total credit (in view)", "إجمالي الدائن (المعروض)"),
          value: fmtMoney(totalCredit, lang), tone: "danger",
          hint: t(lang, `${visible.filter((r) => r.credit > 0).length} credit entries`,
            `${fmtNum(visible.filter((r) => r.credit > 0).length, lang)} قيد دائن`) },
        { icon: Scale, label: t(lang, "Net movement", "صافي الحركة"),
          value: fmtMoney(totalDebit - totalCredit, lang), tone: "brand",
          hint: balanced
            ? <span className="flex items-center gap-1 font-semibold" style={{ color: "var(--gui-success)" }}>
                <BadgeCheck size={14} aria-hidden />
                {t(lang, "Balances with closing", "متوازن مع رصيد الإقفال")}
              </span>
            : t(lang, "Check the opening balance", "راجع رصيد أول المدة") },
        { icon: ClipboardList, label: t(lang, "Awaiting reconciliation", "بانتظار التسوية"),
          value: fmtNum(unreconciled.length, lang), tone: unreconciled.length ? "warning" : "success",
          hint: t(lang, `Worth ${fmtMoney(unreconciledValue, lang)}`,
            `بقيمة ${fmtMoney(unreconciledValue, lang)}`) },
      ]}
      search={{
        value: suite.query, onChange: suite.setQuery,
        placeholder: t(lang, "Search entry, account, description, amount…", "دوّر برقم القيد أو الحساب أو البيان أو المبلغ…"),
        label: t(lang, "Search ledger entries", "ابحث في القيود"),
      }}
      chips={{
        value: suite.filter, onChange: suite.setFilter,
        label: t(lang, "Filter ledger entries", "فلتر القيود"),
        options: [
          { value: "all", label: t(lang, "All entries", "كل القيود"), count: rows.length },
          { value: "debit", label: t(lang, "Debit", "مدين"), count: rows.filter((r) => r.debit > 0).length },
          { value: "credit", label: t(lang, "Credit", "دائن"), count: rows.filter((r) => r.credit > 0).length },
          { value: "unreconciled", label: t(lang, "Unreconciled", "غير مسوّاة"), count: unreconciled.length },
        ],
      }}
      toolbarExtra={(
        <select className={`gui-input ${INPUT} w-auto! max-w-56 text-[13px]!`}
          style={{ paddingInlineStart: ".6rem" }} value={account}
          onChange={(e) => setAccount(e.target.value)}
          aria-label={t(lang, "Filter by account", "فلتر بالحساب")}>
          <option value="all">{t(lang, "All accounts", "كل الحسابات")}</option>
          {accounts.map((a) => (
            <option key={a.ar} value={a.ar}>{pick(lang, a.ar, a.en)}</option>
          ))}
        </select>
      )}
      bulk={suite.selected.size ? {
        count: suite.selected.size, onClear: () => suite.setSelected(new Set()),
        children: (<>
          <Button variant="soft" size="sm" className={BTN}
            onClick={() => setReconciled([...suite.selected], true)}>
            <BadgeCheck size={15} aria-hidden />{t(lang, "Reconcile", "تسوية")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN}
            onClick={() => setReconciled([...suite.selected], false)}>
            <RotateCcw size={15} aria-hidden />{t(lang, "Unreconcile", "إلغاء التسوية")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN}
            onClick={() => exportStatement([...suite.selected])}>
            <Download size={15} aria-hidden />{t(lang, "Statement CSV", "كشف CSV")}
          </Button>
        </>),
      } : null}
      notice={notice && {
        text: notice.text, onDismiss: () => setNotice(null),
        actionLabel: notice.undo ? t(lang, "Undo", "تراجع") : undefined,
        onAction: notice.undo ? () => { notice.undo?.(); setNotice(null); } : undefined,
      }}
      isEmpty={visibleSorted.length === 0}
      emptyTitle={t(lang, "No entries match your filters", "مفيش قيود مطابقة للفلاتر")}
      emptyHint={t(lang, "Try another account, or clear the filters to see the full ledger.",
        "جرّب حساب تاني، أو امسح الفلاتر عشان تشوف الدفتر كله.")}
      hasFilters={suite.hasFilters || account !== "all"}
      onClearFilters={() => { suite.clearFilters(); setAccount("all"); }}
      pagination={{
        page, pages, total: visibleSorted.length, pageSize, onPage: suite.setPage,
      }}
      footer={state === "ready" && visibleSorted.length > 0 && (
        <p className="flex items-center gap-1.5 px-4 pb-3 pt-1 text-xs gui-muted sm:px-5">
          <HandCoins size={14} aria-hidden className="flex-none" />
          {t(lang,
            "Running balance follows entry date order, even when you sort by amount or account.",
            "الرصيد الجاري بيتحسب بترتيب تاريخ القيد، حتى لو رتّبت بالمبلغ أو الحساب.")}
        </p>
      )}>
      <div className="gui-scroll max-w-full overflow-x-auto">
        <table className="gui-table" style={{ minWidth: 780, fontSize: ".875rem" }}>
          <caption className="sr-only">
            {t(lang, `Ledger entries, ${visibleSorted.length} rows`,
              `قيود الدفتر، ${fmtNum(visibleSorted.length, lang)} صف`)}
          </caption>
          <thead>
            <tr>
              <CheckTh lang={lang}
                checked={view.length > 0 && view.every((r) => suite.selected.has(r.id))}
                indeterminate={view.some((r) => suite.selected.has(r.id))
                  && !view.every((r) => suite.selected.has(r.id))}
                onChange={(on) => suite.setSelected((prev) => {
                  const next = new Set(prev);
                  view.forEach((r) => (on ? next.add(r.id) : next.delete(r.id)));
                  return next;
                })} />
              <SortTh lang={lang} label={t(lang, "Date · entry", "التاريخ · القيد")} sortKey="date"
                sort={suite.sort} onSort={suite.toggleSort} />
              <SortTh lang={lang} label={t(lang, "Account · description", "الحساب · البيان")}
                sortKey="account" sort={suite.sort} onSort={suite.toggleSort} />
              <PlainTh>{t(lang, "Source", "المصدر")}</PlainTh>
              <SortTh lang={lang} label={t(lang, "Debit", "مدين")} sortKey="amount"
                sort={suite.sort} onSort={suite.toggleSort} align="end" />
              <PlainTh align="end">{t(lang, "Credit", "دائن")}</PlainTh>
              <PlainTh align="end">{t(lang, "Balance", "الرصيد")}</PlainTh>
              <PlainTh align="center">{t(lang, "Reconciled", "التسوية")}</PlainTh>
            </tr>
          </thead>
          <tbody>
            {view.map((r) => {
              const balance = balanceById.map.get(r.id) ?? opening;
              return (
                <tr key={r.id} data-suite-row tabIndex={0}
                  data-selected={suite.selected.has(r.id) || undefined}
                  aria-label={t(lang, `Entry ${r.id}, ${r.accountEn}`, `قيد ${r.id}، ${r.account}`)}
                  onKeyDown={(e) => rowKeyDown(e, {
                    onActivate: () => props.onRowClick?.(r),
                    onToggle: () => suite.toggle(r.id),
                  })}
                  onClick={() => props.onRowClick?.(r)}
                  style={{ cursor: props.onRowClick ? "pointer" : undefined }}>
                  <CheckTd lang={lang} id={r.id} checked={suite.selected.has(r.id)}
                    onToggle={() => suite.toggle(r.id)} />
                  <td style={TD}>
                    <span className="grid leading-tight">
                      <span className="gui-num whitespace-nowrap text-[13px] font-semibold">
                        {fmtDate(r.date, lang)}
                      </span>
                      <code dir="ltr" className="gui-num text-xs gui-muted"
                        style={{ textAlign: "start" }}>{r.id}</code>
                    </span>
                  </td>
                  <td style={TD}>
                    <span className="grid min-w-56 leading-tight">
                      <strong className="text-sm font-semibold">{pick(lang, r.account, r.accountEn)}</strong>
                      <span className="text-[13px] gui-muted">{pick(lang, r.description, r.descriptionEn)}</span>
                    </span>
                  </td>
                  <td style={TD}>
                    <span className="gui-tag whitespace-nowrap">
                      <ReceiptText size={12} aria-hidden />{pick(lang, r.source, r.sourceEn)}
                    </span>
                  </td>
                  <td style={{ ...TD, textAlign: "end", color: "var(--gui-success)" }}>{money(r.debit)}</td>
                  <td style={{ ...TD, textAlign: "end", color: "var(--gui-danger)" }}>{money(r.credit)}</td>
                  <td style={{
                    ...TD, textAlign: "end",
                    background: "color-mix(in srgb, var(--gui-brand) 5%, transparent)",
                  }}>
                    <span className="gui-num whitespace-nowrap text-sm font-extrabold"
                      style={{ color: balance < 0 ? "var(--gui-danger)" : undefined }}>
                      {fmtMoney(balance, lang, "EGP", 2)}
                    </span>
                  </td>
                  <td style={{ ...TD, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                    <button type="button"
                      className="gui-chip min-h-8! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!"
                      aria-pressed={r.reconciled}
                      aria-label={r.reconciled
                        ? t(lang, `Entry ${r.id} reconciled — undo`, `القيد ${r.id} مسوّى — إلغاء التسوية`)
                        : t(lang, `Reconcile entry ${r.id}`, `سوّي القيد ${r.id}`)}
                      onClick={() => setReconciled([r.id], !r.reconciled)}>
                      {r.reconciled
                        ? <><BadgeCheck size={14} aria-hidden style={{ color: "var(--gui-success)" }} />
                            {t(lang, "Reconciled", "مسوّى")}</>
                        : <><Clock3 size={14} aria-hidden style={{ color: "var(--gui-warning)" }} />
                            {t(lang, "Pending", "بانتظار التسوية")}</>}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr style={{ background: "var(--gui-surface-2)" }}>
              <td colSpan={4} style={{ ...TD, fontWeight: 800 }}>
                {t(lang, "Totals for the filtered entries", "إجماليات القيود المفلترة")}
                <span className="ms-2 text-xs font-semibold gui-muted">
                  {t(lang, `opening ${fmtMoney(opening, lang)}`, `أول المدة ${fmtMoney(opening, lang)}`)}
                </span>
              </td>
              <td style={{ ...TD, textAlign: "end", color: "var(--gui-success)" }}>{money(totalDebit, true)}</td>
              <td style={{ ...TD, textAlign: "end", color: "var(--gui-danger)" }}>{money(totalCredit, true)}</td>
              <td style={{ ...TD, textAlign: "end" }}>
                <span className="gui-num whitespace-nowrap text-sm font-extrabold">
                  {fmtMoney(balanceById.closing, lang, "EGP", 2)}
                </span>
                <span className="block text-xs font-semibold gui-muted">
                  {t(lang, "closing balance", "رصيد الإقفال")}
                </span>
              </td>
              <td style={TD} />
            </tr>
          </tfoot>
        </table>
      </div>
    </SuiteShell>
  );
}

/* ========================================================== 5 · editable */

export interface SuitePriceRow {
  id: string; sku: string;
  item: string; itemEn: string;
  category: string; categoryEn: string;
  qty: number; unitPrice: number; discount: number; // discount %
  active: boolean;
}

export const DEMO_SUITE_PRICE_LIST: SuitePriceRow[] = [
  { id: "PL-01", sku: "SHR-LIN-BGE-L", item: "قميص كتان بيج", itemEn: "Beige linen shirt", category: "ملابس", categoryEn: "Clothing", qty: 64, unitPrice: 1450, discount: 10, active: true },
  { id: "PL-02", sku: "COF-ARB-250", item: "قهوة عربي بالهيل ٢٥٠جم", itemEn: "Arabic coffee 250g", category: "بقالة فاخرة", categoryEn: "Gourmet", qty: 120, unitPrice: 340, discount: 0, active: true },
  { id: "PL-03", sku: "LMP-BRS-01", item: "أباجورة نحاس شرقية", itemEn: "Oriental brass lamp", category: "المنزل", categoryEn: "Home", qty: 17, unitPrice: 2250, discount: 15, active: true },
  { id: "PL-04", sku: "WCH-CLS-BRN", item: "ساعة يد كلاسيك", itemEn: "Classic wrist watch", category: "إكسسوارات", categoryEn: "Accessories", qty: 0, unitPrice: 2520, discount: 0, active: true },
  { id: "PL-05", sku: "BAG-LTH-BLK", item: "حقيبة يد جلد طبيعي", itemEn: "Leather handbag", category: "إكسسوارات", categoryEn: "Accessories", qty: 23, unitPrice: 1980, discount: 20, active: true },
  { id: "PL-06", sku: "AUD-ANC-WHT", item: "سماعات بعزل ضوضاء", itemEn: "Noise-cancelling earbuds", category: "إلكترونيات", categoryEn: "Electronics", qty: 112, unitPrice: 2450, discount: 5, active: true },
  { id: "PL-07", sku: "CHR-MSH-GRY", item: "كرسي مكتب شبكي", itemEn: "Mesh office chair", category: "المنزل", categoryEn: "Home", qty: 31, unitPrice: 2750, discount: 12, active: true },
  { id: "PL-08", sku: "PRF-OUD-100", item: "عطر عود ملكي ١٠٠مل", itemEn: "Royal oud perfume 100ml", category: "عطور", categoryEn: "Perfume", qty: 85, unitPrice: 925, discount: 0, active: true },
  { id: "PL-09", sku: "SHO-RUN-42", item: "حذاء جري خفيف", itemEn: "Lightweight running shoes", category: "ملابس", categoryEn: "Clothing", qty: 48, unitPrice: 1690, discount: 15, active: false },
  { id: "PL-10", sku: "TOY-WOD-SET", item: "طقم مكعبات خشب", itemEn: "Wooden blocks set", category: "أطفال", categoryEn: "Kids", qty: 56, unitPrice: 620, discount: 25, active: true },
];

type EditField = "qty" | "unitPrice" | "discount";
const lineTotal = (r: SuitePriceRow) =>
  Math.round(r.qty * r.unitPrice * (1 - r.discount / 100) * 100) / 100;

export interface EditableTableProps extends TableSuiteProps<SuitePriceRow> {
  /** Called with the full edited list when the user saves. */
  onSave?: (rows: SuitePriceRow[]) => void;
}

export function EditableTable(props: EditableTableProps) {
  const { locale, lang = locale ?? "ar", dir, state = "ready", pageSize = 10 } = props;
  const [baseline, setBaseline] = useState<SuitePriceRow[]>(props.rows ?? DEMO_SUITE_PRICE_LIST);
  const [rows, setRows] = useState<SuitePriceRow[]>(props.rows ?? DEMO_SUITE_PRICE_LIST);
  useEffect(() => {
    if (props.rows) { setRows(props.rows); setBaseline(props.rows); }
  }, [props.rows]);
  /* Raw text per cell while typing, so "١٢" or "1," never fights the user. */
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [bulkDiscount, setBulkDiscount] = useState("");
  const tableRef = useRef<HTMLDivElement>(null);
  const newCount = useRef(0);

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    rows.forEach((r) => seen.set(r.category, r.categoryEn));
    return [...seen.entries()].map(([ar, en]) => ({ ar, en }));
  }, [rows]);

  const suite = useSuite({
    rows, pageSize, lang,
    searchText: (r) => [r.sku, r.item, r.itemEn, r.category, r.categoryEn].join(" "),
    filterOf: (r) => r.category,
    sortValue: (r, key) => key === "total" ? lineTotal(r)
      : key === "qty" ? r.qty
      : key === "unitPrice" ? r.unitPrice
      : pick(lang, r.item, r.itemEn),
    initialSort: { key: "item", dir: 1 },
  });

  const validate = (r: SuitePriceRow): Partial<Record<EditField, string>> => {
    const errors: Partial<Record<EditField, string>> = {};
    const raw = (f: EditField) => drafts[`${r.id}:${f}`];
    const qtyRaw = raw("qty"), priceRaw = raw("unitPrice"), discRaw = raw("discount");
    if (qtyRaw !== undefined && (Number.isNaN(parseAmount(qtyRaw)) || parseAmount(qtyRaw) < 0
      || !Number.isInteger(parseAmount(qtyRaw)))) {
      errors.qty = t(lang, "Quantity must be a whole number ≥ 0", "الكمية لازم تكون رقم صحيح أكبر من أو يساوي صفر");
    } else if (r.qty < 0) errors.qty = t(lang, "Quantity cannot be negative", "الكمية ماينفعش تكون سالبة");
    if (priceRaw !== undefined && (Number.isNaN(parseAmount(priceRaw)) || parseAmount(priceRaw) <= 0)) {
      errors.unitPrice = t(lang, "Price must be greater than 0", "السعر لازم يكون أكبر من صفر");
    } else if (r.unitPrice <= 0) errors.unitPrice = t(lang, "Price must be greater than 0", "السعر لازم يكون أكبر من صفر");
    if (discRaw !== undefined && (Number.isNaN(parseAmount(discRaw))
      || parseAmount(discRaw) < 0 || parseAmount(discRaw) > 90)) {
      errors.discount = t(lang, "Discount must be 0–90%", "الخصم لازم يكون بين 0 و90%");
    } else if (r.discount < 0 || r.discount > 90) {
      errors.discount = t(lang, "Discount must be 0–90%", "الخصم لازم يكون بين 0 و90%");
    }
    return errors;
  };
  const errorsById = useMemo(() => {
    const map = new Map<string, Partial<Record<EditField, string>>>();
    rows.forEach((r) => { const e = validate(r); if (Object.keys(e).length) map.set(r.id, e); });
    return map;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, drafts, lang]);
  const errorCount = [...errorsById.values()]
    .reduce((s, e) => s + Object.keys(e).length, 0);

  const dirtyIds = useMemo(() => {
    const base = new Map(baseline.map((r) => [r.id, r]));
    return new Set(rows.filter((r) => {
      const b = base.get(r.id);
      return !b || b.qty !== r.qty || b.unitPrice !== r.unitPrice
        || b.discount !== r.discount || b.active !== r.active;
    }).map((r) => r.id));
  }, [rows, baseline]);
  const removedCount = baseline.filter((b) => !rows.some((r) => r.id === b.id)).length;
  const isDirty = dirtyIds.size > 0 || removedCount > 0;
  const grandTotal = suite.filtered.reduce((s, r) => s + lineTotal(r), 0);
  const catCounts = countBy(rows, (r) => r.category);

  const setCell = (id: string, field: EditField, text: string) => {
    setDrafts((d) => ({ ...d, [`${id}:${field}`]: text }));
    const value = parseAmount(text);
    if (!Number.isNaN(value)) {
      setRows((prev) => prev.map((r) => r.id === id ? { ...r, [field]: value } : r));
    }
    setNotice(null);
  };
  const commitCell = (id: string, field: EditField) =>
    setDrafts((d) => { const next = { ...d }; delete next[`${id}:${field}`]; return next; });

  /** Spreadsheet keys: Enter / ↓ next row same column, ↑ previous, Esc reverts cell. */
  const cellKeyDown = (e: KeyboardEvent<HTMLInputElement>, id: string, field: EditField) => {
    if (e.key === "Escape") {
      const base = baseline.find((r) => r.id === id);
      if (base) setRows((prev) => prev.map((r) => r.id === id ? { ...r, [field]: base[field] } : r));
      commitCell(id, field);
      e.currentTarget.blur();
      return;
    }
    if (e.key !== "Enter" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    commitCell(id, field);
    const cells = [...(tableRef.current
      ?.querySelectorAll<HTMLInputElement>(`[data-edit-field="${field}"]`) ?? [])]
      .filter((el) => el.getClientRects().length > 0);
    const i = cells.indexOf(e.currentTarget);
    const target = cells[i + (e.key === "ArrowUp" ? -1 : 1)];
    target?.focus(); target?.select();
  };

  const save = () => {
    if (errorCount > 0) return;
    setBaseline(rows); setDrafts({});
    props.onSave?.(rows);
    props.onBulkAction?.("save", [...dirtyIds]);
    setNotice(t(lang, "Price list saved.", "اتحفظت قائمة الأسعار."));
  };
  const undoAll = () => {
    setRows(baseline); setDrafts({});
    setNotice(t(lang, "Changes discarded — back to the saved list.",
      "اتلغت التعديلات — رجعنا للقائمة المحفوظة."));
    suite.setSelected(new Set());
  };
  const addRow = () => {
    newCount.current += 1;
    const n = newCount.current;
    const row: SuitePriceRow = {
      id: `PL-NEW-${n}`, sku: `NEW-${String(n).padStart(3, "0")}`,
      item: "صنف جديد", itemEn: "New item",
      category: categories[0]?.ar ?? "عام", categoryEn: categories[0]?.en ?? "General",
      qty: 1, unitPrice: 100, discount: 0, active: true,
    };
    setRows((prev) => [row, ...prev]);
    suite.clearFilters(); suite.setPage(0);
    setNotice(t(lang, "New row added at the top — edit its quantity and price, then save.",
      "اتضاف صف جديد في الأول — عدّل الكمية والسعر وبعدين احفظ."));
  };
  const deleteSelected = (ids: string[]) => {
    setRows((prev) => prev.filter((r) => !ids.includes(r.id)));
    props.onBulkAction?.("delete-rows", ids);
    setNotice(t(lang, `${ids.length} row(s) removed — save to confirm, or undo.`,
      `اتشال ${fmtNum(ids.length, lang)} صف — احفظ للتأكيد أو اعمل تراجع.`));
    suite.setSelected(new Set());
  };
  const duplicateSelected = (ids: string[]) => {
    const copies = rows.filter((r) => ids.includes(r.id)).map((r, i) => ({
      ...r, id: `${r.id}-COPY-${Date.now()}-${i}`, sku: `${r.sku}-2`,
      item: `${r.item} (نسخة)`, itemEn: `${r.itemEn} (copy)`,
    }));
    setRows((prev) => [...copies, ...prev]);
    props.onBulkAction?.("duplicate-rows", ids);
    setNotice(t(lang, `${copies.length} row(s) duplicated.`,
      `اتنسخ ${fmtNum(copies.length, lang)} صف.`));
    suite.setSelected(new Set());
  };
  const applyBulkDiscount = (ids: string[]) => {
    const value = parseAmount(bulkDiscount);
    if (Number.isNaN(value) || value < 0 || value > 90) {
      setNotice(t(lang, "Enter a discount between 0 and 90 first.",
        "اكتب خصم بين 0 و90 الأول."));
      return;
    }
    setRows((prev) => prev.map((r) => ids.includes(r.id) ? { ...r, discount: value } : r));
    props.onBulkAction?.("bulk-discount", ids);
    setNotice(t(lang, `${value}% discount set on ${ids.length} row(s) — save to confirm.`,
      `اتحط خصم ${fmtNum(value, lang)}% على ${fmtNum(ids.length, lang)} صف — احفظ للتأكيد.`));
    setBulkDiscount("");
  };

  const editCell = (r: SuitePriceRow, field: EditField, label: string, suffix?: string) => {
    const error = errorsById.get(r.id)?.[field];
    const draft = drafts[`${r.id}:${field}`];
    const dirty = baseline.find((b) => b.id === r.id)?.[field] !== r[field];
    return (
      <span className="grid gap-1">
        <span className="relative block">
          <input
            data-edit-field={field}
            className="gui-input h-9! min-h-9! w-28! py-0! text-end text-sm! font-semibold! max-sm:h-10! max-sm:text-base!"
            style={{
              paddingInlineStart: ".6rem", paddingInlineEnd: suffix ? "1.7rem" : ".6rem",
              borderColor: error ? "var(--gui-danger)"
                : dirty ? "var(--gui-warning)" : undefined,
              background: dirty && !error
                ? "color-mix(in srgb, var(--gui-warning) 8%, var(--gui-surface))" : undefined,
            }}
            inputMode="decimal" dir="ltr"
            value={draft ?? String(r[field])}
            aria-label={`${label} — ${pick(lang, r.item, r.itemEn)}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${r.id}-${field}-error` : undefined}
            onChange={(e) => setCell(r.id, field, e.target.value)}
            onBlur={() => commitCell(r.id, field)}
            onFocus={(e) => e.currentTarget.select()}
            onKeyDown={(e) => cellKeyDown(e, r.id, field)} />
          {suffix && (
            <span aria-hidden className="absolute top-1/2 -translate-y-1/2 text-xs font-bold gui-faint"
              style={{ insetInlineEnd: ".55rem" }}>{suffix}</span>
          )}
          {dirty && !error && (
            <span aria-hidden className="absolute -top-1 size-2 rounded-full"
              style={{ insetInlineStart: "-.2rem", background: "var(--gui-warning)" }} />
          )}
        </span>
        {error && (
          <span id={`${r.id}-${field}-error`} role="alert"
            className="max-w-36 text-xs font-semibold leading-snug" style={{ color: "var(--gui-danger)" }}>
            {error}
          </span>
        )}
      </span>
    );
  };

  return (
    <SuiteShell
      lang={lang} dir={dir} className={props.className} state={state} onRetry={props.onRetry}
      title={props.title ?? t(lang, "Editable price list", "قائمة أسعار قابلة للتحرير")}
      subtitle={props.subtitle ?? t(lang,
        "Type straight into quantity, price or discount. Enter moves down, Esc reverts a cell.",
        "اكتب على طول في الكمية أو السعر أو الخصم. Enter بينزل للصف اللي بعده، وEsc بيرجّع الخلية.")}
      primaryAction={(
        <span className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" className={BTN} onClick={addRow}>
            <Plus size={15} aria-hidden />{t(lang, "Add row", "صف جديد")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN} disabled={!isDirty} onClick={undoAll}>
            <Undo2 size={15} aria-hidden />{t(lang, "Undo all", "تراجع عن الكل")}
          </Button>
          <Button variant="accent" size="sm" className={BTN}
            disabled={!isDirty || errorCount > 0} onClick={save}>
            <Save size={15} aria-hidden />
            {isDirty
              ? t(lang, `Save (${dirtyIds.size + removedCount})`,
                  `حفظ (${fmtNum(dirtyIds.size + removedCount, lang)})`)
              : t(lang, "Saved", "محفوظ")}
          </Button>
        </span>
      )}
      kpis={[
        { icon: ReceiptText, label: t(lang, "List total (in view)", "إجمالي القائمة (المعروض)"),
          value: fmtMoney(grandTotal, lang), tone: "brand",
          hint: t(lang, "Quantity × price after discount", "الكمية × السعر بعد الخصم") },
        { icon: ClipboardList, label: t(lang, "Unsaved changes", "تعديلات غير محفوظة"),
          value: fmtNum(dirtyIds.size + removedCount, lang),
          tone: isDirty ? "warning" : "success",
          hint: isDirty
            ? t(lang, "Highlighted cells differ from saved", "الخلايا المميزة مختلفة عن المحفوظ")
            : t(lang, "Everything matches the saved list", "كله مطابق للقائمة المحفوظة") },
        { icon: BadgeCheck, label: t(lang, "Validation", "التحقق"),
          value: errorCount ? fmtNum(errorCount, lang) : t(lang, "Clean", "سليم"),
          tone: errorCount ? "danger" : "success",
          hint: errorCount
            ? t(lang, "Fix the red cells to save", "صلّح الخلايا الحمرا عشان تحفظ")
            : t(lang, "No invalid cells", "مفيش خلايا غلط") },
        { icon: Boxes, label: t(lang, "Total units", "إجمالي الوحدات"),
          value: fmtNum(suite.filtered.reduce((s, r) => s + r.qty, 0), lang), tone: "info",
          hint: t(lang, `across ${suite.filtered.length} items in view`,
            `في ${fmtNum(suite.filtered.length, lang)} صنف معروض`) },
      ]}
      search={{
        value: suite.query, onChange: suite.setQuery,
        placeholder: t(lang, "Search item or SKU…", "دوّر باسم الصنف أو الكود…"),
        label: t(lang, "Search price list", "ابحث في قائمة الأسعار"),
      }}
      chips={{
        value: suite.filter, onChange: suite.setFilter,
        label: t(lang, "Filter by category", "فلتر بالتصنيف"),
        options: [
          { value: "all", label: t(lang, "All categories", "كل التصنيفات"), count: rows.length },
          ...categories.map((c) => ({
            value: c.ar, label: pick(lang, c.ar, c.en), count: catCounts.get(c.ar) ?? 0,
          })),
        ],
      }}
      bulk={suite.selected.size ? {
        count: suite.selected.size, onClear: () => suite.setSelected(new Set()),
        children: (<>
          <span className="flex items-center gap-1.5">
            <label className="sr-only" htmlFor="suite-bulk-discount">
              {t(lang, "Discount percent for selected", "نسبة الخصم للمحددين")}
            </label>
            <input id="suite-bulk-discount" inputMode="decimal" dir="ltr"
              className="gui-input h-9! min-h-9! w-20! py-0! text-center text-sm! font-semibold!"
              placeholder="%" value={bulkDiscount}
              onChange={(e) => setBulkDiscount(e.target.value)} />
            <Button variant="soft" size="sm" className={BTN}
              onClick={() => applyBulkDiscount([...suite.selected])}>
              <Percent size={15} aria-hidden />{t(lang, "Set discount", "تطبيق الخصم")}
            </Button>
          </span>
          <Button variant="ghost" size="sm" className={BTN}
            onClick={() => duplicateSelected([...suite.selected])}>
            <Copy size={15} aria-hidden />{t(lang, "Duplicate", "نسخ")}
          </Button>
          <Button variant="danger-soft" size="sm" className={BTN}
            onClick={() => deleteSelected([...suite.selected])}>
            <Trash2 size={15} aria-hidden />{t(lang, "Delete rows", "حذف الصفوف")}
          </Button>
        </>),
      } : null}
      notice={notice ? { text: notice, onDismiss: () => setNotice(null) } : null}
      isEmpty={suite.sorted.length === 0}
      emptyTitle={t(lang, "No items match your filters", "مفيش أصناف مطابقة للفلاتر")}
      emptyHint={t(lang, "Clear the filters, or add a new row to start a list.",
        "امسح الفلاتر، أو ضيف صف جديد وابدأ قائمة.")}
      hasFilters={suite.hasFilters}
      onClearFilters={suite.clearFilters}
      pagination={{
        page: suite.page, pages: suite.pages, total: suite.sorted.length,
        pageSize, onPage: suite.setPage,
      }}>
      <div ref={tableRef} className="gui-scroll max-w-full overflow-x-auto">
        <table className="gui-table" style={{ minWidth: 780, fontSize: ".875rem" }}>
          <caption className="sr-only">
            {t(lang, `Editable price list, ${suite.sorted.length} rows`,
              `قائمة أسعار قابلة للتحرير، ${fmtNum(suite.sorted.length, lang)} صف`)}
          </caption>
          <thead>
            <tr>
              <CheckTh lang={lang} checked={suite.allChecked}
                indeterminate={suite.someChecked && !suite.allChecked} onChange={suite.togglePage} />
              <SortTh lang={lang} label={t(lang, "Item", "الصنف")} sortKey="item"
                sort={suite.sort} onSort={suite.toggleSort} />
              <SortTh lang={lang} label={t(lang, "Quantity", "الكمية")} sortKey="qty"
                sort={suite.sort} onSort={suite.toggleSort} align="end" />
              <SortTh lang={lang} label={t(lang, "Unit price", "سعر الوحدة")} sortKey="unitPrice"
                sort={suite.sort} onSort={suite.toggleSort} align="end" />
              <PlainTh align="end">{t(lang, "Discount", "الخصم")}</PlainTh>
              <SortTh lang={lang} label={t(lang, "Line total", "إجمالي السطر")} sortKey="total"
                sort={suite.sort} onSort={suite.toggleSort} align="end" />
              <PlainTh align="center">{t(lang, "Active", "مفعّل")}</PlainTh>
            </tr>
          </thead>
          <tbody>
            {suite.view.map((r) => (
              <tr key={r.id} data-suite-row tabIndex={0}
                data-selected={suite.selected.has(r.id) || undefined}
                aria-label={t(lang, r.itemEn, r.item)}
                onKeyDown={(e) => rowKeyDown(e, {
                  onActivate: () => props.onRowClick?.(r),
                  onToggle: () => suite.toggle(r.id),
                })}
                style={{
                  background: dirtyIds.has(r.id)
                    ? "color-mix(in srgb, var(--gui-warning) 6%, transparent)" : undefined,
                  opacity: r.active ? 1 : .65,
                }}>
                <CheckTd lang={lang} id={r.id}
                  label={t(lang, `Select ${r.itemEn}`, `حدّد ${r.item}`)}
                  checked={suite.selected.has(r.id)} onToggle={() => suite.toggle(r.id)} />
                <td style={TD}>
                  <span className="grid min-w-44 leading-tight">
                    <strong className="flex items-center gap-1.5 truncate text-sm font-semibold">
                      <span className="truncate">{pick(lang, r.item, r.itemEn)}</span>
                      {dirtyIds.has(r.id) && (
                        <span className="gui-tag flex-none"
                          style={{ color: "var(--gui-warning)", borderColor: "color-mix(in srgb, var(--gui-warning) 45%, transparent)" }}>
                          {t(lang, "Edited", "معدّل")}
                        </span>
                      )}
                    </strong>
                    <span className="text-xs gui-muted">
                      <code dir="ltr" className="gui-num">{r.sku}</code>
                      {" · "}{pick(lang, r.category, r.categoryEn)}
                    </span>
                  </span>
                </td>
                <td style={{ ...TD, textAlign: "end" }}>
                  {editCell(r, "qty", t(lang, "Quantity", "الكمية"))}
                </td>
                <td style={{ ...TD, textAlign: "end" }}>
                  {editCell(r, "unitPrice", t(lang, "Unit price in EGP", "سعر الوحدة بالجنيه"),
                    t(lang, "EGP", "ج.م"))}
                </td>
                <td style={{ ...TD, textAlign: "end" }}>
                  {editCell(r, "discount", t(lang, "Discount percent", "نسبة الخصم"), "%")}
                </td>
                <td style={{ ...TD, textAlign: "end" }}>
                  <strong className="gui-num whitespace-nowrap text-sm font-extrabold">
                    {fmtMoney(lineTotal(r), lang, "EGP", 2)}
                  </strong>
                  {r.discount > 0 && (
                    <span className="block text-xs gui-muted">
                      {t(lang, "you save", "بتوفّر")}{" "}
                      <span className="gui-num" style={{ color: "var(--gui-success)" }}>
                        {fmtMoney(r.qty * r.unitPrice * (r.discount / 100), lang)}
                      </span>
                    </span>
                  )}
                </td>
                <td style={{ ...TD, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                  <button type="button"
                    className="gui-chip min-h-8! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!"
                    aria-pressed={r.active}
                    aria-label={r.active
                      ? t(lang, `Deactivate ${r.itemEn}`, `عطّل ${r.item}`)
                      : t(lang, `Activate ${r.itemEn}`, `فعّل ${r.item}`)}
                    onClick={() => setRows((prev) => prev.map((x) =>
                      x.id === r.id ? { ...x, active: !x.active } : x))}>
                    {r.active
                      ? <><Check size={14} aria-hidden style={{ color: "var(--gui-success)" }} />
                          {t(lang, "Active", "مفعّل")}</>
                      : <><EyeOff size={14} aria-hidden />{t(lang, "Inactive", "معطّل")}</>}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: "var(--gui-surface-2)" }}>
              <td colSpan={5} style={{ ...TD, fontWeight: 800 }}>
                {t(lang, "Grand total (filtered items)", "الإجمالي العام (الأصناف المفلترة)")}
              </td>
              <td style={{ ...TD, textAlign: "end" }}>
                <strong className="gui-num whitespace-nowrap text-base font-extrabold"
                  style={{ color: "var(--gui-brand-strong)" }}>
                  {fmtMoney(grandTotal, lang, "EGP", 2)}
                </strong>
              </td>
              <td style={TD} />
            </tr>
          </tfoot>
        </table>
      </div>
    </SuiteShell>
  );
}

/* ============================================================== 6 · tree */

export interface SuiteTreeNode {
  id: string; code: string;
  name: string; nameEn: string;
  kind: string; kindEn: string;
  owner: string; ownerEn: string;
  items: number;   // own items (children roll up on top)
  revenue: number; // own revenue in EGP (children roll up on top)
  active: boolean;
  children?: SuiteTreeNode[];
}

export const DEMO_SUITE_TREE: SuiteTreeNode[] = [
  { id: "cat-clothing", code: "CAT-100", name: "الملابس", nameEn: "Clothing", kind: "قسم رئيسي", kindEn: "Department", owner: "مريم سامح", ownerEn: "Mariam Sameh", items: 12, revenue: 48200, active: true, children: [
    { id: "cat-men", code: "CAT-110", name: "رجالي", nameEn: "Men", kind: "تصنيف", kindEn: "Category", owner: "كريم عادل", ownerEn: "Karim Adel", items: 86, revenue: 214500, active: true, children: [
      { id: "cat-shirts", code: "CAT-111", name: "قمصان", nameEn: "Shirts", kind: "تصنيف فرعي", kindEn: "Subcategory", owner: "كريم عادل", ownerEn: "Karim Adel", items: 34, revenue: 98200, active: true },
      { id: "cat-trousers", code: "CAT-112", name: "بنطلونات", nameEn: "Trousers", kind: "تصنيف فرعي", kindEn: "Subcategory", owner: "ريم أشرف", ownerEn: "Reem Ashraf", items: 29, revenue: 76400, active: true },
      { id: "cat-winter", code: "CAT-113", name: "شتوي", nameEn: "Winter wear", kind: "تصنيف فرعي", kindEn: "Subcategory", owner: "ريم أشرف", ownerEn: "Reem Ashraf", items: 23, revenue: 39900, active: false },
    ] },
    { id: "cat-women", code: "CAT-120", name: "حريمي", nameEn: "Women", kind: "تصنيف", kindEn: "Category", owner: "سارة محمود", ownerEn: "Sara Mahmoud", items: 94, revenue: 268700, active: true, children: [
      { id: "cat-dresses", code: "CAT-121", name: "فساتين", nameEn: "Dresses", kind: "تصنيف فرعي", kindEn: "Subcategory", owner: "سارة محمود", ownerEn: "Sara Mahmoud", items: 41, revenue: 152300, active: true },
      { id: "cat-abayas", code: "CAT-122", name: "عبايات", nameEn: "Abayas", kind: "تصنيف فرعي", kindEn: "Subcategory", owner: "هبة الله مصطفى", ownerEn: "Hebatallah Mostafa", items: 53, revenue: 116400, active: true },
    ] },
  ] },
  { id: "cat-home", code: "CAT-200", name: "المنزل والمعيشة", nameEn: "Home & living", kind: "قسم رئيسي", kindEn: "Department", owner: "محمود عبد الرحمن", ownerEn: "Mahmoud Abdelrahman", items: 8, revenue: 31500, active: true, children: [
    { id: "cat-furniture", code: "CAT-210", name: "أثاث", nameEn: "Furniture", kind: "تصنيف", kindEn: "Category", owner: "محمود عبد الرحمن", ownerEn: "Mahmoud Abdelrahman", items: 47, revenue: 189600, active: true, children: [
      { id: "cat-desks", code: "CAT-211", name: "مكاتب وكراسي", nameEn: "Desks & chairs", kind: "تصنيف فرعي", kindEn: "Subcategory", owner: "عمر فاروق", ownerEn: "Omar Farouk", items: 26, revenue: 121800, active: true },
      { id: "cat-lighting", code: "CAT-212", name: "إضاءة", nameEn: "Lighting", kind: "تصنيف فرعي", kindEn: "Subcategory", owner: "عمر فاروق", ownerEn: "Omar Farouk", items: 21, revenue: 67800, active: true },
    ] },
    { id: "cat-kitchen", code: "CAT-220", name: "مطبخ وسفرة", nameEn: "Kitchen & dining", kind: "تصنيف", kindEn: "Category", owner: "دينا وليد", ownerEn: "Dina Walid", items: 63, revenue: 84500, active: true },
  ] },
  { id: "cat-electronics", code: "CAT-300", name: "الإلكترونيات", nameEn: "Electronics", kind: "قسم رئيسي", kindEn: "Department", owner: "أحمد الشاذلي", ownerEn: "Ahmed Elshazly", items: 5, revenue: 12900, active: true, children: [
    { id: "cat-audio", code: "CAT-310", name: "صوتيات", nameEn: "Audio", kind: "تصنيف", kindEn: "Category", owner: "أحمد الشاذلي", ownerEn: "Ahmed Elshazly", items: 38, revenue: 143200, active: true },
    { id: "cat-phones", code: "CAT-320", name: "هواتف وإكسسواراتها", nameEn: "Phones & accessories", kind: "تصنيف", kindEn: "Category", owner: "يوسف ناصر", ownerEn: "Youssef Nasser", items: 71, revenue: 312800, active: true, children: [
      { id: "cat-cases", code: "CAT-321", name: "جرابات وحماية", nameEn: "Cases & protection", kind: "تصنيف فرعي", kindEn: "Subcategory", owner: "يوسف ناصر", ownerEn: "Youssef Nasser", items: 44, revenue: 38900, active: true },
    ] },
  ] },
  { id: "cat-beauty", code: "CAT-400", name: "الجمال والعطور", nameEn: "Beauty & perfume", kind: "قسم رئيسي", kindEn: "Department", owner: "نور الدين حسن", ownerEn: "Nour Eldin Hassan", items: 9, revenue: 27600, active: true, children: [
    { id: "cat-perfume", code: "CAT-410", name: "عطور شرقية", nameEn: "Oriental perfumes", kind: "تصنيف", kindEn: "Category", owner: "نور الدين حسن", ownerEn: "Nour Eldin Hassan", items: 52, revenue: 118900, active: true },
    { id: "cat-skincare", code: "CAT-420", name: "عناية بالبشرة", nameEn: "Skincare", kind: "تصنيف", kindEn: "Category", owner: "فاطمة الزهراء علي", ownerEn: "Fatma Alzahraa Ali", items: 67, revenue: 96400, active: false },
  ] },
];

interface FlatNode {
  node: SuiteTreeNode; depth: number; parentId: string | null;
  hasChildren: boolean; rollupItems: number; rollupRevenue: number;
  descendantIds: string[];
}

const rollup = (n: SuiteTreeNode): { items: number; revenue: number; ids: string[] } => {
  let items = n.items, revenue = n.revenue;
  const ids: string[] = [];
  (n.children ?? []).forEach((c) => {
    const sub = rollup(c);
    items += sub.items; revenue += sub.revenue; ids.push(c.id, ...sub.ids);
  });
  return { items, revenue, ids };
};

export interface TreeTableProps extends TableSuiteProps<SuiteTreeNode> {
  onActiveChange?: (ids: string[], active: boolean) => void;
}

export function TreeTable(props: TreeTableProps) {
  const { locale, lang = locale ?? "ar", dir, state = "ready" } = props;
  const [roots, setRoots] = useState<SuiteTreeNode[]>(props.rows ?? DEMO_SUITE_TREE);
  useEffect(() => { if (props.rows) setRoots(props.rows); }, [props.rows]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [sort, setSort] = useState<SortState>({ key: "revenue", dir: -1 });
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set((props.rows ?? DEMO_SUITE_TREE).map((r) => r.id)));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState<{ text: string; undo?: () => void } | null>(null);

  const allNodes = useMemo(() => {
    const list: SuiteTreeNode[] = [];
    const walk = (n: SuiteTreeNode) => { list.push(n); (n.children ?? []).forEach(walk); };
    roots.forEach(walk);
    return list;
  }, [roots]);

  const searching = query.trim() !== "";
  /** Ids that match the search, plus every ancestor (so matches are visible). */
  const matchInfo = useMemo(() => {
    const matched = new Set<string>(), visible = new Set<string>();
    if (!searching && status === "all") return { matched, visible: null as Set<string> | null };
    const nodeMatches = (n: SuiteTreeNode) =>
      (status === "all" || (status === "active") === n.active) &&
      matches(query, [n.code, n.name, n.nameEn, n.kind, n.kindEn, n.owner, n.ownerEn].join(" "));
    const walk = (n: SuiteTreeNode, ancestors: string[]): boolean => {
      const self = nodeMatches(n);
      if (self) matched.add(n.id);
      let childVisible = false;
      (n.children ?? []).forEach((c) => { if (walk(c, [...ancestors, n.id])) childVisible = true; });
      if (self || childVisible) {
        visible.add(n.id);
        ancestors.forEach((a) => visible.add(a));
        return true;
      }
      return false;
    };
    roots.forEach((r) => walk(r, []));
    return { matched, visible };
  }, [roots, query, status, searching]);

  const flat = useMemo(() => {
    const out: FlatNode[] = [];
    const sortKids = (nodes: SuiteTreeNode[]) => [...nodes].sort((a, b) => {
      const ra = rollup(a), rb = rollup(b);
      const va = sort.key === "name" ? pick(lang, a.name, a.nameEn)
        : sort.key === "items" ? ra.items : ra.revenue;
      const vb = sort.key === "name" ? pick(lang, b.name, b.nameEn)
        : sort.key === "items" ? rb.items : rb.revenue;
      const cmp = typeof va === "number" && typeof vb === "number"
        ? va - vb : String(va).localeCompare(String(vb), lang);
      return cmp * sort.dir;
    });
    const walk = (n: SuiteTreeNode, depth: number, parentId: string | null) => {
      if (matchInfo.visible && !matchInfo.visible.has(n.id)) return;
      const r = rollup(n);
      out.push({
        node: n, depth, parentId, hasChildren: (n.children?.length ?? 0) > 0,
        rollupItems: r.items, rollupRevenue: r.revenue, descendantIds: r.ids,
      });
      /* While searching/filtering, ancestors of matches open automatically. */
      const open = searching || status !== "all" ? true : expanded.has(n.id);
      if (open) sortKids(n.children ?? []).forEach((c) => walk(c, depth + 1, n.id));
    };
    sortKids(roots).forEach((r) => walk(r, 0, null));
    return out;
  }, [roots, expanded, matchInfo, sort, lang, searching, status]);

  const totalRevenue = roots.reduce((s, r) => s + rollup(r).revenue, 0);
  const totalItems = roots.reduce((s, r) => s + rollup(r).items, 0);
  const activeCount = allNodes.filter((n) => n.active).length;
  const maxDepth = useMemo(() => {
    const depth = (n: SuiteTreeNode): number =>
      1 + Math.max(0, ...(n.children ?? []).map(depth));
    return Math.max(0, ...roots.map(depth));
  }, [roots]);

  const toggleExpand = (id: string) => setExpanded((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const expandAll = () => setExpanded(new Set(
    allNodes.filter((n) => n.children?.length).map((n) => n.id)));
  const collapseAll = () => setExpanded(new Set());

  /** Selecting a parent cascades to its whole subtree; checkbox shows indeterminate. */
  const toggleSelect = (f: FlatNode) => setSelected((prev) => {
    const next = new Set(prev);
    const ids = [f.node.id, ...f.descendantIds];
    const allOn = ids.every((id) => next.has(id));
    ids.forEach((id) => (allOn ? next.delete(id) : next.add(id)));
    return next;
  });

  const setActive = (ids: string[], active: boolean) => {
    const before = roots;
    const apply = (n: SuiteTreeNode): SuiteTreeNode => ({
      ...n, active: ids.includes(n.id) ? active : n.active,
      children: n.children?.map(apply),
    });
    setRoots(roots.map(apply));
    props.onActiveChange?.(ids, active);
    props.onBulkAction?.(active ? "activate" : "deactivate", ids);
    setNotice({
      text: active
        ? t(lang, `${ids.length} node(s) activated.`, `اتفعّل ${fmtNum(ids.length, lang)} عنصر.`)
        : t(lang, `${ids.length} node(s) deactivated.`, `اتعطّل ${fmtNum(ids.length, lang)} عنصر.`),
      undo: () => setRoots(before),
    });
    setSelected(new Set());
  };
  const exportTree = (ids: string[]) => {
    const chosen = flat.filter((f) => ids.includes(f.node.id));
    exportCsv("category-tree.csv", chosen.map((f) => ({
      [t(lang, "Code", "الكود")]: f.node.code,
      [t(lang, "Name", "الاسم")]: `${"— ".repeat(f.depth)}${pick(lang, f.node.name, f.node.nameEn)}`,
      [t(lang, "Level", "المستوى")]: f.depth + 1,
      [t(lang, "Items (rollup)", "المنتجات (تجميعي)")]: f.rollupItems,
      [t(lang, "Revenue EGP (rollup)", "الإيرادات (تجميعي)")]: f.rollupRevenue,
      [t(lang, "Active", "مفعّل")]: f.node.active ? t(lang, "Yes", "نعم") : t(lang, "No", "لا"),
    })));
    props.onBulkAction?.("export-tree", ids);
    setNotice({ text: t(lang, "Tree exported to CSV.", "اتصدّرت الشجرة لملف CSV.") });
  };

  const treeKeyDown = (e: KeyboardEvent<HTMLElement>, f: FlatNode) => {
    if (e.target !== e.currentTarget) return;
    /* Arrow keys mirror in RTL: ← opens the branch, → closes it. */
    const openKey = lang === "ar" ? "ArrowLeft" : "ArrowRight";
    const closeKey = lang === "ar" ? "ArrowRight" : "ArrowLeft";
    if (e.key === openKey && f.hasChildren && !expanded.has(f.node.id)) {
      e.preventDefault(); toggleExpand(f.node.id);
    } else if (e.key === closeKey && f.hasChildren && expanded.has(f.node.id)) {
      e.preventDefault(); toggleExpand(f.node.id);
    } else {
      rowKeyDown(e, {
        onActivate: () => (f.hasChildren ? toggleExpand(f.node.id) : props.onRowClick?.(f.node)),
        onToggle: () => toggleSelect(f),
      });
    }
  };

  const toggleSort = (key: string) =>
    setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : 1 }));

  return (
    <SuiteShell
      lang={lang} dir={dir} className={props.className} state={state} onRetry={props.onRetry}
      title={props.title ?? t(lang, "Category tree", "شجرة التصنيفات")}
      subtitle={props.subtitle ?? t(lang,
        searching
          ? `${matchInfo.matched.size} match(es) — ancestors opened automatically`
          : `${allNodes.length} nodes · revenue and items roll up from children`,
        searching
          ? `${fmtNum(matchInfo.matched.size, lang)} نتيجة — اتفتحت الفروع اللي فوقها تلقائيًا`
          : `${fmtNum(allNodes.length, lang)} عنصر · الإيرادات والمنتجات بتتجمع من الفروع`)}
      primaryAction={(
        <span className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" className={BTN} onClick={expandAll}>
            <FolderTree size={15} aria-hidden />{t(lang, "Expand all", "فتح الكل")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN} onClick={collapseAll}>
            {t(lang, "Collapse all", "طي الكل")}
          </Button>
        </span>
      )}
      kpis={[
        { icon: Banknote, label: t(lang, "Total revenue", "إجمالي الإيرادات"),
          value: fmtMoney(totalRevenue, lang), tone: "success",
          hint: t(lang, "Rolled up from every branch", "متجمعة من كل الفروع") },
        { icon: Boxes, label: t(lang, "Total items", "إجمالي المنتجات"),
          value: fmtNum(totalItems, lang), tone: "brand",
          hint: t(lang, `in ${roots.length} top-level departments`,
            `في ${fmtNum(roots.length, lang)} أقسام رئيسية`) },
        { icon: BadgeCheck, label: t(lang, "Active nodes", "عناصر مفعّلة"),
          value: `${fmtNum(activeCount, lang)} / ${fmtNum(allNodes.length, lang)}`, tone: "info",
          hint: <ProgressBar value={allNodes.length ? (activeCount / allNodes.length) * 100 : 0}
            tone="var(--gui-info)" label={t(lang, "Active share", "نسبة المفعّل")} /> },
        { icon: FolderTree, label: t(lang, "Tree depth", "عمق الشجرة"),
          value: fmtNum(maxDepth, lang), tone: "accent",
          hint: t(lang, "levels from department to leaf", "مستويات من القسم لآخر فرع") },
      ]}
      search={{
        value: query, onChange: setQuery,
        placeholder: t(lang, "Search any level — parents open for you…", "دوّر في أي مستوى — الفروع هتفتح لوحدها…"),
        label: t(lang, "Search the tree", "ابحث في الشجرة"),
      }}
      chips={{
        value: status,
        onChange: (v) => setStatus(v as "all" | "active" | "inactive"),
        label: t(lang, "Filter by status", "فلتر بالحالة"),
        options: [
          { value: "all", label: t(lang, "All", "الكل"), count: allNodes.length },
          { value: "active", label: t(lang, "Active", "مفعّل"), count: activeCount },
          { value: "inactive", label: t(lang, "Inactive", "معطّل"), count: allNodes.length - activeCount },
        ],
      }}
      bulk={selected.size ? {
        count: selected.size, onClear: () => setSelected(new Set()),
        children: (<>
          <Button variant="soft" size="sm" className={BTN}
            onClick={() => setActive([...selected], true)}>
            <Check size={15} aria-hidden />{t(lang, "Activate", "تفعيل")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN}
            onClick={() => setActive([...selected], false)}>
            <EyeOff size={15} aria-hidden />{t(lang, "Deactivate", "تعطيل")}
          </Button>
          <Button variant="ghost" size="sm" className={BTN}
            onClick={() => exportTree([...selected])}>
            <Download size={15} aria-hidden />{t(lang, "Export tree CSV", "تصدير الشجرة CSV")}
          </Button>
        </>),
      } : null}
      notice={notice && {
        text: notice.text, onDismiss: () => setNotice(null),
        actionLabel: notice.undo ? t(lang, "Undo", "تراجع") : undefined,
        onAction: notice.undo ? () => { notice.undo?.(); setNotice(null); } : undefined,
      }}
      isEmpty={flat.length === 0}
      emptyTitle={t(lang, "Nothing in the tree matches", "مفيش حاجة في الشجرة مطابقة")}
      emptyHint={t(lang, "Try a different search, or clear the status filter.",
        "جرّب بحث تاني، أو امسح فلتر الحالة.")}
      hasFilters={searching || status !== "all"}
      onClearFilters={() => { setQuery(""); setStatus("all"); }}
      footer={state === "ready" && flat.length > 0 && (
        <p className="px-4 pb-3 pt-2 text-xs gui-muted sm:px-5">
          {t(lang,
            `Showing ${flat.length} of ${allNodes.length} nodes. Keyboard: ↑↓ move, ${lang === "ar" ? "←" : "→"} open branch, ${lang === "ar" ? "→" : "←"} close, Space selects the whole subtree.`,
            `عرض ${fmtNum(flat.length, lang)} من ${fmtNum(allNodes.length, lang)} عنصر. الكيبورد: ↑↓ للتنقل، ← لفتح الفرع، → لطيّه، ومسافة لتحديد الفرع كله.`)}
        </p>
      )}>
      <div className="gui-scroll max-w-full overflow-x-auto">
        <table className="gui-table" role="treegrid"
          aria-label={t(lang, "Category tree", "شجرة التصنيفات")}
          style={{ minWidth: 780, fontSize: ".875rem" }}>
          <thead>
            <tr>
              <th scope="col" style={{ width: 44, padding: ".35rem .5rem .35rem .85rem" }}>
                <span className="sr-only">{t(lang, "Select", "تحديد")}</span>
              </th>
              <SortTh lang={lang} label={t(lang, "Name", "الاسم")} sortKey="name"
                sort={sort} onSort={toggleSort} />
              <PlainTh>{t(lang, "Owner", "المسؤول")}</PlainTh>
              <SortTh lang={lang} label={t(lang, "Items (rollup)", "المنتجات (تجميعي)")}
                sortKey="items" sort={sort} onSort={toggleSort} align="center" />
              <SortTh lang={lang} label={t(lang, "Revenue (rollup)", "الإيرادات (تجميعي)")}
                sortKey="revenue" sort={sort} onSort={toggleSort} align="end" />
              <PlainTh>{t(lang, "Share", "الحصة")}</PlainTh>
              <PlainTh align="center">{t(lang, "Status", "الحالة")}</PlainTh>
            </tr>
          </thead>
          <tbody>
            {flat.map((f) => {
              const n = f.node;
              const isOpen = searching || status !== "all" ? true : expanded.has(n.id);
              const ids = [n.id, ...f.descendantIds];
              const checkedCount = ids.filter((id) => selected.has(id)).length;
              const share = totalRevenue ? (f.rollupRevenue / totalRevenue) * 100 : 0;
              const isMatch = searching && matchInfo.matched.has(n.id);
              return (
                <tr key={n.id} data-suite-row tabIndex={0} role="row"
                  aria-level={f.depth + 1}
                  aria-expanded={f.hasChildren ? isOpen : undefined}
                  aria-selected={checkedCount > 0}
                  data-selected={selected.has(n.id) || undefined}
                  aria-label={t(lang, `${n.nameEn}, level ${f.depth + 1}`,
                    `${n.name}، مستوى ${fmtNum(f.depth + 1, lang)}`)}
                  onKeyDown={(e) => treeKeyDown(e, f)}
                  onClick={() => props.onRowClick?.(n)}
                  style={{
                    cursor: props.onRowClick ? "pointer" : undefined,
                    opacity: n.active ? 1 : .62,
                    background: isMatch
                      ? "color-mix(in srgb, var(--gui-accent) 12%, transparent)" : undefined,
                  }}>
                  <td role="gridcell" style={{ padding: ".55rem .5rem .55rem .85rem" }}
                    onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      aria-label={t(lang,
                        `Select ${n.nameEn}${f.hasChildren ? " and its subtree" : ""}`,
                        `حدّد ${n.name}${f.hasChildren ? " وفروعه" : ""}`)}
                      checked={checkedCount === ids.length}
                      indeterminate={checkedCount > 0 && checkedCount < ids.length}
                      onChange={() => toggleSelect(f)} />
                  </td>
                  <td role="gridcell" style={{
                    ...TD,
                    position: "sticky", insetInlineStart: 0, zIndex: 1,
                    background: "var(--gui-surface)",
                    boxShadow: "1px 0 0 var(--gui-line)",
                  }}>
                    <span className="flex min-w-60 items-center gap-1.5"
                      style={{ paddingInlineStart: `${f.depth * 1.6}rem` }}>
                      {f.hasChildren ? (
                        <button type="button"
                          className="grid size-8 flex-none place-items-center rounded-md transition-colors hover:bg-[var(--gui-surface-2)] max-sm:size-9"
                          aria-expanded={isOpen}
                          aria-label={isOpen
                            ? t(lang, `Collapse ${n.nameEn}`, `اطوي ${n.name}`)
                            : t(lang, `Expand ${n.nameEn}`, `افتح ${n.name}`)}
                          onClick={(e) => { e.stopPropagation(); toggleExpand(n.id); }}>
                          <ChevronDown size={16} aria-hidden
                            style={{
                              transform: isOpen ? undefined : `rotate(${lang === "ar" ? 90 : -90}deg)`,
                              transition: "transform .15s",
                            }} />
                        </button>
                      ) : (
                        <span aria-hidden className="grid size-8 flex-none place-items-center max-sm:size-9">
                          <span className="size-1.5 rounded-full" style={{ background: "var(--gui-faint)" }} />
                        </span>
                      )}
                      <span className="grid min-w-0 leading-tight">
                        <strong className={`truncate text-sm ${f.depth === 0 ? "font-extrabold" : "font-semibold"}`}>
                          {pick(lang, n.name, n.nameEn)}
                          {isMatch && (
                            <span className="gui-tag ms-2 align-middle"
                              style={{ color: "var(--gui-accent-strong)" }}>
                              {t(lang, "Match", "نتيجة بحث")}
                            </span>
                          )}
                        </strong>
                        <span className="text-xs gui-muted">
                          <code dir="ltr" className="gui-num">{n.code}</code>
                          {" · "}{pick(lang, n.kind, n.kindEn)}
                          {f.hasChildren && (
                            <> · {t(lang, `${n.children!.length} branches`,
                              `${fmtNum(n.children!.length, lang)} فروع مباشرة`)}</>
                          )}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td role="gridcell" style={TD}>
                    <span className="flex min-w-36 items-center gap-2">
                      <Avatar name={pick(lang, n.owner, n.ownerEn)} size={28} />
                      <span className="truncate text-[13px]">{pick(lang, n.owner, n.ownerEn)}</span>
                    </span>
                  </td>
                  <td role="gridcell" style={{ ...TD, textAlign: "center" }}>
                    <strong className="gui-num text-sm font-bold">{fmtNum(f.rollupItems, lang)}</strong>
                    {f.hasChildren && (
                      <span className="block text-xs gui-muted">
                        {t(lang, `${n.items} own`, `${fmtNum(n.items, lang)} مباشرة`)}
                      </span>
                    )}
                  </td>
                  <td role="gridcell" style={{ ...TD, textAlign: "end" }}>
                    <strong className="gui-num whitespace-nowrap text-sm font-extrabold">
                      {fmtMoney(f.rollupRevenue, lang)}
                    </strong>
                    {f.hasChildren && (
                      <span className="block text-xs gui-muted">
                        {t(lang, `${fmtMoney(n.revenue, lang)} own`,
                          `${fmtMoney(n.revenue, lang)} مباشرة`)}
                      </span>
                    )}
                  </td>
                  <td role="gridcell" style={TD}>
                    <span className="grid min-w-24 gap-1">
                      <span className="gui-num text-xs font-bold gui-muted">{fmtPct(share, lang)}</span>
                      <ProgressBar value={share}
                        tone={f.depth === 0 ? "var(--gui-brand)" : "var(--gui-accent)"}
                        label={t(lang, `${n.nameEn} share ${Math.round(share)}%`,
                          `حصة ${n.name} ${fmtPct(share, lang)}`)} />
                    </span>
                  </td>
                  <td role="gridcell" style={{ ...TD, textAlign: "center" }}
                    onClick={(e) => e.stopPropagation()}>
                    <button type="button"
                      className="gui-chip min-h-8! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!"
                      aria-pressed={n.active}
                      aria-label={n.active
                        ? t(lang, `Deactivate ${n.nameEn}`, `عطّل ${n.name}`)
                        : t(lang, `Activate ${n.nameEn}`, `فعّل ${n.name}`)}
                      onClick={() => setActive([n.id], !n.active)}>
                      {n.active
                        ? <><Check size={14} aria-hidden style={{ color: "var(--gui-success)" }} />
                            {t(lang, "Active", "مفعّل")}</>
                        : <><EyeOff size={14} aria-hidden />{t(lang, "Inactive", "معطّل")}</>}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SuiteShell>
  );
}
