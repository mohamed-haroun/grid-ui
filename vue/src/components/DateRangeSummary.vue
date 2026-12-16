<script setup lang="ts">
import { computed, ref } from "vue";
import GuiRoot from "./primitives/GuiRoot.vue";
import DateRange, { DATE_PRESETS, type DateRangeValue } from "./DateRange.vue";
import { fmtNum, useLang, type GuiCommonProps } from "../lib/utils";
const props = defineProps<GuiCommonProps>();
const { lang, tr } = useLang(props);
const range = ref<DateRangeValue>(DATE_PRESETS[2].range());
const days = computed(() =>
  range.value.from && range.value.to
    ? Math.round((new Date(range.value.to).getTime() - new Date(range.value.from).getTime()) / 86400_000) + 1
    : 0);
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="grid gap-3">
      <DateRange v-model="range" :lang="lang" :label="tr('Report period', 'فترة التقرير')"
        :max-date="new Date().toISOString().slice(0, 10)" />
      <p class="text-[13px] gui-muted" aria-live="polite">
        {{ days > 0
          ? tr(`Comparing ${days} days against the previous ${days}.`,
               `بنقارن ${fmtNum(days, lang)} يوم بالـ${fmtNum(days, lang)} اللي قبلهم.`)
          : tr("Pick both dates to compare periods.", "اختر التاريخين عشان تقارن الفترات.") }}
      </p>
    </div>
  </GuiRoot>
</template>
