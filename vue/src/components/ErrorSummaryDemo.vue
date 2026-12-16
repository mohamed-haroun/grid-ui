<script setup lang="ts">
import { ref } from "vue";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiField from "./primitives/GuiField.vue";
import ErrorSummary, { DEMO_ERRORS, type FieldError } from "./ErrorSummary.vue";
import { fmtNum, useLang, type GuiCommonProps } from "../lib/utils";
const props = defineProps<GuiCommonProps>();
const { lang, tr } = useLang(props);
const errors = ref<FieldError[]>(DEMO_ERRORS);
const fields = [
  { id: "gui-demo-name", en: "Customer name", ar: "اسم العميل", type: "text", dir: undefined },
  { id: "gui-demo-phone", en: "Mobile", ar: "رقم الموبايل", type: "tel", dir: "ltr" },
  { id: "gui-demo-amount", en: "Amount (EGP)", ar: "المبلغ (ج.م)", type: "text", dir: "ltr" },
  { id: "gui-demo-date", en: "Delivery date", ar: "تاريخ التوصيل", type: "date", dir: undefined },
] as const;
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="grid gap-4">
      <ErrorSummary v-if="errors.length" :lang="lang" :errors="errors" />
      <ErrorSummary v-else :lang="lang" variant="success"
        :errors="[{ fieldId: '', label: tr('Form', 'النموذج'), message: tr('Every field passes validation.', 'كل الحقول عدّت التحقق.') }]" />
      <div class="grid gap-3 sm:grid-cols-2">
        <GuiField v-for="f in fields" :key="f.id" :label="tr(f.en, f.ar)" :html-for="f.id">
          <input :id="f.id" :type="f.type" :dir="f.dir" class="gui-input" />
        </GuiField>
      </div>
      <div class="flex flex-wrap gap-2">
        <GuiButton variant="ghost" @click="errors = errors.length ? [] : DEMO_ERRORS">
          {{ errors.length ? tr("Fix all (demo)", "صلّح الكل (تجربة)") : tr("Bring errors back", "رجّع الأخطاء") }}
        </GuiButton>
        <GuiButton class="ms-auto" :disabled="errors.length > 0">
          {{ errors.length
            ? tr(`Fix ${errors.length} first`, `صلّح ${fmtNum(errors.length, lang)} الأول`)
            : tr("Save order", "احفظ الطلب") }}
        </GuiButton>
      </div>
    </div>
  </GuiRoot>
</template>
