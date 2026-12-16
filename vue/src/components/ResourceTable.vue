<script lang="ts">
import type { VNode } from "vue";
export interface ResourceColumn<Row> {
  key: string;
  header: { en: string; ar: string } | string;
  sortable?: boolean;
  align?: "start" | "end" | "center";
  hideable?: boolean;
  value?: (row: Row) => string | number;
  /** Return a VNode (h(...)) or string. Or use the `cell-<key>` slot. */
  render?: (row: Row) => VNode | string;
}
</script>
<script setup lang="ts" generic="Row extends { id: string | number }">
import { computed, ref, watch } from "vue";
import {
  ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Columns3,
  Download, Eye, MoreHorizontal, Plus, Search, X,
} from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiCard from "./primitives/GuiCard.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiCheckbox from "./primitives/GuiCheckbox.vue";
import GuiAvatar from "./primitives/GuiAvatar.vue";
import GuiDropdown from "./primitives/GuiDropdown.vue";
import GuiMenuItem from "./primitives/GuiMenuItem.vue";
import GuiIconButton from "./primitives/GuiIconButton.vue";
import AsyncBoundary from "./primitives/AsyncBoundary.vue";
import ToastStack from "./primitives/ToastStack.vue";
import StatusBadge from "./StatusBadge.vue";
import {
  DEMO_ORDERS, STATUS_META, download, fmtDate, fmtMoney, fmtNum, toCsv, useLang, useToasts,
  type AsyncState, type GuiCommonProps, type OrderRow, type StatusKey,
} from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    rows?: Row[];
    columns?: Array<ResourceColumn<Row>>;
    variant?: "connected" | "compact" | "cards";
    state?: AsyncState;
    title?: string; subtitle?: string;
    pageSize?: number;
    searchable?: boolean; selectable?: boolean;
    statusFilters?: StatusKey[];
    getStatus?: (row: Row) => StatusKey | undefined;
    searchText?: (row: Row) => string;
  }>(),
  {
    variant: "connected", state: "ready", pageSize: 6,
    searchable: true, selectable: true,
    statusFilters: () => ["paid", "pending", "processing", "shipped", "overdue", "new"],
  },
);
/** v-model:selected = selected row ids. */
const selected = defineModel<Array<string | number>>("selected", { default: () => [] });
const emit = defineEmits<{
  rowClick: [row: Row]; add: []; retry: []; edit: [row: Row];
}>();
const { lang, tr } = useLang(props);
const query = ref("");
const status = ref<StatusKey | "all">("all");
const sort = ref<{ key: string; dir: 1 | -1 }>({ key: "date", dir: -1 });
const page = ref(0);
const pageSize = ref(props.pageSize);
const hidden = ref(new Set<string>());
const deleted = ref(new Set<string | number>());

const allRows = computed(() => (props.rows ?? (DEMO_ORDERS as unknown as Row[])));
const defaultColumns = computed<Array<ResourceColumn<Row>>>(() => [
  { key: "customer", header: { en: "Customer", ar: "العميل" }, sortable: true, value: (r) => (r as unknown as OrderRow).customer },
  { key: "id", header: { en: "Order", ar: "الطلب" }, sortable: true },
  { key: "city", header: { en: "City", ar: "المدينة" }, sortable: true, hideable: true },
  { key: "items", header: { en: "Items", ar: "المنتجات" }, sortable: true, align: "center", hideable: true },
  { key: "date", header: { en: "Date", ar: "التاريخ" }, sortable: true, hideable: true },
  { key: "status", header: { en: "Status", ar: "الحالة" }, sortable: true },
  { key: "total", header: { en: "Total", ar: "الإجمالي" }, sortable: true, align: "end" },
]);
const columns = computed(() => props.columns ?? defaultColumns.value);
const visibleColumns = computed(() => columns.value.filter((c) => !hidden.value.has(c.key)));
const header = (c: ResourceColumn<Row>) =>
  typeof c.header === "string" ? c.header : tr(c.header.en, c.header.ar);
const getStatus = (r: Row) => props.getStatus?.(r) ?? (r as unknown as OrderRow).status;

const alive = computed(() => allRows.value.filter((r) => !deleted.value.has(r.id)));
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return alive.value.filter((r) => {
    if (status.value !== "all" && getStatus(r) !== status.value) return false;
    if (!q) return true;
    const hay = props.searchText?.(r) ??
      Object.values(r as Record<string, unknown>).join(" ");
    return hay.toLowerCase().includes(q);
  });
});
const sorted = computed(() => {
  const col = columns.value.find((c) => c.key === sort.value.key);
  return [...filtered.value].sort((a, b) => {
    const va = col?.value?.(a) ?? (a as Record<string, unknown>)[sort.value.key];
    const vb = col?.value?.(b) ?? (b as Record<string, unknown>)[sort.value.key];
    const cmp = typeof va === "number" && typeof vb === "number"
      ? va - vb
      : String(va ?? "").localeCompare(String(vb ?? ""), lang.value);
    return cmp * sort.value.dir;
  });
});
const pages = computed(() => Math.max(1, Math.ceil(sorted.value.length / pageSize.value)));
const safePage = computed(() => Math.min(page.value, pages.value - 1));
const view = computed(() =>
  sorted.value.slice(safePage.value * pageSize.value, safePage.value * pageSize.value + pageSize.value));
watch([query, status, pageSize], () => (page.value = 0));

const selectedSet = computed(() => new Set(selected.value));
const pageIds = computed(() => view.value.map((r) => r.id));
const allChecked = computed(() => pageIds.value.length > 0 && pageIds.value.every((id) => selectedSet.value.has(id)));
const someChecked = computed(() => pageIds.value.some((id) => selectedSet.value.has(id)));
function toggle(id: string | number) {
  selected.value = selectedSet.value.has(id)
    ? selected.value.filter((x) => x !== id)
    : [...selected.value, id];
}
function toggleAll() {
  selected.value = allChecked.value
    ? selected.value.filter((id) => !pageIds.value.includes(id))
    : [...new Set([...selected.value, ...pageIds.value])];
}
const totalSum = computed(() =>
  filtered.value.reduce((s, r) => s + (Number((r as unknown as OrderRow).total) || 0), 0));
const statusCounts = computed(() => {
  const counts = new Map<StatusKey, number>();
  for (const r of alive.value) {
    const st = getStatus(r);
    if (st) counts.set(st, (counts.get(st) ?? 0) + 1);
  }
  return counts;
});
const clearFilters = () => { query.value = ""; status.value = "all"; };
function exportCsv() {
  download("orders.csv", toCsv(sorted.value.map((r) =>
    Object.fromEntries(visibleColumns.value.map((c) => [
      header(c), c.value?.(r) ?? (r as Record<string, unknown>)[c.key] ?? "",
    ])))), "text/csv;charset=utf-8");
}
function toggleSort(c: ResourceColumn<Row>) {
  if (!c.sortable) return;
  sort.value = sort.value.key === c.key
    ? { key: c.key, dir: (sort.value.dir * -1) as 1 | -1 }
    : { key: c.key, dir: 1 };
}
function toggleColumn(key: string) {
  const next = new Set(hidden.value);
  if (next.has(key)) next.delete(key); else next.add(key);
  hidden.value = next;
}
const asOrder = (r: Row) => r as unknown as OrderRow;
const { toasts, push, dismiss } = useToasts();
function deleteRow(r: Row) {
  deleted.value = new Set([...deleted.value, r.id]);
  selected.value = selected.value.filter((id) => id !== r.id);
  push({
    title: tr(`Deleted ${r.id}`, `اتحذف ${r.id}`), tone: "danger",
    action: { label: tr("Undo", "تراجع"), onClick: () => {
      const next = new Set(deleted.value); next.delete(r.id); deleted.value = next;
    } },
  });
}
const pageWindow = computed<Array<number | "…">>(() => {
  const total = pages.value, cur = safePage.value;
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const keep = new Set([0, 1, cur - 1, cur, cur + 1, total - 2, total - 1]
    .filter((i) => i >= 0 && i < total));
  const out: Array<number | "…"> = [];
  let prev = -2;
  for (const i of [...keep].sort((a, b) => a - b)) {
    if (i - prev > 1) out.push("…");
    out.push(i); prev = i;
  }
  return out;
});
const cellText = (c: ResourceColumn<Row>, r: Row) =>
  String((r as Record<string, unknown>)[c.key] ?? "—");
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <GuiCard class="overflow-hidden">
      <div v-if="variant !== 'compact'" class="flex flex-wrap items-center gap-2.5 px-5 pb-4 pt-5">
        <div class="me-auto grid leading-tight">
          <h3 class="text-lg font-extrabold">{{ title ?? tr("Orders", "الطلبات") }}</h3>
          <p class="text-[13px] gui-muted" aria-live="polite">
            {{ subtitle ?? tr(
              `${filtered.length} of ${alive.length} orders · ${fmtMoney(totalSum, lang)} total`,
              `${fmtNum(filtered.length, lang)} من ${fmtNum(alive.length, lang)} طلب · الإجمالي ${fmtMoney(totalSum, lang)}`) }}
          </p>
        </div>
        <label v-if="searchable" class="relative min-w-0 flex-1 basis-56 sm:max-w-72">
          <Search :size="17" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2"
            style="inset-inline-start: .8rem; color: var(--gui-faint)" />
          <input v-model="query" type="search" class="gui-input"
            :style="{ paddingInlineStart: '2.5rem', paddingInlineEnd: query ? '3rem' : undefined }"
            :placeholder="tr('Search name, phone, order…', 'دوّر بالاسم أو الموبايل…')"
            :aria-label="tr('Search rows', 'ابحث في الصفوف')"
            @keydown.escape="query && (query = '')" />
          <button v-if="query" type="button" :aria-label="tr('Clear search', 'امسح البحث')"
            class="absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center"
            style="inset-inline-end: .1rem; color: var(--gui-faint)" @click="query = ''">
            <X :size="16" aria-hidden="true" />
          </button>
        </label>
        <GuiDropdown :label="tr('Toggle columns', 'إظهار الأعمدة')">
          <template #trigger>
            <GuiButton variant="ghost" size="sm"><Columns3 :size="16" aria-hidden="true" />{{ tr("Columns", "الأعمدة") }}</GuiButton>
          </template>
          <p class="gui-eyebrow px-3 pb-1 pt-2">{{ tr("Visible columns", "الأعمدة الظاهرة") }}</p>
          <GuiMenuItem v-for="c in columns" :key="c.key" :checked="!hidden.has(c.key)"
            :disabled="c.hideable === false" @click="toggleColumn(c.key)">{{ header(c) }}</GuiMenuItem>
        </GuiDropdown>
        <GuiButton variant="ghost" size="sm" @click="exportCsv">
          <Download :size="16" aria-hidden="true" />CSV
        </GuiButton>
        <GuiButton size="sm" @click="emit('add')">
          <Plus :size="16" aria-hidden="true" />{{ tr("New order", "طلب جديد") }}
        </GuiButton>
      </div>
      <p v-else class="px-5 pt-4 text-sm font-extrabold">
        {{ title ?? tr("Orders", "الطلبات") }} —
        <span class="gui-muted">{{ tr(`${filtered.length} rows`, `${fmtNum(filtered.length, lang)} صف`) }}</span>
      </p>

      <div v-if="variant === 'connected' && statusFilters.length" class="flex flex-wrap items-center gap-2 px-5 pb-4"
        role="group" :aria-label="tr('Filter by status', 'فلتر بالحالة')">
        <button type="button" class="gui-chip" :data-active="status === 'all'" :aria-pressed="status === 'all'" @click="status = 'all'">
          {{ tr("All", "الكل") }}<span class="gui-count gui-num">{{ fmtNum(alive.length, lang) }}</span>
        </button>
        <button v-for="s in statusFilters" :key="s" type="button" class="gui-chip"
          :data-active="status === s" :aria-pressed="status === s" @click="status = status === s ? 'all' : s">
          {{ tr(STATUS_META[s].en, STATUS_META[s].ar) }}
          <span class="gui-count gui-num">{{ fmtNum(statusCounts.get(s) ?? 0, lang) }}</span>
        </button>
        <span v-if="selected.length" class="ms-auto inline-flex items-center gap-2 text-[13px] font-extrabold"
          style="color: var(--gui-brand-strong)" aria-live="polite">
          {{ tr(`${selected.length} selected`, `تم تحديد ${fmtNum(selected.length, lang)}`) }}
          <button type="button" class="gui-muted inline-flex min-h-9 items-center px-1" @click="selected = []">{{ tr("Clear", "إلغاء") }}</button>
        </span>
      </div>

      <AsyncBoundary :state="sorted.length === 0 && state === 'ready' ? 'empty' : state" :lang="lang" retryable
        :empty-title="query || status !== 'all' ? tr('No orders match your filters', 'مفيش طلبات مطابقة للفلاتر') : tr('No orders yet', 'لسه مفيش طلبات')"
        :empty-hint="tr('Try a different search, or clear the filters to see everything.', 'جرّب بحث تاني، أو امسح الفلاتر عشان تشوف كل حاجة.')"
        @retry="emit('retry')">
        <template #emptyAction>
          <GuiButton variant="soft" size="sm" @click="clearFilters">{{ tr("Clear filters", "امسح الفلاتر") }}</GuiButton>
        </template>

        <div v-if="variant === 'cards'" class="grid gap-3 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-3">
          <article v-for="r in view" :key="r.id" class="gui-inset grid gap-2 p-4"
            :data-selected="selectedSet.has(r.id) || undefined"
            :style="selectedSet.has(r.id) ? { borderColor: 'var(--gui-brand)', boxShadow: '0 0 0 1px var(--gui-brand)' } : undefined">
            <div class="flex items-start gap-3">
              <GuiCheckbox v-if="selectable" :model-value="selectedSet.has(r.id)"
                :aria-label="tr(`Select ${r.id}`, `حدّد ${r.id}`)" @update:model-value="toggle(r.id)" />
              <GuiAvatar :name="asOrder(r).customer ?? String(r.id)" :size="40" />
              <div class="min-w-0 flex-1">
                <strong class="block truncate">{{ asOrder(r).customer ?? r.id }}</strong>
                <span class="text-xs font-bold gui-muted">
                  {{ r.id }} · {{ fmtNum(asOrder(r).items ?? 0, lang) }} {{ tr("items", "منتج") }}
                </span>
              </div>
              <StatusBadge v-if="getStatus(r)" :status="getStatus(r)" :lang="lang" size="sm" />
            </div>
            <div class="flex items-center gap-2">
              <strong class="gui-num flex-1">{{ fmtMoney(asOrder(r).total ?? 0, lang) }}</strong>
              <span class="text-xs gui-muted">{{ asOrder(r).city }}</span>
              <GuiButton size="sm" variant="soft" @click="emit('rowClick', r)">
                <Eye :size="15" aria-hidden="true" />{{ tr("Details", "التفاصيل") }}
              </GuiButton>
            </div>
          </article>
        </div>

        <div v-else class="gui-scroll overflow-x-auto">
          <table class="gui-table">
            <thead>
              <tr>
                <th v-if="selectable" scope="col" style="width: 44px">
                  <GuiCheckbox :model-value="allChecked" :indeterminate="someChecked && !allChecked"
                    :aria-label="tr('Select all on this page', 'حدّد كل اللي في الصفحة')"
                    @update:model-value="toggleAll" />
                </th>
                <th v-for="c in visibleColumns" :key="c.key" scope="col"
                  :style="{ textAlign: c.align === 'end' ? 'end' : c.align === 'center' ? 'center' : 'start' }"
                  :aria-sort="sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined">
                  <button v-if="c.sortable" type="button" class="-my-2 inline-flex min-h-10 items-center gap-1 rounded-md px-1 font-extrabold uppercase"
                    :aria-label="tr(`Sort by ${header(c)}`, `رتّب حسب ${header(c)}`)" @click="toggleSort(c)">
                    {{ header(c) }}
                    <ArrowUp v-if="sort.key === c.key && sort.dir === 1" :size="13" aria-hidden="true" />
                    <ArrowDown v-else-if="sort.key === c.key" :size="13" aria-hidden="true" />
                    <ArrowUpDown v-else :size="13" aria-hidden="true" class="opacity-40" />
                  </button>
                  <template v-else>{{ header(c) }}</template>
                </th>
                <th scope="col" style="width: 52px"><span class="sr-only">{{ tr("Actions", "إجراءات") }}</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in view" :key="r.id" :data-selected="selectedSet.has(r.id) || undefined"
                data-clickable="true" tabindex="0"
                :aria-label="tr(`Open ${r.id}`, `افتح ${r.id}`)"
                :class="variant === 'compact' ? '[&>td]:py-2' : undefined"
                @click="emit('rowClick', r)"
                @keydown.enter="emit('rowClick', r)"
                @keydown.space.prevent="emit('rowClick', r)">
                <td v-if="selectable" @click.stop>
                  <GuiCheckbox :model-value="selectedSet.has(r.id)"
                    :aria-label="tr(`Select ${r.id}`, `حدّد ${r.id}`)" @update:model-value="toggle(r.id)" />
                </td>
                <td v-for="c in visibleColumns" :key="c.key"
                  :style="{ textAlign: c.align === 'end' ? 'end' : c.align === 'center' ? 'center' : 'start' }">
                  <slot :name="`cell-${c.key}`" :row="r" :column="c">
                    <component :is="c.render(r)" v-if="c.render && typeof c.render(r) !== 'string'" />
                    <template v-else-if="c.render">{{ c.render(r) }}</template>
                    <span v-else-if="c.key === 'customer'" class="flex items-center gap-3">
                      <GuiAvatar :name="asOrder(r).customer" :size="38" />
                      <span class="grid leading-tight">
                        <strong>{{ asOrder(r).customer }}</strong>
                        <span class="text-xs gui-muted" dir="ltr" :style="{ textAlign: lang === 'ar' ? 'right' : 'left' }">{{ asOrder(r).phone }}</span>
                      </span>
                    </span>
                    <code v-else-if="c.key === 'id'" dir="ltr" class="gui-num text-[13px] font-bold" style="color: var(--gui-brand-strong)">{{ r.id }}</code>
                    <span v-else-if="c.key === 'items'" class="gui-tag gui-num">{{ fmtNum(asOrder(r).items, lang) }}</span>
                    <span v-else-if="c.key === 'date'" class="gui-muted">{{ fmtDate(asOrder(r).date, lang) }}</span>
                    <StatusBadge v-else-if="c.key === 'status' && getStatus(r)" :status="getStatus(r)"
                      :lang="lang" :pulse="getStatus(r) === 'pending'" />
                    <strong v-else-if="c.key === 'total'" class="gui-num">{{ fmtMoney(asOrder(r).total, lang) }}</strong>
                    <template v-else>{{ cellText(c, r) }}</template>
                  </slot>
                </td>
                <td @click.stop>
                  <GuiDropdown :label="tr('Row actions', 'إجراءات الصف')">
                    <template #trigger>
                      <GuiIconButton :label="tr('Row actions', 'إجراءات الصف')"><MoreHorizontal :size="18" aria-hidden="true" /></GuiIconButton>
                    </template>
                    <template #default="{ close }">
                      <GuiMenuItem @click="emit('rowClick', r); close()">{{ tr("View details", "عرض التفاصيل") }}</GuiMenuItem>
                      <GuiMenuItem @click="emit('edit', r); close()">{{ tr("Edit", "تعديل") }}</GuiMenuItem>
                      <GuiMenuItem v-if="asOrder(r).phone" @click="close()">
                        <a :href="`tel:${asOrder(r).phone.replace(/\s/g, '')}`">{{ tr("Call customer", "اتصال بالعميل") }}</a>
                      </GuiMenuItem>
                      <hr class="gui-divider" style="margin: .35rem .4rem" />
                      <GuiMenuItem danger @click="deleteRow(r); close()">{{ tr("Delete", "حذف") }}</GuiMenuItem>
                    </template>
                  </GuiDropdown>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </AsyncBoundary>

      <footer class="flex flex-wrap items-center gap-3 border-t px-5 py-3.5" style="border-color: var(--gui-line)">
        <span class="text-[13px] font-bold gui-muted" aria-live="polite">
          {{ sorted.length === 0 ? tr("No rows", "مفيش صفوف") : tr(
            `${safePage * pageSize + 1}–${Math.min(sorted.length, safePage * pageSize + pageSize)} of ${sorted.length}`,
            `${fmtNum(safePage * pageSize + 1, lang)}–${fmtNum(Math.min(sorted.length, safePage * pageSize + pageSize), lang)} من ${fmtNum(sorted.length, lang)}`) }}
        </span>
        <label class="ms-auto flex items-center gap-2 text-[13px] font-bold gui-muted">
          {{ tr("Per page", "في الصفحة") }}
          <select v-model.number="pageSize" class="gui-input w-auto py-1.5" :aria-label="tr('Rows per page', 'عدد الصفوف في الصفحة')">
            <option v-for="n in [5, 6, 10, 20]" :key="n" :value="n">{{ fmtNum(n, lang) }}</option>
          </select>
        </label>
        <nav class="flex items-center gap-1" :aria-label="tr('Pagination', 'الصفحات')">
          <GuiIconButton :label="tr('Previous page', 'الصفحة اللي قبلها')" :disabled="safePage === 0" @click="page = safePage - 1">
            <ChevronLeft :size="16" aria-hidden="true" class="rtl:rotate-180" />
          </GuiIconButton>
          <template v-for="(i, k) in pageWindow" :key="k">
            <span v-if="i === '…'" class="px-1 gui-muted" aria-hidden="true">…</span>
            <button v-else type="button" class="gui-page-btn gui-chip gui-num"
              :data-active="safePage === i" :aria-label="tr(`Page ${i + 1}`, `صفحة ${fmtNum(i + 1, lang)}`)"
              :aria-current="safePage === i ? 'page' : undefined" @click="page = i">
              {{ fmtNum(i + 1, lang) }}
            </button>
          </template>
          <GuiIconButton :label="tr('Next page', 'الصفحة اللي بعدها')" :disabled="safePage >= pages - 1" @click="page = safePage + 1">
            <ChevronRight :size="16" aria-hidden="true" class="rtl:rotate-180" />
          </GuiIconButton>
        </nav>
      </footer>
    </GuiCard>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
