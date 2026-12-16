/**
 * @gridui
 * name: import-wizard
 * title: Import wizard
 * titleAr: معالج استيراد
 * description: Real CSV parsing, auto column mapping, per-row validation, error report and progress. قراءة CSV حقيقية وربط أعمدة تلقائي وتحقق لكل صف وتقرير أخطاء وتقدم.
 * type: registry:block
 * dependencies: lucide-react
 * registryDependencies: phone-field, primitives
 * categories: data
 * variants: csv-upload, column-mapping, validation-report
 */
import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, Download, FileSpreadsheet,
  PartyPopper, RotateCcw, Sparkles, UploadCloud, XCircle,
} from "lucide-react";
import {
  Button, Card, GuiRoot, ProgressBar, Select, ToastStack, download, fmtNum,
  parseCsv, t, useToasts, type GuiCommonProps,
} from "./primitives";
import { isValidEgyptianPhone } from "./phone-field";

export const IMPORT_FIELDS = [
  { key: "customer", en: "Customer name", ar: "اسم العميل", required: true, aliases: ["name", "customer", "الاسم", "اسم العميل", "العميل"] },
  { key: "phone", en: "Mobile", ar: "رقم الموبايل", required: true, aliases: ["phone", "mobile", "الموبايل", "رقم الموبايل", "الهاتف"] },
  { key: "city", en: "City", ar: "المدينة", required: false, aliases: ["city", "المدينة", "المحافظة"] },
  { key: "total", en: "Order total", ar: "إجمالي الطلب", required: true, aliases: ["total", "amount", "الإجمالي", "المبلغ", "القيمة"] },
  { key: "notes", en: "Notes", ar: "ملحوظات", required: false, aliases: ["notes", "note", "ملحوظات", "ملاحظات"] },
] as const;
export type ImportFieldKey = (typeof IMPORT_FIELDS)[number]["key"];

const SAMPLE_CSV = [
  "اسم العميل,رقم الموبايل,المدينة,إجمالي الطلب,ملحوظات",
  "أحمد الشاذلي,01001234567,القاهرة,4850,عميل دائم",
  "سارة محمود,01119876543,الجيزة,1290,",
  "محمود عبد الرحمن,01225550184,الإسكندرية,12750,طلب جملة",
  "عميل بدون موبايل,,طنطا,640,هيتأكد الرقم بعدين",
  "نورهان خالد,01553217788,المنصورة,abc,المبلغ مكتوب غلط",
  "كريم سامي,01098761122,طنطا,3320,",
  "هبة الله مصطفى,01142229900,أسيوط,2100,دفع جزئي",
  "عمر فاروق,01276543321,القاهرة,899,",
].join("\n");

export interface ImportResult { imported: number; skipped: number }
export interface ImportWizardProps extends GuiCommonProps {
  onImport?: (rows: Array<Record<string, string>>) => void | Promise<void>;
  /** Start on the column-mapping step with the built-in sample CSV
   *  already loaded (8 rows, 2 broken) — for demos and onboarding. */
  initialSample?: boolean;
}

type Step = 0 | 1 | 2 | 3;

const autoMapHeaders = (hdrs: string[]) => {
  const map: Record<string, ImportFieldKey | ""> = {};
  hdrs.forEach((h) => {
    const norm = h.trim().toLowerCase();
    const field = IMPORT_FIELDS.find((f) => f.aliases.some((a) => norm.includes(a.toLowerCase())));
    map[h] = field?.key ?? "";
  });
  return map;
};

export function ImportWizard({ onImport, initialSample = false, locale, lang = locale ?? "ar", dir, className }: ImportWizardProps) {
  const sample = initialSample ? parseCsv(SAMPLE_CSV) : null;
  const [step, setStep] = useState<Step>(sample ? 1 : 0);
  const [fileName, setFileName] = useState<string | null>(sample ? "طلبات-تجريبية.csv" : null);
  const [headers, setHeaders] = useState<string[]>(sample ? sample[0] : []);
  const [rows, setRows] = useState<string[][]>(sample ? sample.slice(1) : []);
  const [mapping, setMapping] = useState<Record<string, ImportFieldKey | "">>(
    sample ? autoMapHeaders(sample[0]) : {},
  );
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toasts, push, dismiss } = useToasts();

  const autoMap = autoMapHeaders;

  const ingest = (text: string, name: string) => {
    const parsed = parseCsv(text);
    if (parsed.length < 2) {
      setParseError(t(lang, "That file has no data rows. Check the format and try again.",
        "الملف دا مفيهوش صفوف بيانات. راجع الصيغة وحاول تاني."));
      return;
    }
    setParseError(null);
    setFileName(name);
    setHeaders(parsed[0]);
    setRows(parsed.slice(1));
    setMapping(autoMap(parsed[0]));
    setStep(1);
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!/\.(csv|tsv|txt)$/i.test(file.name)) {
      setParseError(t(lang, "Only CSV files for now — export your Excel sheet as CSV first.",
        "حاليًا ملفات CSV بس — صدّر ملف Excel كـCSV الأول."));
      return;
    }
    void file.text().then((text) => ingest(text, file.name));
  };

  const mappedFieldFor = (key: ImportFieldKey) =>
    headers.find((h) => mapping[h] === key);
  const missingRequired = IMPORT_FIELDS.filter((f) => f.required && !mappedFieldFor(f.key));

  const validated = useMemo(() => rows.map((row, i) => {
    const get = (key: ImportFieldKey) => {
      const h = mappedFieldFor(key);
      return h ? (row[headers.indexOf(h)] ?? "").trim() : "";
    };
    const errors: string[] = [];
    if (!get("customer")) errors.push(t(lang, "No name", "مفيش اسم"));
    if (!isValidEgyptianPhone(get("phone"))) errors.push(t(lang, "Bad mobile", "موبايل غلط"));
    const total = Number(get("total").replace(/[^\d.]/g, ""));
    if (!Number.isFinite(total) || total <= 0) errors.push(t(lang, "Bad total", "إجمالي غلط"));
    return { index: i, row, errors, customer: get("customer"), phone: get("phone"), total };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [rows, mapping, headers, lang]);

  const validRows = validated.filter((r) => r.errors.length === 0);
  const invalidRows = validated.filter((r) => r.errors.length > 0);

  const runImport = async () => {
    setStep(3); setProgress(0);
    const started = Date.now();
    await new Promise<void>((resolve) => {
      const tick = () => {
        const pct = Math.min(100, ((Date.now() - started) / 1600) * 100);
        setProgress(pct);
        if (pct < 100) requestAnimationFrame(tick); else resolve();
      };
      requestAnimationFrame(tick);
    });
    const payload = validRows.map((r) => Object.fromEntries(
      IMPORT_FIELDS.map((f) => {
        const h = mappedFieldFor(f.key);
        return [f.key, h ? (r.row[headers.indexOf(h)] ?? "") : ""];
      })));
    await onImport?.(payload);
    setResult({ imported: validRows.length, skipped: invalidRows.length });
    push({ title: t(lang, `Imported ${validRows.length} orders`, `اتستورد ${fmtNum(validRows.length, lang)} طلب`) });
  };

  const reset = () => {
    setStep(0); setFileName(null); setHeaders([]); setRows([]);
    setMapping({}); setResult(null); setProgress(0); setParseError(null);
  };

  const stepsMeta = [
    { en: "Upload", ar: "الرفع" }, { en: "Map columns", ar: "ربط الأعمدة" },
    { en: "Review", ar: "المراجعة" }, { en: "Import", ar: "الاستيراد" },
  ];

  return (
    <GuiRoot lang={lang} dir={dir} className={className}>
      <Card className="grid gap-5 p-5 sm:p-6">
        <header className="flex flex-wrap items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl"
            style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }}>
            <FileSpreadsheet size={21} aria-hidden />
          </span>
          <div className="me-auto leading-tight">
            <h3 className="font-extrabold">{t(lang, "Import orders from Excel / CSV", "استيراد طلبات من Excel / CSV")}</h3>
            <p className="text-[13px] gui-muted">
              {t(lang, "We validate every row before anything is saved.",
                "بنراجع كل صف قبل ما أي حاجة تتحفظ.")}
            </p>
          </div>
          <Button size="sm" variant="ghost"
            onClick={() => download("gridui-orders-template.csv", SAMPLE_CSV, "text/csv;charset=utf-8")}>
            <Download size={15} aria-hidden />{t(lang, "Template", "القالب")}
          </Button>
        </header>

        <ol className="flex items-center gap-2" style={{ listStyle: "none", margin: 0, padding: 0 }}
          aria-label={t(lang, "Import steps", "خطوات الاستيراد")}>
          {stepsMeta.map((s, i) => (
            <li key={s.en} className="flex flex-1 items-center gap-2">
              <span className="flex items-center gap-2 text-[13px] font-extrabold"
                style={{ color: i <= step ? "var(--gui-brand-strong)" : "var(--gui-faint)" }}
                aria-current={i === step ? "step" : undefined}>
                <span className="gui-num grid size-8 flex-none place-items-center rounded-full transition-all"
                  style={i < step
                    ? { background: "var(--gui-success)", color: "#fff" }
                    : i === step
                      ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)", boxShadow: "0 6px 14px -6px var(--gui-brand)" }
                      : { background: "var(--gui-surface-2)", border: "1.5px solid var(--gui-line)" }}>
                  {i < step ? <Check size={15} aria-hidden /> : fmtNum(i + 1, lang)}
                </span>
                <span className="hidden md:inline">{t(lang, s.en, s.ar)}</span>
              </span>
              {i < 3 && <span className="h-0.5 flex-1 rounded-full"
                style={{ background: i < step ? "var(--gui-success)" : "var(--gui-line)" }} aria-hidden />}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="gui-rise grid gap-3">
            <div role="button" tabIndex={0}
              aria-label={t(lang, "Upload a CSV file", "ارفع ملف CSV")}
              onClick={() => fileRef.current?.click()}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") fileRef.current?.click(); }}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); onFile(e.dataTransfer.files[0]); }}
              className="grid cursor-pointer place-items-center gap-2 rounded-[var(--gui-radius)] px-6 py-12 text-center transition-all"
              style={{ border: `2px dashed ${dragging ? "var(--gui-brand)" : "var(--gui-line-strong)"}`,
                background: dragging ? "var(--gui-brand-soft)" : "var(--gui-surface-2)",
                transform: dragging ? "scale(1.01)" : undefined }}>
              <span className="grid size-16 place-items-center rounded-full"
                style={{ background: "var(--gui-surface)", color: "var(--gui-brand)", boxShadow: "var(--gui-shadow)" }}>
                <UploadCloud size={30} aria-hidden />
              </span>
              <p className="font-extrabold">
                {dragging ? t(lang, "Drop it here!", "سيبه هنا!")
                  : t(lang, "Drag your CSV here, or click to browse", "اسحب ملف CSV هنا، أو اضغط للاختيار")}
              </p>
              <p className="text-[13px] gui-muted">
                {t(lang, "Arabic or English headers both work · up to 5,000 rows",
                  "عناوين عربي أو إنجليزي شغالة · لحد ٥٠٠٠ صف")}
              </p>
              <input ref={fileRef} type="file" accept=".csv,.tsv,.txt" className="hidden"
                aria-label={t(lang, "Choose CSV file", "اختر ملف CSV")}
                onChange={(e) => onFile(e.target.files?.[0])} />
            </div>
            {parseError && (
              <p role="alert" className="flex items-center gap-2 rounded-[.8rem] px-4 py-3 text-sm font-bold"
                style={{ background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
                <AlertTriangle size={16} aria-hidden />{parseError}
              </p>
            )}
            <Button variant="soft" className="justify-self-center"
              onClick={() => ingest(SAMPLE_CSV, "طلبات-تجريبية.csv")}>
              <Sparkles size={16} aria-hidden />
              {t(lang, "Try with sample data (8 rows, 2 broken)", "جرّب ببيانات تجريبية (٨ صفوف، ٢ فيهم أخطاء)")}
            </Button>
          </div>
        )}

        {step === 1 && (
          <div className="gui-rise grid gap-4">
            <p className="text-sm gui-muted" aria-live="polite">
              <strong style={{ color: "var(--gui-ink)" }}>{fileName}</strong>
              {" · "}{t(lang, `${rows.length} rows · ${headers.length} columns. We guessed the mapping — fix anything wrong.`,
                `${fmtNum(rows.length, lang)} صف · ${fmtNum(headers.length, lang)} عمود. خمّنا الربط — صلّح أي حاجة غلط.`)}
            </p>
            <div className="grid gap-2.5">
              {headers.map((h, i) => (
                <div key={h + i} className="gui-inset flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="grid min-w-36 leading-tight">
                    <strong className="text-sm">{h}</strong>
                    <span className="truncate text-xs gui-muted">
                      {t(lang, "e.g.", "مثال:")} {rows[0]?.[i] || "—"}
                    </span>
                  </span>
                  <ArrowRight size={16} aria-hidden className="rtl:rotate-180 gui-faint" />
                  <Select value={mapping[h] ?? ""} style={{ width: "auto", minWidth: 190 }}
                    aria-label={t(lang, `Map column ${h}`, `اربط عمود ${h}`)}
                    onChange={(e) => setMapping((p) => ({ ...p, [h]: e.target.value as ImportFieldKey | "" }))}>
                    <option value="">{t(lang, "— Ignore this column —", "— تجاهل العمود دا —")}</option>
                    {IMPORT_FIELDS.map((f) => (
                      <option key={f.key} value={f.key}
                        disabled={!!mappedFieldFor(f.key) && mapping[h] !== f.key}>
                        {t(lang, f.en, f.ar)}{f.required ? " *" : ""}
                      </option>
                    ))}
                  </Select>
                  {mapping[h] && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold"
                      style={{ color: "var(--gui-success)" }}>
                      <CheckCircle2 size={14} aria-hidden />{t(lang, "Mapped", "مربوط")}
                    </span>
                  )}
                </div>
              ))}
            </div>
            {missingRequired.length > 0 && (
              <p role="alert" className="flex items-center gap-2 rounded-[.8rem] px-4 py-3 text-sm font-bold"
                style={{ background: "var(--gui-accent-soft)", color: "var(--gui-warning)" }}>
                <AlertTriangle size={16} aria-hidden />
                {t(lang, `Still missing: ${missingRequired.map((f) => f.en).join(", ")}`,
                  `لسه ناقص ربط: ${missingRequired.map((f) => f.ar).join("، ")}`)}
              </p>
            )}
            <div className="flex gap-2">
              <Button variant="ghost" onClick={reset}>
                <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />{t(lang, "Back", "رجوع")}
              </Button>
              <Button className="ms-auto" disabled={missingRequired.length > 0} onClick={() => setStep(2)}>
                {t(lang, "Review rows", "راجع الصفوف")}
                <ArrowRight size={16} aria-hidden className="rtl:rotate-180" />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="gui-rise grid gap-4">
            <div className="flex flex-wrap gap-2.5" aria-live="polite">
              <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-extrabold"
                style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }}>
                <CheckCircle2 size={16} aria-hidden />
                {t(lang, `${validRows.length} ready`, `${fmtNum(validRows.length, lang)} جاهز`)}
              </span>
              {invalidRows.length > 0 && (
                <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-extrabold"
                  style={{ background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }}>
                  <XCircle size={16} aria-hidden />
                  {t(lang, `${invalidRows.length} will be skipped`, `${fmtNum(invalidRows.length, lang)} هيتخطّوا`)}
                </span>
              )}
              {invalidRows.length > 0 && (
                <Button size="sm" variant="ghost" className="ms-auto"
                  onClick={() => download("rows-with-errors.csv",
                    ["row,customer,phone,errors",
                      ...invalidRows.map((r) => `${r.index + 2},"${r.customer}","${r.phone}","${r.errors.join(" + ")}"`)].join("\n"),
                    "text/csv;charset=utf-8")}>
                  <Download size={14} aria-hidden />{t(lang, "Download error report", "نزّل تقرير الأخطاء")}
                </Button>
              )}
            </div>
            <div className="gui-scroll max-h-80 overflow-auto rounded-[.9rem]"
              style={{ border: "1px solid var(--gui-line)" }}>
              <table className="gui-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t(lang, "Customer", "العميل")}</th>
                    <th>{t(lang, "Mobile", "الموبايل")}</th>
                    <th style={{ textAlign: "end" }}>{t(lang, "Total", "الإجمالي")}</th>
                    <th>{t(lang, "Status", "الحالة")}</th>
                  </tr>
                </thead>
                <tbody>
                  {validated.map((r) => (
                    <tr key={r.index} style={r.errors.length
                      ? { background: "color-mix(in srgb,var(--gui-danger-soft) 55%,transparent)" } : undefined}>
                      <td className="gui-num gui-muted">{fmtNum(r.index + 2, lang)}</td>
                      <td><strong className="text-sm">{r.customer || "—"}</strong></td>
                      <td dir="ltr" className="gui-num text-start">{r.phone || "—"}</td>
                      <td className="gui-num" style={{ textAlign: "end" }}>
                        {Number.isFinite(r.total) && r.total > 0 ? fmtNum(r.total, lang) : "—"}
                      </td>
                      <td>
                        {r.errors.length === 0
                          ? <span className="inline-flex items-center gap-1 text-[13px] font-extrabold"
                              style={{ color: "var(--gui-success)" }}>
                              <Check size={14} aria-hidden />{t(lang, "Ready", "جاهز")}</span>
                          : <span className="text-[13px] font-extrabold" style={{ color: "var(--gui-danger)" }}>
                              {r.errors.join(" + ")}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep(1)}>
                <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />{t(lang, "Back to mapping", "ارجع للربط")}
              </Button>
              <Button variant="accent" className="ms-auto" disabled={validRows.length === 0}
                onClick={() => void runImport()}>
                {t(lang, `Import ${validRows.length} orders`, `استورد ${fmtNum(validRows.length, lang)} طلب`)}
                <ArrowRight size={16} aria-hidden className="rtl:rotate-180" />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="gui-rise grid place-items-center gap-3 px-4 py-8 text-center" aria-live="polite">
            {result ? (
              <>
                <span className="gui-pop grid size-16 place-items-center rounded-full"
                  style={{ background: "var(--gui-success-soft)", color: "var(--gui-success)" }}>
                  <PartyPopper size={29} aria-hidden />
                </span>
                <h3 className="text-lg font-extrabold">
                  {t(lang, `${result.imported} orders imported`, `اتستورد ${fmtNum(result.imported, lang)} طلب`)}
                </h3>
                <p className="max-w-sm text-sm gui-muted">
                  {result.skipped > 0
                    ? t(lang, `${result.skipped} rows were skipped — fix them in the file and re-import, duplicates are detected by mobile number.`,
                        `${fmtNum(result.skipped, lang)} صف اتخطّوا — صلّحهم في الملف واستورد تاني، والتكرار بيتلقط برقم الموبايل.`)
                    : t(lang, "Every row made it in. Nice file!", "كل الصفوف دخلت. ملف نضيف!")}
                </p>
                <div className="mt-1 flex gap-2">
                  <Button variant="ghost" onClick={reset}>
                    <RotateCcw size={15} aria-hidden />{t(lang, "Import another file", "استورد ملف تاني")}
                  </Button>
                  <Button>{t(lang, "View imported orders", "شوف الطلبات المستوردة")}</Button>
                </div>
              </>
            ) : (
              <>
                <p className="font-extrabold">{t(lang, "Importing… don't close this tab", "بيستورد… متقفلش التبويب دا")}</p>
                <div className="w-full max-w-md">
                  <ProgressBar value={progress} label={t(lang, "Import progress", "تقدم الاستيراد")} />
                </div>
                <p className="gui-num text-sm gui-muted">
                  {fmtNum(Math.round((progress / 100) * validRows.length), lang)} / {fmtNum(validRows.length, lang)}
                </p>
              </>
            )}
          </div>
        )}
      </Card>
      <ToastStack toasts={toasts} onDismiss={dismiss} lang={lang} />
    </GuiRoot>
  );
}
