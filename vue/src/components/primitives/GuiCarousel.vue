<script setup lang="ts" generic="T">
import { computed, ref, watch } from "vue";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import { fmtNum, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & { items: T[]; label?: string; loop?: boolean }>(),
  { loop: true },
);
const model = defineModel<number>({ default: 0 });
const { lang, dir, tr } = useLang(props);
const index = computed(() =>
  props.items.length ? Math.max(0, Math.min(props.items.length - 1, model.value)) : 0);
watch(() => props.items.length, (n) => { if (model.value > n - 1) model.value = Math.max(0, n - 1); });
const canPrev = computed(() => props.loop || index.value > 0);
const canNext = computed(() => props.loop || index.value < props.items.length - 1);
function go(i: number) {
  if (!props.items.length) return;
  model.value = props.loop
    ? (i + props.items.length) % props.items.length
    : Math.max(0, Math.min(props.items.length - 1, i));
}
const prev = () => go(index.value - 1);
const next = () => go(index.value + 1);
function onKey(e: KeyboardEvent) {
  const rtl = dir.value === "rtl";
  if (e.key === "ArrowRight") { e.preventDefault(); rtl ? prev() : next(); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); rtl ? next() : prev(); }
  else if (e.key === "Home") { e.preventDefault(); go(0); }
  else if (e.key === "End") { e.preventDefault(); go(props.items.length - 1); }
}
let touchX: number | null = null;
function onTouchStart(e: TouchEvent) { touchX = e.touches[0]?.clientX ?? null; }
function onTouchEnd(e: TouchEvent) {
  if (touchX === null) return;
  const dx = (e.changedTouches[0]?.clientX ?? touchX) - touchX;
  touchX = null;
  if (Math.abs(dx) < 40) return;
  const forward = dir.value === "rtl" ? dx > 0 : dx < 0;
  forward ? next() : prev();
}
const trackStyle = computed(() => ({
  transform: `translateX(${dir.value === "rtl" ? index.value * 100 : -index.value * 100}%)`,
}));
const status = ref("");
watch(index, (i) => {
  status.value = tr(`Slide ${i + 1} of ${props.items.length}`,
    `شريحة ${fmtNum(i + 1, lang.value)} من ${fmtNum(props.items.length, lang.value)}`);
});
</script>
<template>
  <section class="gui-carousel" :dir="dir" role="region" aria-roledescription="carousel"
    :aria-label="label ?? tr('Carousel', 'عارض شرائح')" @keydown="onKey">
    <div class="gui-carousel-viewport" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
      <div class="gui-carousel-track" :style="trackStyle">
        <div v-for="(item, i) in items" :key="i" class="gui-carousel-slide"
          role="group" aria-roledescription="slide"
          :aria-label="tr(`${i + 1} of ${items.length}`, `${fmtNum(i + 1, lang)} من ${fmtNum(items.length, lang)}`)"
          :aria-hidden="i !== index || undefined" :inert="i !== index || undefined">
          <slot :item="item" :index="i" :active="i === index" />
        </div>
      </div>
    </div>
    <div class="mt-3 flex items-center gap-3">
      <button type="button" class="gui-carousel-btn" :disabled="!canPrev"
        :aria-label="tr('Previous slide', 'الشريحة اللي قبلها')" @click="prev">
        <ChevronLeft :size="18" class="gui-carousel-arrow" aria-hidden="true" />
      </button>
      <div class="flex flex-1 flex-wrap items-center justify-center gap-1.5" role="group"
        :aria-label="tr('Choose slide', 'اختر شريحة')">
        <button v-for="(_, i) in items" :key="i" type="button" class="gui-carousel-dot"
          :aria-current="i === index ? 'true' : undefined"
          :aria-label="tr(`Go to slide ${i + 1}`, `روح لشريحة ${fmtNum(i + 1, lang)}`)"
          @click="go(i)" />
      </div>
      <button type="button" class="gui-carousel-btn" :disabled="!canNext"
        :aria-label="tr('Next slide', 'الشريحة اللي بعدها')" @click="next">
        <ChevronRight :size="18" class="gui-carousel-arrow" aria-hidden="true" />
      </button>
    </div>
    <span class="sr-only" aria-live="polite">{{ status }}</span>
  </section>
</template>
