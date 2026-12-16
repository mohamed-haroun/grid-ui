<script lang="ts">
export interface PricingPlan {
  name: string;
  blurb?: string;
  monthly: number;
  yearly: number;
  featured?: boolean;
  cta: string;
  features: Array<{ label: string; included: boolean }>;
}
</script>
<script setup lang="ts">
import { ref } from "vue";
import { Check, Sparkles, X } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import GuiButton from "../primitives/GuiButton.vue";
import SegmentedControl from "../primitives/SegmentedControl.vue";
import { fmtMoney, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & { plans: PricingPlan[]; currency?: string }>(),
  { currency: "EGP" },
);
const emit = defineEmits<{ choose: [plan: PricingPlan, yearly: boolean] }>();
const { lang, tr } = useLang(props);
const period = ref<"monthly" | "yearly">("monthly");
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="grid gap-5">
      <div class="flex justify-center">
        <SegmentedControl v-model="period" :label="tr('Billing period', 'فترة الدفع')" :options="[
          { value: 'monthly', label: tr('Monthly', 'شهري') },
          { value: 'yearly', label: tr('Yearly', 'سنوي') },
        ]" />
      </div>
      <div class="grid items-stretch gap-4 pt-3 sm:grid-cols-2 lg:grid-cols-3">
        <article v-for="plan in plans" :key="plan.name"
          :class="['gui-card relative grid h-full content-start gap-4 p-6', plan.featured && 'md:-translate-y-2']"
          :style="plan.featured
            ? { borderColor: 'var(--gui-brand)', borderWidth: '2px', boxShadow: 'var(--gui-shadow-lg)' }
            : undefined">
          <span v-if="plan.featured"
            class="absolute -top-3 start-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap px-3 py-1 text-xs font-extrabold rtl:translate-x-1/2" style="border-radius: var(--chip-radius,999px); background: var(--gui-accent); color: var(--gui-accent-ink)">
            <Sparkles :size="13" aria-hidden="true" />{{ tr("Most popular", "الأكثر اختيارًا") }}
          </span>
          <div>
            <h3 class="text-lg font-extrabold">{{ plan.name }}</h3>
            <p v-if="plan.blurb" class="mt-1 break-words text-sm font-semibold leading-snug gui-muted">{{ plan.blurb }}</p>
          </div>
          <p class="flex items-baseline gap-1.5">
            <strong class="gui-num break-words text-[clamp(1.65rem,7vw,2rem)] font-extrabold leading-tight" style="unicode-bidi: isolate">
              {{ fmtMoney(period === 'yearly' ? plan.yearly : plan.monthly, lang, currency) }}
            </strong>
            <span class="text-sm font-bold gui-muted">
              {{ period === "yearly" ? tr("/ year", "/ سنة") : tr("/ month", "/ شهر") }}
            </span>
          </p>
          <ul class="grid gap-2 text-sm" style="list-style: none; margin: 0; padding: 0">
            <li v-for="f in plan.features" :key="f.label"
              class="flex items-start gap-2 leading-relaxed" :style="{ opacity: f.included ? 1 : 0.78 }">
              <Check v-if="f.included" :size="16" aria-hidden="true" class="mt-1 shrink-0" style="color: var(--gui-success)" />
              <X v-else :size="16" aria-hidden="true" class="mt-1 shrink-0" />
              <span class="min-w-0 break-words" :style="f.included ? undefined : { textDecoration: 'line-through' }">
                <span v-if="!f.included" class="sr-only">{{ tr("Not included: ", "غير مشمول: ") }}</span>{{ f.label }}
              </span>
            </li>
          </ul>
          <GuiButton :variant="plan.featured ? 'primary' : 'ghost'" class="mt-auto min-h-11 w-full"
            @click="emit('choose', plan, period === 'yearly')">{{ plan.cta }}</GuiButton>
        </article>
      </div>
    </div>
  </GuiRoot>
</template>
