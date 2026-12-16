<script setup lang="ts">
import GuiRoot from "./primitives/GuiRoot.vue";
import StatusBadge from "./StatusBadge.vue";
import StatusSelect from "./StatusSelect.vue";
import { useLang, type GuiCommonProps, type StatusKey } from "../lib/utils";
const props = defineProps<GuiCommonProps>();
const { lang, tr } = useLang(props);
const rows: StatusKey[][] = [
  ["paid", "pending", "overdue", "shipped"],
  ["approved", "in-review", "rejected", "draft"],
  ["active", "partial", "failed", "new"],
];
const variants = ["soft", "solid", "dot"] as const;
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="grid gap-5">
      <div class="grid gap-5 lg:grid-cols-3">
      <div v-for="variant in variants" :key="variant" class="grid gap-2.5">
        <p class="gui-eyebrow">
          {{ variant === "soft" ? tr("Soft pill", "خفيف") : variant === "solid" ? tr("Solid pill", "مملوء") : tr("Dot", "نقطة") }}
        </p>
        <div v-for="(row, i) in rows" :key="i" class="flex flex-wrap items-center gap-2">
          <StatusBadge
            v-for="s in row" :key="s" :status="s" :lang="lang" :variant="variant"
            :pulse="s === 'pending' || s === 'partial'" :icon="variant === 'soft' && i === 0"
          />
        </div>
      </div>
      </div>
      <div class="flex flex-wrap items-center gap-3 border-t pt-4" style="border-color: var(--gui-line)">
        <span class="text-sm font-bold gui-muted">{{ tr("Click to change:", "اضغط للتغيير:") }}</span>
        <StatusSelect :lang="lang" model-value="in-review" />
        <StatusSelect :lang="lang" model-value="paid" variant="solid" :options="['pending', 'partial', 'paid', 'overdue', 'cancelled']" />
      </div>
    </div>
  </GuiRoot>
</template>
