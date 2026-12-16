<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from "vue";
const props = withDefaults(
  defineProps<{ text?: string; side?: "top" | "bottom"; delay?: number }>(),
  { side: "top", delay: 250 },
);
const open = ref(false);
const tipId = useId();
let timer: ReturnType<typeof setTimeout> | undefined;
const show = (immediate = false) => {
  clearTimeout(timer);
  if (immediate || props.delay <= 0) open.value = true;
  else timer = setTimeout(() => (open.value = true), props.delay);
};
const hide = () => { clearTimeout(timer); open.value = false; };
onBeforeUnmount(() => clearTimeout(timer));
const wrap = ref<HTMLElement | null>(null);
onMounted(() => {
  const el = wrap.value?.querySelector<HTMLElement>("button,a,input,[tabindex]");
  if (el && !el.getAttribute("aria-describedby")) el.setAttribute("aria-describedby", tipId);
});
</script>
<template>
  <span ref="wrap" class="gui-tooltip-wrap" @mouseenter="show()" @mouseleave="hide"
    @focusin="show(true)" @focusout="hide"
    @keydown.escape="hide" @click="open ? hide() : show(true)">
    <slot />
    <span v-if="open" :id="tipId" role="tooltip" class="gui-tooltip" :data-side="side">
      <slot name="content">{{ text }}</slot>
    </span>
  </span>
</template>
