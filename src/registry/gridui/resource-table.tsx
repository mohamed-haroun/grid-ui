/**
 * @gridui
 * name: resource-table
 * title: Connected resource table
 * titleAr: جدول بيانات متصل
 * description: Search, status chips, sorting, selection, column picker, CSV export, pagination, loading/empty/error. بحث وفلاتر حالة وترتيب وتحديد وإظهار أعمدة وتصدير CSV وصفحات وحالات تحميل/فراغ/خطأ.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives, status-badge
 * categories: data
 * variants: connected, compact, cards
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Columns3, Download,
  Eye, Inbox, MoreHorizontal, Pencil, Phone, Plus, Search, Trash2, X,
} from "lucide-react";
import {
  AsyncBoundary, Avatar, Button, Card, Checkbox, Dropdown, GuiRoot, IconButton,
  MenuItem, MenuLabel, MenuSeparator, download, fmtDate, fmtMoney, fmtNum, t, toCsv,
  type AsyncState, type GuiCommonProps,
} from "./primitives";
import { StatusBadge, STATUS_META, type StatusKey } from "./status-badge";

export interface OrderRow {
  id: string; customer: string; phone: string; city: string;
  total: number; status: StatusKey; date: string; items: number; channel: string;
}
export const DEMO_ORDERS: OrderRow[] = [
  { id: "ORD-1042", customer: "أحمد الشاذلي", phone: "0100 123 4567", city: "القاهرة", total: 4850, status: "paid", date: "2026-12-15", items: 3, channel: "المتجر" },
  { id: "ORD-1041", customer: "سارة محمود", phone: "0111 987 6543", city: "الجيزة", total: 1290, status: "pending", date: "2026-12-15", items: 1, channel: "واتساب" },
  { id: "ORD-1040", customer: "محمود عبد الرحمن", phone: "0122 555 0184", city: "الإسكندرية", total: 12750, status: "processing", date: "2026-12-14", items: 8, channel: "المتجر" },
  { id: "ORD-1039", customer: "نورهان خالد", phone: "0155 321 7788", city: "المنصورة", total: 640, status: "overdue", date: "2026-12-12", items: 2, channel: "انستجرام" },
  { id: "ORD-1038", customer: "كريم سامي", phone: "0109 876 1122", city: "طنطا", total: 3320, status: "shipped", date: "2026-12-13", items: 4, channel: "المتجر" },
  { id: "ORD-1037", customer: "هبة الله مصطفى", phone: "0114 222 9900", city: "أسيوط", total: 2100, status: "partial", date: "2026-12-11", items: 2, channel: "واتساب" },
  { id: "ORD-1036", customer: "عمر فاروق", phone: "0127 654 3321", city: "القاهرة", total: 899, status: "delivered", date: "2026-12-10", items: 1, channel: "المتجر" },
  { id: "ORD-1035", customer: "ريم أشرف", phone: "0106 111 4455", city: "الزقازيق", total: 5640, status: "paid", date: "2026-12-10", items: 5, channel: "انستجرام" },
  { id: "ORD-1034", customer: "يوسف ناصر", phone: "0150 999 8877", city: "الإسماعيلية", total: 1750, status: "cancelled", date: "2026-12-09", items: 2, channel: "المتجر" },
  { id: "ORD-1033", customer: "منى حسان", phone: "0112 333 2211", city: "بنها", total: 980, status: "new", date: "2026-12-16", items: 1, channel: "واتساب" },
  { id: "ORD-1032", customer: "طارق عزيز", phone: "0103 777 6655", city: "الفيوم", total: 7410, status: "processing", date: "2026-12-14", items: 6, channel: "المتجر" },
  { id: "ORD-1031", customer: "دينا وليد", phone: "0128 444 1100", city: "بورسعيد", total: 2600, status: "paid", date: "2026-12-08", items: 3, channel: "انستجرام" },
];

export interface ResourceColumn<Row> {
  key: string;
  header: { en: string; ar: string } | string;
  sortable?: boolean;
  align?: "start" | "end" | "center";
  hideable?: boolean;
  value?: (row: Row) => string | number;
  render?: (row: Row) => ReactNode;
}

export interface ResourceTableProps<Row extends { id: string | number }> extends GuiCommonProps {
  rows?: Row[];
  columns?: Array<ResourceColumn<Row>>;
  /** connected = full toolbar table · compact = dense rows, minimal chrome · cards = card grid */
  variant?: "connected" | "compact" | "cards";
  state?: AsyncState;
  title?: string;
  subtitle?: string;
  pageSize?: number;
  searchable?: boolean;
  selectable?: boolean;
  selected?: Set<string | number>;
  onSelect?: (ids: Set<string | number>) => void;
  onRowClick?: (row: Row) => void;
  /** Row-menu Edit. Falls back to onRowClick. */
  onEdit?: (row: Row) => void;
  /** Row-menu Delete. When provided the parent owns removal (no local hide). */
  onDelete?: (row: Row) => void;
  onAdd?: () => void;
  onRetry?: () => void;
  /** Status keys offered as quick-filter chips. Pass [] to hide. */
  statusFilters?: StatusKey[];
  getStatus?: (row: Row) => StatusKey | undefined;
  searchText?: (row: Row) => string;
}

const defaultColumns = (lang: "ar" | "en"): Array<ResourceColumn<OrderRow>> => [
  {
    key: "customer", header: { en: "Customer", ar: "العميل" }, sortable: true, value: (r) => r.customer,
    render: (r) => (
      <span className="flex min-w-52 items-center gap-3">
        <Avatar name={r.customer} size={40} />
        <span className="grid min-w-0 leading-snug">
          <strong className="truncate">{r.customer}</strong>
          <span className="gui-ltr gui-num text-[13px] gui-muted"
            style={{ textAlign: lang === "ar" ? "right" : "left" }}>{r.phone}</span>
        </span>
      </span>
    ),
  },
  { key: "id", header: { en: "Order", ar: "الطلب" }, sortable: true,
    render: (r) => <code dir="ltr" className="gui-num whitespace-nowrap text-sm font-bold" style={{ color: "var(--gui-brand-strong)" }}>{r.id}</code> },
  { key: "city", header: { en: "City", ar: "المدينة" }, sortable: true, hideable: true,
    render: (r) => <span className="whitespace-nowrap">{r.city}</span> },
  { key: "items", header: { en: "Items", ar: "المنتجات" }, sortable: true, align: "center", hideable: true,
    render: (r) => <span className="gui-tag gui-num">{fmtNum(r.items, lang)}</span> },
  { key: "date", header: { en: "Date", ar: "التاريخ" }, sortable: true, hideable: true,
    render: (r) => <span className="gui-num whitespace-nowrap gui-muted">{fmtDate(r.date, lang)}</span> },
  { key: "status", header: { en: "Status", ar: "الحالة" }, sortable: true,
    render: (r) => <StatusBadge status={r.status} lang={lang} pulse={r.status === "pending"} /> },
  { key: "total", header: { en: "Total", ar: "الإجمالي" }, sortable: true, align: "end",
    render: (r) => <strong className="gui-num whitespace-nowrap text-base">{fmtMoney(r.total, lang)}</strong> },
];

export function ResourceTable<Row extends { id: string | number } = OrderRow>(props: ResourceTableProps<Row>) {
  const {
    locale, lang = locale ?? "ar", dir, variant = "connected", state = "ready", pageSize: initialPageSize = 6,
    searchable = true, selectable = true, onRowClick, onEdit, onDelete, onAdd, onRetry, className,
  } = props;
  const rows = (props.rows ?? DEMO_ORDERS) as Row[];
  const columns = props.columns ?? (defaultColumns(lang) as unknown as Array<ResourceColumn<Row>>);
  const getStatus = props.getStatus ?? ((r: Row) => (r as unknown as OrderRow).status);
  const statusFilters = props.statusFilters ?? (["paid", "pending", "processing", "overdue"] as StatusKey[]);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusKey | "all">("all");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 }>({ key: "date", dir: -1 });
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [innerSelected, setInnerSelected] = useState<Set<string | number>>(new Set());
  const selected = props.selected ?? innerSelected;
  const setSelected = (ids: Set<string | number>) => { setInnerSelected(ids); props.onSelect?.(ids); };
  const [deleted, setDeleted] = useState<Set<string | number>>(new Set());

  const visibleColumns = columns.filter((c) => !hidden.has(c.key));
  const alive = useMemo(() => rows.filter((r) => !deleted.has(r.id)), [rows, deleted]);

  const normalize = (v: string) => v.toLowerCase()
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[ً-ٰٟ]/g, "") // Arabic diacritics
    .replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[إأآ]/g, "ا")
    .replace(/[\s\-()]/g, "");
  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return alive.filter((r) => {
      if (status !== "all" && getStatus(r) !== status) return false;
      if (!q) return true;
      const hay = props.searchText
        ? props.searchText(r)
        : columns.map((c) => String(c.value?.(r) ?? (r as Record<string, unknown>)[c.key] ?? "")).join(" ");
      return normalize(hay).includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alive, query, status, columns, props.searchText]);

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort.key);
    return [...filtered].sort((a, b) => {
      const va = col?.value?.(a) ?? (a as Record<string, unknown>)[sort.key];
      const vb = col?.value?.(b) ?? (b as Record<string, unknown>)[sort.key];
      const cmp = typeof va === "number" && typeof vb === "number"
        ? va - vb : String(va ?? "").localeCompare(String(vb ?? ""), lang);
      return cmp * sort.dir;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, sort, columns, lang]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pages - 1);
  const view = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize);
  useEffect(() => { setPage(0); }, [query, status, pageSize]);

  const pageIds = view.map((r) => r.id);
  const allChecked = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const someChecked = pageIds.some((id) => selected.has(id));
  const toggle = (id: string | number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };
  const totalSum = useMemo(
    () => filtered.reduce((sum, r) => sum + (Number((r as unknown as OrderRow).total) || 0), 0),
    [filtered]);
  const statusCounts = useMemo(() => {
    const counts = new Map<StatusKey, number>();
    for (const r of alive) {
      const st = getStatus(r);
      if (st) counts.set(st, (counts.get(st) ?? 0) + 1);
    }
    return counts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alive]);
  const clearFilters = () => { setQuery(""); setStatus("all"); };

  const exportCsv = () => download("orders.csv", toCsv(sorted.map((r) =>
    Object.fromEntries(visibleColumns.map((c) => [
      header(c), c.value?.(r) ?? (r as Record<string, unknown>)[c.key] ?? "",
    ])))), "text/csv;charset=utf-8");

  const header = (c: ResourceColumn<Row>) => typeof c.header === "string" ? c.header : t(lang, c.header.en, c.header.ar);
  const cell = (c: ResourceColumn<Row>, r: Row) =>
    c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "—");

  const toolbar = variant !== "compact" && (
    <div className="flex flex-wrap items-center gap-2.5 px-5 pb-4 pt-5 sm:px-6">
      <div className="me-auto grid leading-tight">
        <h3 className="text-lg font-extrabold">{props.title ?? t(lang, "Orders", "الطلبات")}</h3>
        <p className="text-sm leading-relaxed gui-muted" aria-live="polite">
          {props.subtitle ?? t(lang,
            `${filtered.length} of ${alive.length} orders · ${fmtMoney(totalSum, lang)} total`,
            `${fmtNum(filtered.length, lang)} من ${fmtNum(alive.length, lang)} طلب · الإجمالي ${fmtMoney(totalSum, lang)}`)}
        </p>
      </div>
      {searchable && (
        <label className="relative min-w-0 flex-1 basis-60 sm:max-w-80">
          <Search size={17} aria-hidden className="absolute top-1/2 -translate-y-1/2"
            style={{ insetInlineStart: ".8rem", color: "var(--gui-faint)" }} />
          <input type="search" className="gui-input" style={{ paddingInlineStart: "2.5rem", paddingInlineEnd: query ? "3rem" : undefined }}
            value={query} onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape" && query) { e.stopPropagation(); setQuery(""); } }}
            placeholder={t(lang, "Search name, phone, order…", "دوّر بالاسم أو الموبايل…")}
            aria-label={t(lang, "Search rows", "ابحث في الصفوف")} />
          {query && (
            <button type="button" aria-label={t(lang, "Clear search", "امسح البحث")}
              onClick={(e) => { setQuery(""); e.currentTarget.closest("label")?.querySelector("input")?.focus(); }}
              className="absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center"
              style={{ insetInlineEnd: ".1rem", color: "var(--gui-faint)" }}>
              <X size={16} aria-hidden />
            </button>
          )}
        </label>
      )}
      <Dropdown label={t(lang, "Toggle columns", "إظهار الأعمدة")} trigger={
        <Button variant="ghost" size="sm"><Columns3 size={16} aria-hidden />{t(lang, "Columns", "الأعمدة")}</Button>
      }>
        <MenuLabel>{t(lang, "Visible columns", "الأعمدة الظاهرة")}</MenuLabel>
        {columns.map((c) => (
          <MenuItem key={c.key} checked={!hidden.has(c.key)}
            disabled={!hidden.has(c.key) && (c.hideable === false || visibleColumns.length <= 2)}
            onClick={() => setHidden((p) => { const n = new Set(p); if (n.has(c.key)) n.delete(c.key); else n.add(c.key); return n; })}>
            {header(c)}
          </MenuItem>
        ))}
      </Dropdown>
      <Button variant="ghost" size="sm" onClick={exportCsv}>
        <Download size={16} aria-hidden />CSV
      </Button>
      <Button size="sm" variant="accent" onClick={onAdd}>
        <Plus size={16} aria-hidden />{t(lang, "New order", "طلب جديد")}
      </Button>
    </div>
  );

  const chips = variant === "connected" && statusFilters.length > 0 && (
    <div className="flex flex-wrap items-center gap-2 px-5 pb-4 sm:px-6" role="group" aria-label={t(lang, "Filter by status", "فلتر بالحالة")}>
      <button type="button" className="gui-chip" data-active={status === "all"} aria-pressed={status === "all"}
        onClick={() => setStatus("all")}>
        {t(lang, "All", "الكل")}<span className="gui-count gui-num">{fmtNum(alive.length, lang)}</span>
      </button>
      {statusFilters.map((s) => (
        <button key={s} type="button" className="gui-chip" data-active={status === s} aria-pressed={status === s}
          onClick={() => setStatus(status === s ? "all" : s)}>
          <span className="gui-dot" style={{ width: 7, height: 7, background: "currentColor" }} aria-hidden />
          {t(lang, STATUS_META[s].en, STATUS_META[s].ar)}
          <span className="gui-count gui-num">{fmtNum(statusCounts.get(s) ?? 0, lang)}</span>
        </button>
      ))}
      {selected.size > 0 && (
        <span className="ms-auto inline-flex items-center gap-2 text-sm font-bold" style={{ color: "var(--gui-brand-strong)" }}>
          {t(lang, `${selected.size} selected`, `تم تحديد ${fmtNum(selected.size, lang)}`)}
          <button type="button" className="min-h-11 px-1 underline" onClick={() => setSelected(new Set())}>
            {t(lang, "Clear", "إلغاء")}
          </button>
        </span>
      )}
    </div>
  );

  const rowActions = (r: Row) => (
    <Dropdown label={t(lang, "Row actions", "إجراءات الصف")} trigger={
      <IconButton label={t(lang, "Row actions", "إجراءات الصف")}><MoreHorizontal size={18} aria-hidden /></IconButton>
    }>
      {(close) => (
        <>
          <MenuItem icon={<Eye size={16} aria-hidden />} onClick={() => { onRowClick?.(r); close(); }}>
            {t(lang, "View details", "عرض التفاصيل")}
          </MenuItem>
          <MenuItem icon={<Pencil size={16} aria-hidden />}
            onClick={() => { (onEdit ?? onRowClick)?.(r); close(); }}>{t(lang, "Edit", "تعديل")}</MenuItem>
          {(r as unknown as OrderRow).phone && (
            <MenuItem icon={<Phone size={16} aria-hidden />}
              onClick={() => {
                window.location.href = `tel:${String((r as unknown as OrderRow).phone).replace(/[^+\d]/g, "")}`;
                close();
              }}>{t(lang, "Call customer", "اتصال بالعميل")}</MenuItem>
          )}
          <MenuSeparator />
          <MenuItem danger icon={<Trash2 size={16} aria-hidden />}
            onClick={() => {
              if (onDelete) onDelete(r);
              else setDeleted((p) => new Set(p).add(r.id));
              if (selected.has(r.id)) {
                const next = new Set(selected); next.delete(r.id); setSelected(next);
              }
              close();
            }}>
            {t(lang, "Delete", "حذف")}
          </MenuItem>
        </>
      )}
    </Dropdown>
  );

  const pagination = (
    <div className="flex flex-wrap items-center gap-3 px-5 py-4 text-sm sm:px-6">
      <span className="gui-muted">
        {sorted.length === 0 ? t(lang, "No rows", "مفيش صفوف") : t(lang,
          `Showing ${safePage * pageSize + 1}–${Math.min(sorted.length, (safePage + 1) * pageSize)} of ${sorted.length}`,
          `عرض ${fmtNum(safePage * pageSize + 1, lang)}–${fmtNum(Math.min(sorted.length, (safePage + 1) * pageSize), lang)} من ${fmtNum(sorted.length, lang)}`)}
      </span>
      <label className="ms-auto flex items-center gap-2 gui-muted">
        {t(lang, "Per page", "في الصفحة")}
        <select className="gui-input" style={{ width: "auto", paddingBlock: ".35rem", paddingInlineStart: ".7rem", paddingInlineEnd: "2rem" }}
          value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}
          aria-label={t(lang, "Rows per page", "عدد الصفوف في الصفحة")}>
          {[4, 6, 10, 20].map((n) => <option key={n} value={n}>{fmtNum(n, lang)}</option>)}
        </select>
      </label>
      <nav className="flex items-center gap-1" aria-label={t(lang, "Pagination", "الصفحات")}>
        <IconButton label={t(lang, "Previous page", "الصفحة اللي قبلها")} disabled={safePage === 0}
          onClick={() => setPage(safePage - 1)}>
          <ChevronLeft size={17} aria-hidden className="rtl:rotate-180" />
        </IconButton>
        {Array.from({ length: pages }, (_, i) => i)
          .filter((i) => pages <= 7 || i === 0 || i === pages - 1 || Math.abs(i - safePage) <= 1)
          .flatMap((i, idx, arr) => idx > 0 && i - arr[idx - 1] > 1 ? [-1, i] : [i])
          .map((i) => i === -1 ? (
            <span key="ellipsis" aria-hidden className="px-1 gui-faint">…</span>
          ) : (
          <button key={i} type="button" aria-current={i === safePage ? "page" : undefined}
            aria-label={t(lang, `Page ${i + 1}`, `صفحة ${fmtNum(i + 1, lang)}`)}
            onClick={() => setPage(i)}
            className="gui-page-btn gui-num grid size-11 place-items-center rounded-[.65rem] text-sm font-bold transition-all"
            style={i === safePage
              ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)", boxShadow: "0 6px 14px -6px var(--gui-brand)" }
              : { color: "var(--gui-muted)" }}>
            {fmtNum(i + 1, lang)}
          </button>
          ))}
        <IconButton label={t(lang, "Next page", "الصفحة اللي بعدها")} disabled={safePage >= pages - 1}
          onClick={() => setPage(safePage + 1)}>
          <ChevronRight size={17} aria-hidden className="rtl:rotate-180" />
        </IconButton>
      </nav>
    </div>
  );

  const empty = (
    <AsyncBoundary state="empty" lang={lang}
      emptyTitle={query || status !== "all"
        ? t(lang, "No orders match your filters", "مفيش طلبات مطابقة للفلاتر")
        : t(lang, "No orders yet", "لسه مفيش طلبات")}
      emptyHint={t(lang, "Try a different search, or clear the filters to see everything.",
        "جرّب بحث تاني، أو امسح الفلاتر عشان تشوف الكل.")}
      emptyAction={(query || status !== "all") && (
        <Button variant="soft" size="sm" onClick={clearFilters}>{t(lang, "Clear filters", "امسح الفلاتر")}</Button>
      )}>
      {null}
    </AsyncBoundary>
  );

  let body: ReactNode;
  if (state !== "ready") {
    body = <div className="px-5 py-4"><AsyncBoundary state={state} lang={lang} onRetry={onRetry}>{null}</AsyncBoundary></div>;
  } else if (!sorted.length) {
    body = empty;
  } else if (variant === "cards") {
    body = (
      <div className="grid gap-3.5 px-5 pb-2 sm:grid-cols-2 xl:grid-cols-3">
        {view.map((r, i) => {
          const o = r as unknown as OrderRow;
          const isSel = selected.has(r.id);
          return (
            <article key={r.id} className="gui-inset gui-rise p-4 transition-all hover:-translate-y-0.5"
              style={{ animationDelay: `${i * 45}ms`, borderColor: isSel ? "var(--gui-brand)" : undefined,
                boxShadow: isSel ? "0 0 0 2px color-mix(in srgb,var(--gui-brand) 35%,transparent)" : undefined }}>
              <div className="flex items-start gap-3">
                <Avatar name={o.customer ?? String(r.id)} size={42} />
                <div className="min-w-0 flex-1 leading-tight">
                  <strong className="block truncate">{o.customer ?? r.id}</strong>
                  <span className="text-[13px] gui-muted">{o.city} · <span className="gui-num">{fmtDate(o.date, lang)}</span></span>
                </div>
                {selectable && (
                  <Checkbox aria-label={t(lang, `Select ${r.id}`, `حدّد ${r.id}`)}
                    checked={isSel} onChange={() => toggle(r.id)} />
                )}
              </div>
              <div className="mt-3.5 flex items-end justify-between gap-2">
                <span className="grid leading-tight">
                  <span className="text-[13px] font-bold gui-faint"><code dir="ltr" className="gui-num">{o.id}</code> · {fmtNum(o.items, lang)} {t(lang, "items", "منتج")}</span>
                  <strong className="gui-num text-xl">{fmtMoney(o.total, lang)}</strong>
                </span>
                {o.status && <StatusBadge status={o.status} lang={lang} />}
              </div>
              <div className="mt-3 flex gap-2 border-t pt-3" style={{ borderColor: "var(--gui-line)" }}>
                <Button variant="soft" size="sm" className="flex-1" onClick={() => onRowClick?.(r)}>
                  <Eye size={15} aria-hidden />{t(lang, "Details", "التفاصيل")}
                </Button>
                {rowActions(r)}
              </div>
            </article>
          );
        })}
      </div>
    );
  } else {
    const dense = variant === "compact";
    body = (
      <div className="gui-scroll overflow-x-auto">
        <table className="gui-table" style={{ minWidth: 900 }}>
          <caption className="sr-only">
            {props.title ?? t(lang, "Orders", "الطلبات")} — {t(lang,
              `${sorted.length} rows`, `${fmtNum(sorted.length, lang)} صف`)}
          </caption>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" style={{ width: 52 }}>
                  <Checkbox aria-label={t(lang, "Select all on this page", "حدّد كل اللي في الصفحة")}
                    checked={allChecked} indeterminate={someChecked && !allChecked}
                    onChange={(e) => setSelected(e.target.checked
                      ? new Set([...selected, ...pageIds])
                      : new Set([...selected].filter((id) => !pageIds.includes(id))))} />
                </th>
              )}
              {visibleColumns.map((c) => (
                <th key={c.key} scope="col" aria-sort={c.sortable && sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
                  style={{ textAlign: c.align === "end" ? "end" : c.align === "center" ? "center" : "start",
                    paddingBlock: dense ? ".45rem" : undefined }}>
                  {c.sortable ? (
                    <button type="button" className="flex min-h-11 w-full items-center gap-1.5 whitespace-nowrap font-extrabold uppercase"
                      aria-label={t(lang,
                        `Sort by ${header(c)}${sort.key === c.key ? (sort.dir === 1 ? ", ascending" : ", descending") : ""}`,
                        `رتّب حسب ${header(c)}${sort.key === c.key ? (sort.dir === 1 ? "، تصاعدي" : "، تنازلي") : ""}`)}
                      style={{ color: sort.key === c.key ? "var(--gui-brand-strong)" : undefined,
                        justifyContent: c.align === "end" ? "flex-end" : c.align === "center" ? "center" : "flex-start" }}
                      onClick={() => setSort({ key: c.key, dir: sort.key === c.key ? (sort.dir === 1 ? -1 : 1) : 1 })}>
                      {header(c)}
                      {sort.key === c.key
                        ? (sort.dir === 1 ? <ArrowUp size={14} aria-hidden /> : <ArrowDown size={14} aria-hidden />)
                        : <ArrowUpDown size={14} aria-hidden style={{ opacity: .45 }} />}
                    </button>
                  ) : header(c)}
                </th>
              ))}
              <th scope="col" style={{ width: 60 }}><span className="sr-only">{t(lang, "Actions", "إجراءات")}</span></th>
            </tr>
          </thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.id} data-selected={selected.has(r.id) || undefined}
                tabIndex={onRowClick ? 0 : undefined}
                aria-label={onRowClick ? t(lang, `Open row ${r.id}`, `افتح الصف ${r.id}`) : undefined}
                onKeyDown={(e) => {
                  if (onRowClick && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault(); onRowClick(r);
                  }
                }}
                onClick={() => onRowClick?.(r)} style={{ cursor: onRowClick ? "pointer" : undefined }}>
                {selectable && (
                  <td style={{ paddingBlock: dense ? ".45rem" : undefined }} onClick={(e) => e.stopPropagation()}>
                    <Checkbox aria-label={t(lang, `Select row ${r.id}`, `حدّد الصف ${r.id}`)}
                      checked={selected.has(r.id)} onChange={() => toggle(r.id)} />
                  </td>
                )}
                {visibleColumns.map((c) => (
                  <td key={c.key} style={{ textAlign: c.align === "end" ? "end" : c.align === "center" ? "center" : "start",
                    paddingBlock: dense ? ".45rem" : undefined }}>
                    {cell(c, r)}
                  </td>
                ))}
                <td style={{ paddingBlock: dense ? ".45rem" : undefined }} onClick={(e) => e.stopPropagation()}>
                  {rowActions(r)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="overflow-hidden">
        {variant === "compact" ? (
          <div className="flex flex-wrap items-center gap-2.5 px-5 pb-3 pt-4">
            <h3 className="me-auto font-extrabold">{props.title ?? t(lang, "Latest orders", "أحدث الطلبات")}</h3>
            {searchable && (
              <label className="relative min-w-0 flex-1 basis-44 sm:flex-none">
                <Search size={16} aria-hidden className="absolute top-1/2 -translate-y-1/2"
                  style={{ insetInlineStart: ".7rem", color: "var(--gui-faint)" }} />
                <input type="search" className="gui-input" style={{ paddingInlineStart: "2.2rem", width: "min(13rem, 100%)" }}
                  value={query} onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Escape" && query) { e.stopPropagation(); setQuery(""); } }}
                  placeholder={t(lang, "Search…", "ابحث…")} aria-label={t(lang, "Search rows", "ابحث في الصفوف")} />
              </label>
            )}
          </div>
        ) : toolbar}
        {chips}
        {body}
        {state === "ready" && sorted.length > 0 && (
          <div className="border-t" style={{ borderColor: "var(--gui-line)" }}>{pagination}</div>
        )}
        {deleted.size > 0 && state === "ready" && (
          <p className="flex flex-wrap items-center gap-2 px-5 pb-4 text-sm gui-muted sm:px-6" role="status">
            <Inbox size={15} aria-hidden />
            {t(lang, `${deleted.size} row(s) deleted in this demo.`, `اتحذف ${fmtNum(deleted.size, lang)} صف في العرض دا.`)}
            <button type="button" className="min-h-11 px-1 font-extrabold underline" style={{ color: "var(--gui-brand-strong)" }}
              onClick={() => setDeleted(new Set())}>{t(lang, "Undo", "تراجع")}</button>
          </p>
        )}
      </Card>
    </GuiRoot>
  );
}
