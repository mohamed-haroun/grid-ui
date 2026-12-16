<script setup lang="ts">
import { ref } from "vue";
export interface GuiToggleOption { value: string; label: string; disabled?: boolean }
const props = withDefaults(
  defineProps<{ options: GuiToggleOption[]; type?: "single" | "multiple";
    label?: string; variant?: "default" | "outline"; disabled?: boolean }>(),
  { type: "single", variant: "default" },
);
const model = defineModel<string | string[]>({ default: "" });
const buttons = ref<HTMLButtonElement[]>([]);
const isOn = (v: string) =>
  props.type === "multiple" ? Array.isArray(model.value) && model.value.includes(v) : model.value === v;
function toggle(v: string) {
  if (props.type === "multiple") {
    const cur = Array.isArray(model.value) ? model.value : [];
    model.value = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
  } else {
    model.value = model.value === v ? "" : v;
  }
}
function onKey(e: KeyboardEvent, i: number) {
  const rtl = (e.currentTarget as HTMLElement).closest("[dir]")?.getAttribute("dir") === "rtl"
    || document.documentElement.dir === "rtl";
  let next: number | null = null;
  if (e.key === "ArrowRight") next = i + (rtl ? -1 : 1);
  else if (e.key === "ArrowLeft") next = i + (rtl ? 1 : -1);
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = props.options.length - 1;
  if (next !== null) {
    e.preventDefault();
    const idx = (next + props.options.length) % props.options.length;
    buttons.value[idx]?.focus();
  }
}
</script>
<template>
  <div class="gui-toggle-group" role="group" :aria-label="label">
    <button v-for="(o, i) in options" :key="o.value" ref="buttons" type="button"
      class="gui-toggle" :data-variant="variant" :aria-pressed="isOn(o.value)"
      :disabled="o.disabled || disabled" @click="toggle(o.value)" @keydown="onKey($event, i)">
      {{ o.label }}
    </button>
  </div>
</template>
