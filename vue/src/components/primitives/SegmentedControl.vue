<script setup lang="ts" generic="T extends string">
import { ref } from "vue";
defineProps<{ options: Array<{ value: T; label: string }>; label?: string }>();
const model = defineModel<T>({ required: true });
const buttons = ref<HTMLButtonElement[]>([]);
function onKey(e: KeyboardEvent, i: number, options: Array<{ value: T }>) {
  const rtl = (e.currentTarget as HTMLElement).closest("[dir]")?.getAttribute("dir") === "rtl"
    || document.documentElement.dir === "rtl";
  let next: number | null = null;
  if (e.key === "ArrowRight") next = i + (rtl ? -1 : 1);
  else if (e.key === "ArrowLeft") next = i + (rtl ? 1 : -1);
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = options.length - 1;
  if (next !== null) {
    e.preventDefault();
    const idx = (next + options.length) % options.length;
    model.value = options[idx].value;
    buttons.value[idx]?.focus();
  }
}
</script>
<template>
  <div class="gui-segmented inline-flex max-w-full flex-wrap border p-1"
    style="background: var(--gui-surface-2); border-color: var(--gui-line)"
    role="radiogroup" :aria-label="label">
    <button v-for="(o, i) in options" :key="o.value" ref="buttons" type="button" role="radio"
      :aria-checked="model === o.value" :tabindex="model === o.value ? 0 : -1"
      class="inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap px-3.5 py-1.5 text-sm font-bold transition-all"
      :style="model === o.value
        ? { background: 'var(--gui-surface)', color: 'var(--gui-ink)', boxShadow: 'var(--gui-shadow)' }
        : { color: 'var(--gui-muted)' }"
      @click="model = o.value" @keydown="onKey($event, i, options)">{{ o.label }}</button>
  </div>
</template>
