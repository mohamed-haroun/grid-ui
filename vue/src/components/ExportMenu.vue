<script setup lang="ts">
import { computed, ref } from "vue";
import { Braces, Check, Download, FileSpreadsheet, FileText, Printer, Table2 } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiCard from "./primitives/GuiCard.vue";
import GuiCheckbox from "./primitives/GuiCheckbox.vue";
import GuiDropdown from "./primitives/GuiDropdown.vue";
import GuiMenuItem from "./primitives/GuiMenuItem.vue";
import GuiProgressBar from "./primitives/GuiProgressBar.vue";
import SegmentedControl from "./primitives/SegmentedControl.vue";
import ToastStack from "./primitives/ToastStack.vue";
import {
  DEMO_ORDERS, download, fmtNum, toCsv, useLang, useToasts, type GuiCommonProps,
} from "../lib/utils";

export type ExportFormat = "csv" | "xlsx" | "json" | "pdf";
export type ExportScope = "filtered" | "selected" | "all";
const props = withDefaults(
  defineProps<GuiCommonProps & {
    rows?: Array<Record<string, unknown>>;
    counts?: Record<ExportScope, number>;
    filename?: string;
    variant?: "menu" | "panel";
  }>(),
  { counts: () => ({ filtered: 23, selected: 4, all: 128 }), filename: "orders", variant: "menu" },
);
const emit = defineEmits<{ export: [format: ExportFormat, scope: ExportScope, columns: string[]] }>();
const { lang, tr } = useLang(props);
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
const data = computed(() => props.rows ?? (DEMO_ORDERS as unknown as Array<Record<string, unknown>>));
const format = ref<ExportFormat>("csv");
const scope = ref<ExportScope>("filtered");
const columns = ref(new Set<string>(COLUMNS.map((c) => c.key)));
const progress = ref<number | null>(null);
const lastExport = ref<string | null>(null);
const emailCopy = ref(true);
const { toasts, push, dismiss } = useToasts();

const formats = computed(() => [
  { key: "csv" as const, icon: Table2, en: "CSV", ar: "CSV", hintEn: "Opens in Excel & Sheets", hintAr: "بيفتح في Excel وSheets" },
  { key: "xlsx" as const, icon: FileSpreadsheet, en: "Excel", ar: "Excel", hintEn: "Formatted spreadsheet", hintAr: "جدول منسّق" },
  { key: "json" as const, icon: Braces, en: "JSON", ar: "JSON", hintEn: "For developers / APIs", hintAr: "للمطورين والـAPIs" },
  { key: "pdf" as const, icon: Printer, en: "Print / PDF", ar: "طباعة / PDF", hintEn: "Paper-ready report", hintAr: "تقرير جاهز للطباعة" },
]);
function scopedRows() {
  const picked = scope.value === "selected" ? data.value.slice(0, props.counts.selected)
    : scope.value === "filtered" ? data.value.slice(0, Math.min(props.counts.filtered, data.value.length))
    : data.value;
  return picked.map((r) => Object.fromEntries(
    COLUMNS.filter((c) => columns.value.has(c.key)).map((c) => [tr(c.en, c.ar), r[c.key]])));
}
function runExport(fmt: ExportFormat) {
  progress.value = 0;
  const started = Date.now();
  const tick = () => {
    const pct = Math.min(100, ((Date.now() - started) / 800) * 100);
    progress.value = pct;
    if (pct < 100) { requestAnimationFrame(tick); return; }
    const out = scopedRows();
    const stamp = new Date().toISOString().slice(0, 10);
    if (fmt === "csv") download(`${props.filename}-${stamp}.csv`, toCsv(out), "text/csv;charset=utf-8");
    else if (fmt === "xlsx") download(`${props.filename}-${stamp}.xls`, toCsv(out).replace(/,/g, "\t"), "application/vnd.ms-excel");
    else if (fmt === "json") download(`${props.filename}-${stamp}.json`, JSON.stringify(out, null, 2), "application/json");
    else window.print();
    progress.value = null;
    lastExport.value = `${props.filename}-${stamp}.${fmt === "pdf" ? "pdf" : fmt}`;
    emit("export", fmt, scope.value, [...columns.value]);
    push({
      title: tr(`Exported ${out.length} rows`, `اتصدّر ${fmtNum(out.length, lang.value)} صف`),
      hint: fmt === "pdf" ? tr("Print dialog opened.", "اتفتح حوار الطباعة.")
        : tr("Check your downloads folder.", "شوف مجلد التنزيلات."),
    });
  };
  requestAnimationFrame(tick);
}
function onFormatKey(e: KeyboardEvent) {
  if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
  const buttons = Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="radio"]'));
  const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  const rtl = (e.currentTarget as HTMLElement).closest("[dir]")?.getAttribute("dir") === "rtl";
  const delta = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1
    : e.key === "ArrowRight" ? (rtl ? -1 : 1) : (rtl ? 1 : -1);
  const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1
    : (i + delta + buttons.length) % buttons.length;
  buttons[next]?.focus(); buttons[next]?.click();
}
function toggleColumn(key: string) {
  const next = new Set(columns.value);
  if (next.has(key)) next.delete(key); else next.add(key);
  columns.value = next;
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir" class="min-w-0 max-w-full">
    <GuiDropdown v-if="variant === 'menu'" :label="tr('Export', 'تصدير')">
      <template #trigger>
        <GuiButton variant="ghost" class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold!" :loading="progress !== null">
          <Download :size="16" aria-hidden="true" />{{ tr("Export", "تصدير") }}
        </GuiButton>
      </template>
      <template #default="{ close }">
        <p class="gui-eyebrow px-3 pb-1 pt-2">
          {{ tr(`Export ${counts.filtered} filtered rows as`, `صدّر ${fmtNum(counts.filtered, lang)} صف مفلتر كـ`) }}
        </p>
        <GuiMenuItem v-for="f in formats" :key="f.key" :hint="tr(f.hintEn, f.hintAr)"
          @click="close(); runExport(f.key)">
          <template #icon><component :is="f.icon" :size="17" aria-hidden="true" /></template>
          {{ tr(f.en, f.ar) }}
        </GuiMenuItem>
        <hr class="gui-divider" style="margin: .35rem .4rem" />
        <GuiMenuItem @click="close(); scope = 'all'; runExport('csv')">
          <template #icon><FileText :size="16" aria-hidden="true" /></template>
          {{ tr(`All ${counts.all} rows (CSV)`, `كل الـ${fmtNum(counts.all, lang)} صف (CSV)`) }}
        </GuiMenuItem>
      </template>
    </GuiDropdown>

    <GuiCard v-else class="grid gap-4 p-4">
      <div>
        <h3 class="text-[15px] font-bold">{{ tr("Export orders", "تصدير الطلبات") }}</h3>
        <p class="text-[13px] gui-muted">
          {{ tr("Arabic headers, UTF-8 — Excel won't mangle the text.", "عناوين عربي بـUTF-8 — Excel مش هيبوّظ النص.") }}
        </p>
      </div>
      <div class="grid gap-2">
        <p class="gui-eyebrow">{{ tr("Scope", "النطاق") }}</p>
        <SegmentedControl v-model="scope" class="[&>button]:min-h-9! [&>button]:px-2.5! [&>button]:py-1! [&>button]:font-semibold!" :label="tr('Export scope', 'نطاق التصدير')" :options="[
          { value: 'filtered', label: `${tr('Filtered', 'المفلترة')} (${fmtNum(counts.filtered, lang)})` },
          { value: 'selected', label: `${tr('Selected', 'المحددة')} (${fmtNum(counts.selected, lang)})` },
          { value: 'all', label: `${tr('Everything', 'الكل')} (${fmtNum(counts.all, lang)})` },
        ]" />
      </div>
      <div class="grid gap-2">
        <p class="gui-eyebrow">{{ tr("Format", "الصيغة") }}</p>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" :aria-label="tr('Export format', 'صيغة التصدير')" @keydown="onFormatKey">
          <button v-for="f in formats" :key="f.key" type="button" role="radio" :aria-checked="format === f.key"
            class="relative grid min-h-[4.5rem] place-items-center content-center gap-0.5 rounded-[.75rem] border px-2 py-2.5 text-[13px] font-semibold transition-colors"
            :tabindex="format === f.key ? 0 : -1"
            :style="format === f.key
              ? { borderColor: 'var(--gui-brand)', background: 'var(--gui-brand-soft)', color: 'var(--gui-brand-strong)' }
              : { borderColor: 'var(--gui-line)', background: 'var(--gui-surface)', color: 'var(--gui-muted)' }"
            @click="format = f.key">
            <component :is="f.icon" :size="17" aria-hidden="true" />{{ tr(f.en, f.ar) }}
            <span class="text-[11px] font-medium leading-snug opacity-80">{{ tr(f.hintEn, f.hintAr) }}</span>
          </button>
        </div>
      </div>
      <div class="grid gap-2">
        <div class="flex items-center gap-2">
          <span class="gui-eyebrow flex-1">{{ tr("Columns", "الأعمدة") }}</span>
          <button type="button" class="inline-flex min-h-8 items-center text-[13px] font-semibold underline underline-offset-2" style="color: var(--gui-brand-strong)"
            @click="columns = columns.size === COLUMNS.length ? new Set(['id', 'customer', 'total', 'status']) : new Set(COLUMNS.map((c) => c.key))">
            {{ columns.size === COLUMNS.length ? tr("Essentials only", "الأساسية بس") : tr("Select all", "حدّد الكل") }}
          </button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button v-for="c in COLUMNS" :key="c.key" type="button" class="gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!"
            :data-active="columns.has(c.key)" :aria-pressed="columns.has(c.key)"
            @click="toggleColumn(c.key)">
            <Check v-if="columns.has(c.key)" :size="13" aria-hidden="true" />{{ tr(c.en, c.ar) }}
          </button>
        </div>
      </div>
      <div v-if="progress !== null" class="grid gap-1.5" aria-live="polite">
        <span class="text-[13px] font-bold gui-muted">{{ tr("Preparing your file…", "بنجهّز الملف…") }}</span>
        <GuiProgressBar :value="progress" :label="tr('Export progress', 'تقدم التصدير')" />
      </div>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <GuiButton class="min-h-9! px-2.5! py-0! text-[13px]! font-semibold! min-h-10!" :loading="progress !== null" :disabled="!columns.size" @click="runExport(format)">
          <Download :size="16" aria-hidden="true" />
          {{ tr(`Download ${counts[scope]} rows`, `نزّل ${fmtNum(counts[scope], lang)} صف`) }}
        </GuiButton>
        <GuiCheckbox v-model="emailCopy" :label="tr('Email me a copy', 'ابعتلي نسخة بالإيميل')" />
        <span v-if="lastExport" class="text-xs gui-muted" dir="ltr">{{ lastExport }}</span>
      </div>
    </GuiCard>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
