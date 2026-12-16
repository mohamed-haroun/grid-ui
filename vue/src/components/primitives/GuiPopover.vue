<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
/**
 * Non-modal popover: fixed-positioned (never clipped by card overflow),
 * flips above the trigger near the viewport bottom, closes on outside
 * click / Escape, focus moves in and returns to the trigger.
 */
const props = withDefaults(
  defineProps<{ align?: "start" | "end" | "center"; label?: string }>(),
  { align: "start" },
);
const open = defineModel<boolean>("open", { default: false });
const wrap = ref<HTMLElement | null>(null);
const panel = ref<HTMLElement | null>(null);
const pos = ref<Record<string, string>>({});
let opener: HTMLElement | null = null;
const triggerEl = () => wrap.value?.querySelector<HTMLElement>("button,a,[tabindex]") ?? null;
function syncTriggerAria() {
  const el = triggerEl();
  if (!el) return;
  el.setAttribute("aria-haspopup", "dialog");
  el.setAttribute("aria-expanded", String(open.value));
}
async function place() {
  await nextTick();
  const t = wrap.value?.getBoundingClientRect();
  const m = panel.value;
  if (!t || !m) return;
  const rtl = getComputedStyle(wrap.value!).direction === "rtl";
  const mw = m.offsetWidth, mh = m.offsetHeight;
  let left = props.align === "center" ? t.left + t.width / 2 - mw / 2
    : (props.align === "end") !== rtl ? t.right - mw : t.left;
  left = Math.max(8, Math.min(left, window.innerWidth - mw - 8));
  let top = t.bottom + 8;
  if (top + mh > window.innerHeight - 8 && t.top - mh - 8 > 8) top = t.top - mh - 8;
  pos.value = { top: `${top}px`, left: `${left}px`, maxHeight: "min(24rem, calc(100dvh - 1rem))" };
}
function close(refocus = false) {
  open.value = false;
  if (refocus) (opener ?? triggerEl())?.focus();
}
async function toggle() {
  if (open.value) { close(); return; }
  opener = document.activeElement as HTMLElement | null;
  open.value = true;
  await place();
  panel.value?.querySelector<HTMLElement>(
    "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])",
  )?.focus() ?? panel.value?.focus();
}
const onDocDown = (e: MouseEvent) => {
  const t = e.target as Node;
  if (open.value && !wrap.value?.contains(t) && !panel.value?.contains(t)) close();
};
const onKey = (e: KeyboardEvent) => {
  if (e.key === "Escape" && open.value) { e.preventDefault(); close(true); }
};
const onScrollResize = () => { if (open.value) void place(); };
watch(open, (o) => {
  syncTriggerAria();
  if (o) {
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("keydown", onKey);
    document.addEventListener("scroll", onScrollResize, true);
    window.addEventListener("resize", onScrollResize);
    void place();
  } else {
    document.removeEventListener("mousedown", onDocDown);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("scroll", onScrollResize, true);
    window.removeEventListener("resize", onScrollResize);
  }
});
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocDown);
  document.removeEventListener("keydown", onKey);
  document.removeEventListener("scroll", onScrollResize, true);
  window.removeEventListener("resize", onScrollResize);
});
</script>
<template>
  <span ref="wrap" class="relative inline-block">
    <span class="inline-flex" @click="toggle">
      <slot name="trigger" :open="open" />
    </span>
    <div v-if="open" ref="panel" role="dialog" tabindex="-1" class="gui-popover gui-root"
      :aria-label="label" :style="pos">
      <slot :close="() => close(true)" />
    </div>
  </span>
</template>
