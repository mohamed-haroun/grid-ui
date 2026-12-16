<script setup lang="ts">
import { computed } from "vue";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import { fmtNum, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & { totalPages: number; siblingCount?: number; disabled?: boolean }>(),
  { siblingCount: 1 },
);
const model = defineModel<number>({ default: 1 });
const { lang, dir, tr } = useLang(props);
const page = computed(() => Math.max(1, Math.min(props.totalPages, model.value)));
const items = computed<Array<number | "…">>(() => {
  const total = props.totalPages, cur = page.value, sib = props.siblingCount;
  if (total <= sib * 2 + 5) return Array.from({ length: total }, (_, i) => i + 1);
  const left = Math.max(2, cur - sib), right = Math.min(total - 1, cur + sib);
  const out: Array<number | "…"> = [1];
  if (left > 2) out.push("…");
  for (let p = left; p <= right; p++) out.push(p);
  if (right < total - 1) out.push("…");
  out.push(total);
  return out;
});
const go = (p: number) => { if (!props.disabled) model.value = Math.max(1, Math.min(props.totalPages, p)); };
</script>
<template>
  <nav class="gui-pagination" :dir="dir" :aria-label="tr('Pagination', 'ترقيم الصفحات')">
    <button type="button" class="gui-page-btn" :disabled="disabled || page <= 1"
      :aria-label="tr('Previous page', 'الصفحة اللي قبلها')" @click="go(page - 1)">
      <ChevronLeft :size="16" class="gui-page-arrow" aria-hidden="true" />
    </button>
    <template v-for="(item, i) in items" :key="i">
      <span v-if="item === '…'" class="gui-page-ellipsis" aria-hidden="true">…</span>
      <button v-else type="button" class="gui-page-btn gui-num" :disabled="disabled"
        :aria-current="item === page ? 'page' : undefined"
        :aria-label="tr(`Page ${item}`, `صفحة ${fmtNum(item, lang)}`)" @click="go(item)">
        {{ fmtNum(item, lang) }}
      </button>
    </template>
    <button type="button" class="gui-page-btn" :disabled="disabled || page >= totalPages"
      :aria-label="tr('Next page', 'الصفحة اللي بعدها')" @click="go(page + 1)">
      <ChevronRight :size="16" class="gui-page-arrow" aria-hidden="true" />
    </button>
  </nav>
</template>
