<script lang="ts">
export interface AsyncOption {
  id: string;
  label: string;
  hint?: string;
  avatar?: boolean;
  disabled?: boolean;
}
export const DEMO_CUSTOMERS: AsyncOption[] = [
  { id: "c1", label: "أحمد الشاذلي", hint: "0100 123 4567 · القاهرة · ١٢ طلب", avatar: true },
  { id: "c2", label: "سارة محمود", hint: "0111 987 6543 · الجيزة · ٧ طلبات", avatar: true },
  { id: "c3", label: "محمود عبد الرحمن", hint: "0122 555 0184 · الإسكندرية · ٢١ طلب", avatar: true },
  { id: "c4", label: "نورهان خالد", hint: "0155 321 7788 · المنصورة · ٣ طلبات", avatar: true },
  { id: "c5", label: "كريم سامي", hint: "0109 876 1122 · طنطا · ٩ طلبات", avatar: true },
  { id: "c6", label: "هبة الله مصطفى", hint: "0114 222 9900 · أسيوط · ٥ طلبات", avatar: true },
  { id: "c7", label: "عمر فاروق", hint: "0127 654 3321 · القاهرة · ١٥ طلب", avatar: true },
  { id: "c8", label: "ريم أشرف", hint: "0106 111 4455 · الزقازيق · طلبين", avatar: true },
  { id: "c9", label: "شركة النور للتجارة", hint: "عميل جملة · حد ائتمان ٥٠٬٠٠٠ ج.م", avatar: true },
  { id: "c10", label: "مكتب الأمل للمحاسبة", hint: "عميل جملة · حد ائتمان ٣٠٬٠٠٠ ج.م", avatar: true },
];
/** Simulated API: 550ms latency, fails when the query contains "خطأ" or "error". */
export const demoFetcher = (query: string): Promise<AsyncOption[]> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (/خطأ|error/i.test(query)) reject(new Error("network"));
      const q = query.trim().toLowerCase();
      resolve(DEMO_CUSTOMERS.filter((o) => !q || `${o.label} ${o.hint ?? ""}`.toLowerCase().includes(q)));
    }, 550);
  });
</script>
<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from "vue";
import { AlertTriangle, Check, ChevronDown, Plus, RotateCcw, Search, X } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiField from "./primitives/GuiField.vue";
import GuiAvatar from "./primitives/GuiAvatar.vue";
import GuiButton from "./primitives/GuiButton.vue";
import { fmtNum, popoverOpensUp, useDebounced, useLang, useOutsideClose, type GuiCommonProps } from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    label?: string; placeholder?: string;
    fetcher?: (query: string) => Promise<AsyncOption[]>;
    multiple?: boolean; allowCreate?: boolean;
    error?: string; hint?: string; disabled?: boolean; required?: boolean;
  }>(),
  { fetcher: demoFetcher },
);
/** v-model: string | null (single) or string[] (multiple). */
const model = defineModel<string | string[] | null>({ default: null });
const emit = defineEmits<{
  change: [value: string | string[] | null, option?: AsyncOption | AsyncOption[]];
  create: [label: string];
}>();
const { lang, tr } = useLang(props);
const open = ref(false);
const query = ref("");
const debounced = useDebounced(query, 280);
const options = ref<AsyncOption[]>([]);
const known = ref<Map<string, AsyncOption>>(new Map());
const loading = ref(false);
const failed = ref(false);
const highlight = ref(0);
const retryTick = ref(0);
const wrap = useOutsideClose(open, () => (open.value = false));
const listId = useId();
const inputId = useId();
const opensUp = ref(false);
watch(open, async (o) => { if (o) { await nextTick(); opensUp.value = popoverOpensUp(wrap.value, 320); } });
const optionId = (i: number) => `${listId}-opt-${i}`;

const selectedIds = computed<string[]>(() =>
  Array.isArray(model.value) ? model.value : model.value ? [model.value] : []);
const selectedOptions = computed(() =>
  selectedIds.value.map((id) => known.value.get(id)).filter((o): o is AsyncOption => !!o));

let seq = 0;
watch([open, debounced, retryTick], async () => {
  if (!open.value) return;
  const mine = ++seq;
  loading.value = true;
  failed.value = false;
  try {
    const res = await props.fetcher(debounced.value);
    if (mine !== seq) return;
    options.value = res;
    res.forEach((o) => known.value.set(o.id, o));
    highlight.value = 0;
  } catch {
    if (mine === seq) failed.value = true;
  } finally {
    if (mine === seq) loading.value = false;
  }
});

function choose(o: AsyncOption) {
  if (o.disabled) return;
  known.value.set(o.id, o);
  if (props.multiple) {
    const next = selectedIds.value.includes(o.id)
      ? selectedIds.value.filter((id) => id !== o.id)
      : [...selectedIds.value, o.id];
    model.value = next;
    emit("change", next, next.map((id) => known.value.get(id)!).filter(Boolean));
    query.value = "";
  } else {
    model.value = o.id;
    emit("change", o.id, o);
    query.value = "";
    open.value = false;
  }
}
function remove(id: string) {
  if (props.multiple) {
    const next = selectedIds.value.filter((x) => x !== id);
    model.value = next;
    emit("change", next);
  } else {
    model.value = null;
    emit("change", null);
  }
}
function create() {
  const name = query.value.trim();
  if (!name) return;
  const option: AsyncOption = { id: `new-${Date.now()}`, label: name, hint: tr("Just created", "اتعمل دلوقتي"), avatar: true };
  emit("create", name);
  choose(option);
}
function onKey(e: KeyboardEvent) {
  const scrollToHighlight = () => nextTick(() =>
    document.getElementById(optionId(highlight.value))?.scrollIntoView({ block: "nearest" }));
  if (e.key === "ArrowDown") { e.preventDefault(); open.value = true; highlight.value = Math.min(highlight.value + 1, options.value.length - 1); scrollToHighlight(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); highlight.value = Math.max(highlight.value - 1, 0); scrollToHighlight(); }
  else if (e.key === "Home" && open.value) { e.preventDefault(); highlight.value = 0; scrollToHighlight(); }
  else if (e.key === "End" && open.value) { e.preventDefault(); highlight.value = options.value.length - 1; scrollToHighlight(); }
  else if (e.key === "Enter" && open.value && options.value[highlight.value]) { e.preventDefault(); choose(options.value[highlight.value]); }
  else if (e.key === "Escape") open.value = false;
  else if (e.key === "Backspace" && !query.value && selectedIds.value.length) remove(selectedIds.value[selectedIds.value.length - 1]);
}
const parts = (text: string) => {
  const q = debounced.value.trim();
  if (!q) return [{ text, mark: false }];
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return [{ text, mark: false }];
  return [
    { text: text.slice(0, i), mark: false },
    { text: text.slice(i, i + q.length), mark: true },
    { text: text.slice(i + q.length), mark: false },
  ];
};
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <component :is="label ? GuiField : 'div'" :label="label" :error="error" :hint="hint" :required="required" :html-for="inputId">
      <div ref="wrap" class="relative">
        <div class="gui-input flex flex-wrap items-center gap-1.5"
          :aria-label="label ?? tr('Select', 'اختيار')"
          :style="{ borderColor: error ? 'var(--gui-danger)' : undefined, opacity: disabled ? 0.55 : 1 }">
          <Search :size="16" aria-hidden="true" style="color: var(--gui-faint); flex: none" />
          <span v-for="o in selectedOptions" :key="o.id"
            class="inline-flex items-center gap-1.5 rounded-full py-0.5 ps-1 pe-2 text-[13px] font-bold"
            style="background: var(--gui-brand-soft); color: var(--gui-brand-strong)">
            <GuiAvatar v-if="o.avatar" :name="o.label" :size="20" />{{ o.label }}
            <button type="button" class="grid size-7 place-items-center rounded-full" :aria-label="tr(`Remove ${o.label}`, `شيل ${o.label}`)" :disabled="disabled" @click="remove(o.id)">
              <X :size="12" aria-hidden="true" />
            </button>
          </span>
          <input
            :id="inputId" v-model="query" :disabled="disabled" autocomplete="off"
            role="combobox" aria-haspopup="listbox" :aria-expanded="open"
            :aria-controls="listId" :aria-activedescendant="open && options.length ? optionId(highlight) : undefined"
            :aria-invalid="!!error"
            :placeholder="selectedIds.length && !multiple ? '' : placeholder ?? tr('Search customers…', 'دوّر على عميل…')"
            :aria-label="placeholder ?? tr('Search', 'بحث')"
            class="min-w-28 flex-1 bg-transparent outline-none"
            @focus="open = true" @keydown="onKey"
          />
          <button v-if="selectedIds.length && !disabled" type="button" :aria-label="tr('Clear selection', 'امسح الاختيار')"
            class="gui-muted grid size-9 flex-none place-items-center" @click="model = multiple ? [] : null; emit('change', multiple ? [] : null)">
            <X :size="15" aria-hidden="true" />
          </button>
          <ChevronDown v-else :size="16" aria-hidden="true" style="color: var(--gui-faint); flex: none" />
        </div>
        <div v-if="open && !disabled" :id="listId" class="gui-menu gui-scroll" role="listbox" :aria-label="label"
          :style="{ insetInline: 0, maxHeight: '19rem', ...(opensUp
            ? { bottom: 'calc(100% + .45rem)' } : { top: 'calc(100% + .45rem)' }) }">
          <div v-if="loading" class="grid gap-1 p-1" aria-busy="true" :aria-label="tr('Searching…', 'جاري البحث…')">
            <div v-for="i in 4" :key="i" class="flex items-center gap-3 px-2 py-2" :style="{ opacity: 1 - i * 0.15 }">
              <div class="gui-skeleton" style="width: 32px; height: 32px; border-radius: 50%" />
              <div class="grid flex-1 gap-1.5">
                <div class="gui-skeleton" style="height: 12px; width: 55%" />
                <div class="gui-skeleton" style="height: 10px; width: 35%" />
              </div>
            </div>
          </div>
          <div v-else-if="failed" class="grid place-items-center gap-1.5 px-4 py-8 text-center" role="alert">
            <AlertTriangle :size="22" aria-hidden="true" style="color: var(--gui-danger)" />
            <p class="text-sm font-bold">{{ tr("Search failed", "البحث فشل") }}</p>
            <p class="text-xs gui-muted">{{ tr("The server didn't answer. Try again.", "السيرفر مردش. حاول تاني.") }}</p>
            <GuiButton size="sm" variant="ghost" class="mt-1" @click="retryTick++">
              <RotateCcw :size="14" aria-hidden="true" />{{ tr("Retry", "حاول تاني") }}
            </GuiButton>
          </div>
          <template v-else>
            <button v-for="(o, i) in options" :id="optionId(i)" :key="o.id" type="button" role="option" tabindex="-1"
              :aria-selected="selectedIds.includes(o.id)" :disabled="o.disabled"
              class="gui-menu-item" :data-highlighted="i === highlight || undefined"
              @mouseenter="highlight = i" @click="choose(o)">
              <GuiAvatar v-if="o.avatar" :name="o.label" :size="32" />
              <span class="min-w-0 flex-1">
                <span class="block truncate">
                  <template v-for="(p, j) in parts(o.label)" :key="j">
                    <mark v-if="p.mark" style="background: var(--gui-accent-soft); color: inherit; border-radius: 3px; padding: 0 1px">{{ p.text }}</mark>
                    <template v-else>{{ p.text }}</template>
                  </template>
                </span>
                <span v-if="o.hint" class="gui-bidi block truncate text-xs gui-muted">{{ o.hint }}</span>
              </span>
              <Check v-if="selectedIds.includes(o.id)" :size="17" aria-hidden="true" style="color: var(--gui-brand)" />
            </button>
            <p v-if="!options.length" class="px-3 py-6 text-center text-sm gui-muted">
              {{ tr(`No matches for “${debounced}”`, `مفيش نتائج لـ«${debounced}»`) }}
            </p>
            <button v-if="allowCreate && query.trim()" type="button" class="gui-menu-item" @click="create">
              <Plus :size="16" aria-hidden="true" />
              {{ tr(`Create “${query.trim()}”`, `اعمل «${query.trim()}» جديد`) }}
            </button>
            <p v-if="options.length" class="border-t px-3 py-2 text-[11px] gui-faint" style="border-color: var(--gui-line)">
              {{ tr(`${options.length} results · ↑↓ to move · Enter to pick`, `${fmtNum(options.length, lang)} نتيجة · ↑↓ للتنقل · Enter للاختيار`) }}
            </p>
          </template>
        </div>
      </div>
    </component>
  </GuiRoot>
</template>
