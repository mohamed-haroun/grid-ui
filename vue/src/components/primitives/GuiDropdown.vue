<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
/**
 * Menu dropdown: fixed-positioned so it is never clipped by card/table
 * overflow, flips above the trigger near the viewport bottom, full
 * keyboard support (arrows/Home/End/Esc/Tab), focus returns to trigger.
 */
const props = withDefaults(defineProps<{ align?: "start" | "end"; label?: string }>(), { align: "end" });
const open = ref(false);
const wrap = ref<HTMLElement | null>(null);
const menu = ref<HTMLElement | null>(null);
const pos = ref<Record<string, string>>({});
const close = (refocus = false) => {
  open.value = false;
  if (refocus) triggerEl()?.focus();
};
const triggerEl = () =>
  wrap.value?.querySelector<HTMLElement>("button,a,[tabindex]") ?? null;
function syncTriggerAria() {
  const el = triggerEl();
  if (!el) return;
  el.setAttribute("aria-haspopup", "menu");
  el.setAttribute("aria-expanded", String(open.value));
  if (props.label && !el.getAttribute("aria-label")) el.setAttribute("aria-label", props.label);
}
async function place() {
  await nextTick();
  const t = wrap.value?.getBoundingClientRect();
  const m = menu.value;
  if (!t || !m) return;
  const rtl = getComputedStyle(wrap.value!).direction === "rtl";
  const mw = m.offsetWidth, mh = m.offsetHeight;
  const alignEnd = props.align === "end";
  // logical end = left in RTL, right in LTR
  let left = (alignEnd !== rtl) ? t.right - mw : t.left;
  left = Math.max(8, Math.min(left, window.innerWidth - mw - 8));
  let top = t.bottom + 6;
  if (top + mh > window.innerHeight - 8 && t.top - mh - 6 > 8) top = t.top - mh - 6;
  pos.value = { position: "fixed", top: `${top}px`, left: `${left}px`, maxHeight: "min(20rem, calc(100dvh - 1rem))", maxWidth: "calc(100vw - 1rem)" };
}
const items = () =>
  [...(menu.value?.querySelectorAll<HTMLElement>("[role='menuitem']:not([disabled])") ?? [])];
async function openMenu(focus: "first" | "last" | null = null) {
  open.value = true;
  await place();
  if (focus) items()[focus === "first" ? 0 : items().length - 1]?.focus();
}
function onTriggerClick(e: MouseEvent) {
  if ((e.target as HTMLElement).closest("[disabled]")) return;
  if (open.value) close(); else void openMenu();
}
function onTriggerKey(e: KeyboardEvent) {
  if (e.key === "ArrowDown") { e.preventDefault(); void openMenu("first"); }
  else if (e.key === "ArrowUp") { e.preventDefault(); void openMenu("last"); }
}
function onMenuKey(e: KeyboardEvent) {
  const list = items();
  const i = list.indexOf(document.activeElement as HTMLElement);
  if (e.key === "Escape") { e.preventDefault(); close(true); }
  else if (e.key === "Tab") close();
  else if (e.key === "ArrowDown") { e.preventDefault(); list[(i + 1) % list.length]?.focus(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); list[(i - 1 + list.length) % list.length]?.focus(); }
  else if (e.key === "Home") { e.preventDefault(); list[0]?.focus(); }
  else if (e.key === "End") { e.preventDefault(); list[list.length - 1]?.focus(); }
}
const onDocDown = (e: MouseEvent) => {
  const t = e.target as Node;
  if (open.value && !wrap.value?.contains(t) && !menu.value?.contains(t)) close();
};
const onScroll = (e: Event) => {
  // Keep the menu anchored to its trigger instead of closing on scroll:
  // focus-scroll after a click would otherwise close it instantly.
  if (open.value && menu.value && e.target instanceof Node && !menu.value.contains(e.target)) void place();
};
watch(open, (o) => {
  syncTriggerAria();
  if (o) {
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", place);
  } else {
    document.removeEventListener("mousedown", onDocDown);
    document.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("resize", place);
  }
});
onMounted(syncTriggerAria);
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocDown);
  document.removeEventListener("scroll", onScroll, true);
  window.removeEventListener("resize", place);
});
</script>
<template>
  <div ref="wrap" class="relative inline-block" @keydown="onTriggerKey">
    <span class="inline-flex" @click="onTriggerClick">
      <slot name="trigger" :open="open" />
    </span>
    <div v-if="open" ref="menu" role="menu" class="gui-menu gui-scroll gui-root"
      :aria-label="label" :style="pos" @keydown="onMenuKey">
      <slot :close="() => close(true)" />
    </div>
  </div>
</template>
