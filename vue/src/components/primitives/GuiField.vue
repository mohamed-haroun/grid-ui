<script setup lang="ts">
import { useId } from "vue";
import { AlertTriangle } from "lucide-vue-next";
defineProps<{ label: string; hint?: string; error?: string; required?: boolean; htmlFor?: string }>();
const msgId = useId();
</script>
<template>
  <div class="grid min-w-0 content-start gap-1.5 [&>*]:min-w-0">
    <label :for="htmlFor" class="text-sm font-bold leading-snug">
      {{ label }}<span v-if="required" style="color: var(--gui-danger)" aria-hidden="true"> *</span>
      <span v-if="required" class="sr-only">(required)</span>
    </label>
    <slot :described-by="error || hint ? msgId : undefined" :invalid="!!error" />
    <p v-if="error" :id="msgId" role="alert" class="flex items-start gap-1.5 text-[13px] font-semibold leading-relaxed" style="color: var(--gui-danger)">
      <AlertTriangle :size="14" aria-hidden="true" class="mt-0.5 flex-none" />{{ error }}
    </p>
    <p v-else-if="hint" :id="msgId" class="text-[13px] leading-relaxed gui-muted">{{ hint }}</p>
  </div>
</template>
