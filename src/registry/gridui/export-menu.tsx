/**
 * @gridui
 * name: export-menu
 * title: Export menu
 * titleAr: قائمة تصدير
 * description: CSV/Excel/JSON/print downloads with scope and column selection, Arabic UTF-8 headers. تنزيل CSV وExcel وJSON وطباعة بنطاق وأعمدة مختارة وعناوين عربي سليمة.
 * tier: free
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: primitives, resource-table
 * categories: data
 * variants: menu, panel
 */
import { useMemo, useState } from "react";
import {
  Braces, Check, Download, FileSpreadsheet, FileText, Printer, Table2,
} from "lucide-react";
import {
  Button, Card, Checkbox, Dropdown, GuiRoot, MenuItem, MenuLabel, MenuSeparator,
  ProgressBar, SegmentedControl, ToastStack, download, fmtNum, t, toCsv, useToasts,
  type GuiCommonProps,
} from "./primitives";
import { DEMO_ORDERS } from "./resource-table";

export type ExportFormat = "csv" | "xlsx" | "json" | "pdf";
export type ExportScope = "filtered" | "selected" | "all";

const BTN = "min-h-9! px-3! py-0! text-[13px]! font-semibold!";
const CHIP = "min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!";
const SEG = "[&>button]:min-h-9! [&>button]:px-2.5! [&>button]:py-1! [&>button]:text-[13px]! [&>button]:font-semibold!";

const COLUMNS = [
  { key: "id", en: "Order no.", ar: "رقم الطلب" },
  { key: "customer", en: "Customer", ar: "العميل" },
  { key: "phone", en: "Mobile", ar: "الموبايل" },
  { key: "city", en: "City", ar: "المدينة" },
  { key: "items", en: "Items", ar: "المنتجات" },
  { key: "total", en: "Total (EGP)", ar: "الإجمالي (ج.م)" },
  { key: "status", en: "Status", ar: "الحالة" },
  { key: "date", en: "Date", ar: "التاريخ" },
] as const;

export interface ExportMenuProps extends GuiCommonProps {
  rows?: Array<Record<string, unknown>>;
  counts?: Record<ExportScope, number>;
  filename?: string;
  /** menu = dropdown button · panel = full export card */
  variant?: "menu" | "panel";
  onExport?: (format: ExportFormat, scope: ExportScope, columns: string[]) => void;
}

export function ExportMenu({
  rows, counts = { filtered: 23, selected: 4, all: 128 }, filename = "orders",
  variant = "menu", onExport, locale, lang = locale ?? "ar", dir, className,
}: ExportMenuProps) {
  const data = useMemo(() => rows ?? (DEMO_ORDERS as unknown as Array<Record<string, unknown>>), [rows]);
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [scope, setScope] = useState<ExportScope>("filtered");
  const [columns, setColumns] = useState<Set<string>>(new Set(COLUMNS.map((c) => c.key)));
  const [progress, setProgress] = useState<number | null>(null);
  const [lastExport, setLastExport] = useState<string | null>(null);
  const [emailCopy, setEmailCopy] = useState(true);
  const { toasts, push, dismiss, pause, resume } = useToasts();

  const scopedRows = (forScope: ExportScope = scope) => {
    const picked = forScope === "selected" ? data.slice(0, counts.selected)
      : forScope === "filtered" ? data.slice(0, Math.min(counts.filtered, data.length)) : data;
    return picked.map((r) => Object.fromEntries(
      COLUMNS.filter((c) => columns.has(c.key)).map((c) => [t(lang, c.en, c.ar), r[c.key]])));
  };

  const runExport = (fmt: ExportFormat, forScope: ExportScope = scope) => {
    // No artificial delay: building the file is synchronous, so export now
    // and report the real result. (Progress UI remains for panel parity
    // when a host wires a server-side export.)
    const out = scopedRows(forScope);
    const stamp = new Date().toISOString().slice(0, 10);
    const safeName = filename.replace(/[^\w\-\u0600-\u06FF]+/g, "-") || "export";
    if (fmt === "csv") download(`${safeName}-${stamp}.csv`, toCsv(out), "text/csv;charset=utf-8");
    else if (fmt === "xlsx") download(`${safeName}-${stamp}.xls`, toCsv(out).replace(/,/g, "\t"), "application/vnd.ms-excel");
    else if (fmt === "json") download(`${safeName}-${stamp}.json`, JSON.stringify(out, null, 2), "application/json");
    else window.print();
    setProgress(null);
    setLastExport(`${safeName}-${stamp}.${fmt === "pdf" ? "pdf" : fmt === "xlsx" ? "xls" : fmt}`);
    onExport?.(fmt, forScope, [...columns]);
    push({
      title: t(lang, `Exported ${out.length} rows`, `اتصدّر ${fmtNum(out.length, lang)} صف`),
      hint: fmt === "pdf" ? t(lang, "Print dialog opened.", "اتفتح حوار الطباعة.")
        : t(lang, "Check your downloads folder.", "شوف مجلد التنزيلات."),
    });
  };

  const formatMeta: Array<{ key: ExportFormat; icon: React.ReactNode; en: string; ar: string; hintEn: string; hintAr: string }> = [
    { key: "csv", icon: <Table2 size={17} aria-hidden />, en: "CSV", ar: "CSV", hintEn: "Opens in Excel & Sheets", hintAr: "بيفتح في Excel وSheets" },
    { key: "xlsx", icon: <FileSpreadsheet size={17} aria-hidden />, en: "Excel", ar: "Excel", hintEn: "Excel-compatible file", hintAr: "ملف متوافق مع Excel" },
    { key: "json", icon: <Braces size={17} aria-hidden />, en: "JSON", ar: "JSON", hintEn: "For developers / APIs", hintAr: "للمطورين والـAPIs" },
    { key: "pdf", icon: <Printer size={17} aria-hidden />, en: "Print / PDF", ar: "طباعة / PDF", hintEn: "Paper-ready report", hintAr: "تقرير جاهز للطباعة" },
  ];

  if (variant === "menu") {
    return (
      <GuiRoot lang={lang} dir={dir} className={`min-w-0 max-w-full ${className ?? ""}`}>
        <Dropdown label={t(lang, "Export", "تصدير")} trigger={
          <Button variant="ghost" className={BTN} loading={progress !== null}>
            <Download size={16} aria-hidden />{t(lang, "Export", "تصدير")}
          </Button>
        }>
          {(close) => (
            <>
              <MenuLabel>{t(lang, `Export ${counts.filtered} filtered rows as`, `صدّر ${fmtNum(counts.filtered, lang)} صف مفلتر كـ`)}</MenuLabel>
              {formatMeta.map((f) => (
                <MenuItem key={f.key} icon={f.icon} hint={t(lang, f.hintEn, f.hintAr)}
                  onClick={() => { close(); runExport(f.key); }}>
                  {t(lang, f.en, f.ar)}
                </MenuItem>
              ))}
              <MenuSeparator />
              <MenuItem icon={<FileText size={16} aria-hidden />}
                onClick={() => { close(); setScope("all"); runExport("csv", "all"); }}>
                {t(lang, `All ${counts.all} rows (CSV)`, `كل الـ${fmtNum(counts.all, lang)} صف (CSV)`)}
              </MenuItem>
            </>
          )}
        </Dropdown>
        <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
      </GuiRoot>
    );
  }

  return (
    <GuiRoot lang={lang} dir={dir} className={`min-w-0 max-w-full ${className ?? ""}`}>
      <Card className="grid gap-4 p-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-[.65rem]"
            style={{ background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }}>
            <Download size={17} aria-hidden />
          </span>
          <div className="leading-tight">
            <h3 className="text-[15px] font-bold">{t(lang, "Export orders", "تصدير الطلبات")}</h3>
            <p className="text-[13px] leading-relaxed gui-muted">
              {t(lang, "Arabic headers, UTF-8 — Excel won't mangle the text.",
                "عناوين عربي وترميز UTF-8 — Excel مش هيبوّظ النص.")}
            </p>
          </div>
        </div>

        <div className="grid gap-2">
          <p className="gui-eyebrow font-bold!">{t(lang, "Scope", "النطاق")}</p>
          <SegmentedControl className={SEG} value={scope} onChange={setScope} label={t(lang, "Export scope", "نطاق التصدير")}
            options={[
              { value: "filtered", label: `${t(lang, "Filtered", "المفلترة")} (${fmtNum(counts.filtered, lang)})` },
              { value: "selected", label: `${t(lang, "Selected", "المحددة")} (${fmtNum(counts.selected, lang)})` },
              { value: "all", label: `${t(lang, "Everything", "الكل")} (${fmtNum(counts.all, lang)})` },
            ]} />
        </div>

        <div className="grid gap-2">
          <p className="gui-eyebrow font-bold!">{t(lang, "Format", "الصيغة")}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup"
            aria-label={t(lang, "Export format", "صيغة التصدير")}
            onKeyDown={(e) => {
              if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
              const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
              const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
              if (i < 0) return;
              e.preventDefault();
              const rtl = e.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
              const delta = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1
                : e.key === "ArrowRight" ? (rtl ? -1 : 1) : (rtl ? 1 : -1);
              const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1
                : (i + delta + buttons.length) % buttons.length;
              buttons[next]?.focus(); buttons[next]?.click();
            }}>
            {formatMeta.map((f) => (
              <button key={f.key} type="button" role="radio" aria-checked={format === f.key}
                tabIndex={format === f.key ? 0 : -1}
                onClick={() => setFormat(f.key)}
                className="grid min-h-[4.5rem] place-items-center content-center gap-0.5 rounded-[.75rem] px-2 py-2.5 text-[13px] font-semibold transition-colors"
                style={format === f.key
                  ? { background: "var(--gui-brand-soft)", border: "1.5px solid var(--gui-brand)", color: "var(--gui-brand-strong)" }
                  : { background: "var(--gui-surface)", border: "1px solid var(--gui-line)", color: "var(--gui-muted)" }}>
                {f.icon}{t(lang, f.en, f.ar)}
                <span className="text-[11px] font-medium leading-snug opacity-80">{t(lang, f.hintEn, f.hintAr)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2">
          <p className="flex items-center gap-2">
            <span className="gui-eyebrow font-bold!">{t(lang, "Columns", "الأعمدة")}</span>
            <span className="text-xs gui-muted"><span className="gui-num">{fmtNum(columns.size, lang)}/{fmtNum(COLUMNS.length, lang)}</span></span>
            <button type="button" className="ms-auto min-h-8 px-1 text-[13px] font-semibold underline underline-offset-2"
              style={{ color: "var(--gui-brand-strong)" }}
              onClick={() => setColumns(columns.size === COLUMNS.length
                ? new Set(["id", "customer", "total"]) : new Set(COLUMNS.map((c) => c.key)))}>
              {columns.size === COLUMNS.length ? t(lang, "Essentials only", "الأساسية بس") : t(lang, "Select all", "حدّد الكل")}
            </button>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {COLUMNS.map((c) => {
              const on = columns.has(c.key);
              return (
                <button key={c.key} type="button" className={`gui-chip ${CHIP}`} data-active={on} aria-pressed={on}
                  onClick={() => setColumns((p) => {
                    const n = new Set(p);
                    if (n.has(c.key)) { if (n.size > 1) n.delete(c.key); } else n.add(c.key);
                    return n;
                  })}>
                  {on && <Check size={13} aria-hidden />}{t(lang, c.en, c.ar)}
                </button>
              );
            })}
          </div>
        </div>

        {progress !== null ? (
          <div className="grid gap-1.5" aria-live="polite">
            <p className="flex justify-between text-[13px] font-semibold">
              <span>{t(lang, "Preparing your file…", "بنجهّز الملف…")}</span>
              <span className="gui-num">{fmtNum(Math.round(progress), lang)}٪</span>
            </p>
            <ProgressBar value={progress} label={t(lang, "Export progress", "تقدم التصدير")} />
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Button variant="accent" className={`${BTN} min-h-10!`} disabled={counts[scope] === 0} onClick={() => runExport(format)}>
              <Download size={16} aria-hidden />
              {t(lang, `Download ${counts[scope]} rows`, `نزّل ${fmtNum(counts[scope], lang)} صف`)}
            </Button>
            {lastExport && (
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[13px] font-medium"
                style={{ color: "var(--gui-success)" }} role="status">
                <Check size={15} aria-hidden />
                <code dir="ltr" className="gui-num truncate">{lastExport}</code>
              </span>
            )}
            <span className="ms-auto flex items-center gap-2 text-[13px] gui-muted">
              <Checkbox className="min-h-9! gap-2! text-[13px]! font-medium!" label={t(lang, "Email me a copy", "ابعتلي نسخة بالإيميل")}
                checked={emailCopy} onChange={(e) => setEmailCopy(e.target.checked)} />
            </span>
          </div>
        )}
      </Card>
      <ToastStack toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} lang={lang} />
    </GuiRoot>
  );
}
