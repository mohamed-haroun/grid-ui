<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Minus, Plus } from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiField from "./primitives/GuiField.vue";
import {
  CURRENCIES, amountInWordsAr, fmtMoney, fmtNum, parseAmount, useLang,
  type CurrencyCode, type GuiCommonProps,
} from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    label?: string; fixedCurrency?: boolean; min?: number; max?: number; step?: number;
    quickAmounts?: number[]; showWords?: boolean; error?: string; hint?: string;
    disabled?: boolean; required?: boolean; placeholder?: string;
  }>(),
  { min: 0, step: 50, quickAmounts: () => [500, 1000, 2500, 5000], showWords: true },
);
const model = defineModel<number | null>({ default: 4850 });
const currency = defineModel<CurrencyCode>("currency", { default: "EGP" });
const emit = defineEmits<{ change: [value: number | null, currency: CurrencyCode] }>();
const { lang, tr } = useLang(props);
const text = ref(model.value == null ? "" : String(model.value));
const focused = ref(false);
const touched = ref(false);

watch([model, focused], () => {
  if (!focused.value) text.value = model.value == null ? "" : fmtNum(model.value, "en");
});
watch([model, currency], () => emit("change", model.value, currency.value));

const validationError = computed(() => {
  if (!touched.value && !props.error) return undefined;
  if (props.error) return props.error;
  if (model.value == null) return props.required ? tr("Amount is required", "المبلغ مطلوب") : undefined;
  if (props.min !== undefined && model.value < props.min)
    return tr(`Minimum is ${fmtMoney(props.min, lang.value, currency.value)}`, `الحد الأدنى ${fmtMoney(props.min, lang.value, currency.value)}`);
  if (props.max !== undefined && model.value > props.max)
    return tr(`Maximum is ${fmtMoney(props.max, lang.value, currency.value)}`, `الحد الأقصى ${fmtMoney(props.max, lang.value, currency.value)}`);
  return undefined;
});
const symbol = computed(() => CURRENCIES.find((c) => c.code === currency.value)?.symbol ?? currency.value);
function commit(raw: string) { text.value = raw; model.value = parseAmount(raw); }
function bump(delta: number) {
  model.value = Math.max(props.min ?? -Infinity, Math.min(props.max ?? Infinity, (model.value ?? 0) + delta));
  touched.value = true;
}
function onFocus(e: FocusEvent) {
  focused.value = true;
  text.value = model.value == null ? "" : String(model.value);
  (e.target as HTMLInputElement).select();
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <component :is="label ? GuiField : 'div'" :label="label" :error="validationError" :hint="hint" :required="required">
      <div class="grid gap-2">
        <div class="gui-input flex items-center gap-1 p-0" dir="ltr"
          :style="{
            borderColor: validationError ? 'var(--gui-danger)' : focused ? 'var(--gui-brand)' : undefined,
            boxShadow: focused ? '0 0 0 3px color-mix(in srgb,var(--gui-brand) 18%,transparent)' : undefined,
            opacity: disabled ? 0.55 : 1,
          }">
          <button type="button" :disabled="disabled"
            :aria-label="tr(`Decrease by ${step}`, `قلّل ${fmtNum(step, lang)}`)"
            class="grid h-full w-11 flex-none place-items-center self-stretch transition-colors hover:bg-[var(--gui-surface-2)] disabled:opacity-40"
            style="border-inline-end: 1px solid var(--gui-line); border-radius: .6rem 0 0 .6rem; color: var(--gui-muted)"
            @click="bump(-step)"><Minus :size="16" aria-hidden="true" /></button>
          <input
            inputmode="decimal" dir="ltr" :disabled="disabled" :value="text"
            :placeholder="placeholder ?? '0'"
            :aria-label="label ?? tr('Amount', 'المبلغ')" :aria-invalid="!!validationError"
            class="gui-num min-w-0 flex-1 bg-transparent px-2 py-2.5 text-end text-base font-extrabold outline-none placeholder:font-semibold"
            @input="commit(($event.target as HTMLInputElement).value)"
            @focus="onFocus" @blur="focused = false; touched = true"
          />
          <span v-if="fixedCurrency" class="flex-none px-2 text-sm font-extrabold gui-muted">{{ symbol }}</span>
          <select v-else v-model="currency" :disabled="disabled" :aria-label="tr('Currency', 'العملة')"
            class="flex-none cursor-pointer bg-transparent py-2.5 pe-1 ps-2 text-sm font-extrabold outline-none"
            style="color: var(--gui-brand-strong)">
            <option v-for="c in CURRENCIES" :key="c.code" :value="c.code">{{ c.symbol }} {{ c.code }}</option>
          </select>
          <button type="button" :disabled="disabled"
            :aria-label="tr(`Increase by ${step}`, `زوّد ${fmtNum(step, lang)}`)"
            class="grid h-full w-11 flex-none place-items-center self-stretch transition-colors hover:bg-[var(--gui-surface-2)] disabled:opacity-40"
            style="border-inline-start: 1px solid var(--gui-line); border-radius: 0 .6rem .6rem 0; color: var(--gui-muted)"
            @click="bump(step)"><Plus :size="16" aria-hidden="true" /></button>
        </div>
        <div v-if="quickAmounts.length > 0 && !disabled" class="flex flex-wrap gap-1.5" role="group" :aria-label="tr('Quick amounts', 'مبالغ سريعة')">
          <button v-for="q in quickAmounts" :key="q" type="button" class="gui-chip" :data-active="model === q"
            style="padding: .28rem .7rem; font-size: .8rem; min-height: 2.25rem"
            @click="model = q; touched = true">
            <span class="gui-num">{{ fmtMoney(q, lang, currency) }}</span>
          </button>
          <button v-if="model != null && model > 0" type="button" class="gui-chip"
            style="padding: .28rem .7rem; font-size: .8rem; min-height: 2.25rem"
            @click="model = Math.round(model * 1.14 * 100) / 100">
            {{ tr("+14% VAT", "+١٤٪ ضريبة") }}
          </button>
        </div>
        <p v-if="showWords && model != null && model > 0 && !validationError" class="gui-pop text-[13px] leading-relaxed gui-muted" aria-live="polite">
          <template v-if="lang === 'ar'">فقط <strong style="color: var(--gui-ink)">{{ amountInWordsAr(model) }}</strong> {{ symbol }} لا غير</template>
          <template v-else>{{ fmtMoney(model, lang, currency, 2) }} — {{ CURRENCIES.find((c) => c.code === currency)?.en }}</template>
        </p>
      </div>
    </component>
  </GuiRoot>
</template>
