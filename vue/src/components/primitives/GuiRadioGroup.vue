<script setup lang="ts">
import { useId } from "vue";
export interface GuiRadioOption { value: string; label: string; hint?: string; disabled?: boolean }
const props = withDefaults(
  defineProps<{ options: GuiRadioOption[]; label?: string; name?: string;
    orientation?: "vertical" | "horizontal"; disabled?: boolean }>(),
  { orientation: "vertical" },
);
const model = defineModel<string>({ default: "" });
const autoName = useId();
</script>
<template>
  <fieldset class="m-0 min-w-0 border-0 p-0" :disabled="disabled">
    <legend v-if="label" class="mb-1.5 text-sm font-bold">{{ label }}</legend>
    <div role="radiogroup" :aria-label="label"
      :class="orientation === 'horizontal' ? 'flex flex-wrap gap-1' : 'grid gap-1'">
      <label v-for="o in options" :key="o.value" class="gui-radio-option"
        :data-checked="model === o.value" :data-disabled="o.disabled || disabled || undefined">
        <input v-model="model" type="radio" class="gui-check mt-0.5" :name="name ?? autoName"
          :value="o.value" :disabled="o.disabled || disabled" />
        <span class="grid min-w-0">
          <span class="text-sm font-semibold leading-snug">{{ o.label }}</span>
          <span v-if="o.hint" class="text-xs gui-muted">{{ o.hint }}</span>
        </span>
      </label>
    </div>
  </fieldset>
</template>
