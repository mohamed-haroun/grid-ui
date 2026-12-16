<script setup lang="ts">
import { computed, ref } from "vue";
import GuiRoot from "./primitives/GuiRoot.vue";
import { ChevronDown } from "lucide-vue-next";
import GuiDropdown from "./primitives/GuiDropdown.vue";
import GuiMenuItem from "./primitives/GuiMenuItem.vue";
import StatusBadge from "./StatusBadge.vue";
import { useLang, STATUS_META, type GuiCommonProps, type StatusKey } from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & { options?: StatusKey[]; variant?: "dot" | "soft" | "solid"; disabled?: boolean }>(),
  { variant: "soft" },
);
const model = defineModel<StatusKey>({ default: "pending" });
const emit = defineEmits<{ change: [status: StatusKey] }>();
const { lang, tr } = useLang(props);
const opts = computed(() => props.options ?? (["pending", "processing", "approved", "rejected", "archived"] as StatusKey[]));
const inner = ref(model.value);
const current = computed(() => model.value ?? inner.value);
function pick(s: StatusKey, close: () => void) {
  inner.value = s;
  model.value = s;
  emit("change", s);
  close();
}
</script>
<template>
  <StatusBadge v-if="disabled" :status="current" :lang="lang" :dir="dir" :variant="variant" />
  <GuiRoot v-else :lang="lang" :dir="dir" class="inline-block">
    <GuiDropdown align="start" :label="tr('Change status', 'غيّر الحالة')">
      <template #trigger>
        <button type="button" class="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full ps-1 pe-2 transition-colors hover:bg-[var(--gui-surface-2)]"
          :aria-label="tr(`Status: ${STATUS_META[current].en}. Change status`, `الحالة: ${STATUS_META[current].ar}. غيّر الحالة`)">
          <StatusBadge :status="current" :lang="lang" :variant="variant" />
          <ChevronDown :size="14" aria-hidden="true" class="gui-muted" />
        </button>
      </template>
      <template #default="{ close }">
        <p class="gui-eyebrow px-3 pb-1 pt-2">{{ tr("Change status", "غيّر الحالة") }}</p>
        <GuiMenuItem v-for="s in opts" :key="s" :checked="s === current" @click="pick(s, close)">
          <StatusBadge :status="s" :lang="lang" size="sm" />
        </GuiMenuItem>
      </template>
    </GuiDropdown>
  </GuiRoot>
</template>
