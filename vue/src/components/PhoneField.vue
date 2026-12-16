<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { CheckCircle2, Copy, MessageCircle, Phone } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiField from "./primitives/GuiField.vue";
import ToastStack from "./primitives/ToastStack.vue";
import {
  formatEgyptianPhone, isValidEgyptianPhone, normalizeEgyptianPhone, operatorOf,
  toInternational, useLang, useToasts, type GuiCommonProps,
} from "../lib/utils";

/* Numeral policy (matches React): Arabic text, Western digits 0-9. */
const fmtNum = (v: number, l: string = "ar") =>
  new Intl.NumberFormat(l === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(v);

const props = withDefaults(
  defineProps<GuiCommonProps & {
    label?: string; error?: string; hint?: string;
    disabled?: boolean; required?: boolean; actions?: boolean; id?: string;
  }>(),
  { actions: true },
);
/** v-model = local digits (010…); change emits (local, international, valid). */
const model = defineModel<string>({ default: "01001234567" });
const emit = defineEmits<{ change: [local: string, international: string, valid: boolean] }>();
const { lang, tr } = useLang(props);
const focused = ref(false);
const touched = ref(false);
const { toasts, push, dismiss } = useToasts();

const inputId = props.id ?? useId();
const digits = computed(() => normalizeEgyptianPhone(model.value ?? ""));
const valid = computed(() => isValidEgyptianPhone(digits.value));
const operator = computed(() => operatorOf(digits.value));
const error = computed(() => {
  if (props.error) return props.error;
  if (touched.value && digits.value.length > 0 && !valid.value)
    return digits.value.length < 11
      ? tr(`Missing ${11 - digits.value.length} digit(s) — Egyptian mobiles are 11 digits`,
           `ناقص ${11 - digits.value.length} رقم — الموبايل المصري 11 رقم`)
      : tr("Must start with 010, 011, 012 or 015", "لازم يبدأ بـ010 أو 011 أو 012 أو 015");
  if (touched.value && props.required && !digits.value)
    return tr("Mobile number is required", "رقم الموبايل مطلوب");
  return undefined;
});
watch(digits, (d) => emit("change", d, toInternational(d), isValidEgyptianPhone(d)));
function onInput(e: Event) {
  model.value = normalizeEgyptianPhone((e.target as HTMLInputElement).value);
}
async function copy() {
  try {
    await navigator.clipboard.writeText(toInternational(digits.value));
    push({ title: tr("Number copied", "اتنسخ الرقم") });
  } catch {
    push({ title: tr("Copy failed — copy it manually", "النسخ فشل — انسخه يدويًا"), tone: "danger" });
  }
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <component :is="label ? GuiField : 'div'" :label="label" :error="error" :hint="hint" :required="required" :html-for="inputId">
      <div class="grid min-w-0 gap-2">
        <div
          class="gui-input flex min-w-0 items-stretch gap-0 overflow-hidden p-0" dir="ltr"
          :style="{
            minHeight: '2.875rem', padding: 0,
            borderColor: error ? 'var(--gui-danger)' : focused ? 'var(--gui-brand)' : valid && touched ? 'var(--gui-success)' : undefined,
            boxShadow: focused ? '0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)' : undefined,
            opacity: disabled ? 0.55 : 1,
          }"
        >
          <span class="flex flex-none items-center gap-1.5 self-stretch px-3 font-extrabold"
            style="background: var(--gui-surface-2); border-inline-end: 1px solid var(--gui-line)">
            <span aria-hidden="true" class="text-xs tracking-wide gui-muted">EG</span>
            <span class="gui-num text-sm">+20</span>
          </span>
          <input
            :id="inputId"
            type="tel" inputmode="tel" dir="ltr" autocomplete="tel" :disabled="disabled"
            :value="formatEgyptianPhone(digits)" placeholder="0100 123 4567"
            :aria-label="label ?? tr('Egyptian mobile number', 'رقم موبايل مصري')"
            :aria-invalid="!!error"
            class="gui-num min-w-0 flex-1 bg-transparent px-3 py-2.5 text-start text-base font-extrabold tracking-[.02em] outline-none placeholder:font-semibold placeholder:text-[var(--gui-faint)]"
            @input="onInput" @focus="focused = true" @blur="focused = false; touched = true"
          />
          <span v-if="operator && digits.length >= 3"
            class="gui-pop me-2 hidden flex-none items-center gap-1.5 self-center rounded-full px-2.5 py-1 text-xs font-extrabold min-[480px]:inline-flex"
            :style="{ background: `color-mix(in srgb, ${operator.color} 14%, transparent)`, color: operator.color === '#ff7900' ? '#9a4a00' : operator.color === '#719500' ? '#4a6300' : operator.color }">
            {{ lang === "ar" ? operator.ar : operator.name }}
          </span>
          <CheckCircle2 v-if="valid" :size="20" aria-hidden="true" class="me-3 flex-none self-center" style="color: var(--gui-success)" />
        </div>
        <div class="flex flex-wrap items-center gap-2" aria-live="polite">
          <span v-if="digits.length > 0 && !valid" class="flex items-center gap-2">
            <span class="h-1.5 w-24 overflow-hidden rounded-full" style="background: var(--gui-line)" aria-hidden="true">
              <span class="block h-full rounded-full transition-all" :style="{ width: `${(digits.length / 11) * 100}%`, background: 'var(--gui-brand)' }" />
            </span>
            <span class="text-xs font-bold gui-muted">
              {{ tr(`${11 - digits.length} digits to go`, `باقي ${fmtNum(11 - digits.length, lang)} رقم`) }}
            </span>
          </span>
          <span v-if="valid" class="text-sm gui-muted" role="status">
            {{ tr("International:", "الدولي:") }}
            <code dir="ltr" class="gui-num font-bold" style="color: var(--gui-ink)">{{ toInternational(digits) }}</code>
          </span>
          <span v-if="actions && valid && !disabled" class="ms-auto flex gap-1.5">
            <a :href="`https://wa.me/${toInternational(digits).replace('+', '')}`" target="_blank" rel="noreferrer"
              class="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold transition-transform hover:-translate-y-px"
              style="background: #25d366; color: #07331a">
              <MessageCircle :size="14" aria-hidden="true" />{{ tr("WhatsApp", "واتساب") }}
            </a>
            <a :href="`tel:${toInternational(digits)}`"
              class="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold"
              style="background: var(--gui-brand-soft); color: var(--gui-brand-strong)">
              <Phone :size="14" aria-hidden="true" />{{ tr("Call", "اتصال") }}
            </a>
            <button type="button"
              class="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold"
              style="border: 1.5px solid var(--gui-line); color: var(--gui-muted)" @click="copy">
              <Copy :size="14" aria-hidden="true" />{{ tr("Copy", "نسخ") }}
            </button>
          </span>
        </div>
      </div>
    </component>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
