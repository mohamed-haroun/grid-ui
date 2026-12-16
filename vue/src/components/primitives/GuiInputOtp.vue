<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & { length?: number; label?: string;
    disabled?: boolean; invalid?: boolean }>(),
  { length: 6 },
);
const model = defineModel<string>({ default: "" });
const emit = defineEmits<{ complete: [code: string] }>();
const { lang, dir, tr } = useLang(props);
void lang;
const inputs = ref<HTMLInputElement[]>([]);
// Internal cells preserve holes (deleting a middle digit must not shift
// the rest); the model is the joined code.
const cells = ref<string[]>(Array.from({ length: props.length }, (_, i) => model.value[i] ?? ""));
const digits = computed(() => cells.value);
watch(model, (v) => {
  if (v !== cells.value.join(""))
    cells.value = Array.from({ length: props.length }, (_, i) => v[i] ?? "");
});
function commit() { model.value = cells.value.join(""); }
const clean = (v: string) =>
  v.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, "").slice(0, props.length);
watch(model, (v) => { if (cells.value.every(Boolean) && v.length === props.length) emit("complete", v); });
function setDigit(i: number, raw: string) {
  const d = clean(raw);
  if (!d) { cells.value[i] = ""; commit(); return; }
  // typing/pasting several digits fills forward from here
  for (let k = 0; k < d.length && i + k < props.length; k++) cells.value[i + k] = d[k];
  commit();
  inputs.value[Math.min(i + d.length, props.length - 1)]?.focus();
  inputs.value[Math.min(i + d.length, props.length - 1)]?.select();
}
function onKey(e: KeyboardEvent, i: number) {
  if (e.key === "Backspace" && !digits.value[i] && i > 0) {
    e.preventDefault();
    cells.value[i - 1] = "";
    commit();
    inputs.value[i - 1]?.focus();
  } else if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); inputs.value[i - 1]?.focus(); }
  else if (e.key === "ArrowRight" && i < props.length - 1) { e.preventDefault(); inputs.value[i + 1]?.focus(); }
  else if (e.key === "Home") { e.preventDefault(); inputs.value[0]?.focus(); }
  else if (e.key === "End") { e.preventDefault(); inputs.value[props.length - 1]?.focus(); }
}
function onPaste(e: ClipboardEvent) {
  e.preventDefault();
  const text = clean(e.clipboardData?.getData("text") ?? "");
  if (text) {
    cells.value = Array.from({ length: props.length }, (_, i) => text[i] ?? "");
    commit();
    inputs.value[Math.min(text.length, props.length - 1)]?.focus();
  }
}
</script>
<template>
  <div :dir="dir">
    <p v-if="label" class="mb-2 text-sm font-bold">{{ label }}</p>
    <div class="gui-otp" role="group" :aria-label="label ?? tr('Verification code', 'كود التحقق')"
      @paste="onPaste">
      <input v-for="(_, i) in digits" :key="i" ref="inputs" type="text"
        :value="digits[i]" :disabled="disabled" :aria-invalid="invalid || undefined"
        :aria-label="tr(`Digit ${i + 1} of ${length}`, `الرقم ${i + 1} من ${length}`)"
        inputmode="numeric" pattern="[0-9]*" maxlength="1" dir="ltr"
        :autocomplete="i === 0 ? 'one-time-code' : 'off'"
        @input="setDigit(i, ($event.target as HTMLInputElement).value)"
        @keydown="onKey($event, i)" @focus="($event.target as HTMLInputElement).select()" />
    </div>
  </div>
</template>
