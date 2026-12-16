<script setup lang="ts">
import { ChevronRight, Ellipsis } from "lucide-vue-next";
import { useLang, type GuiCommonProps } from "../../lib/utils";
export interface GuiCrumb { label: string; href?: string; current?: boolean }
const props = defineProps<GuiCommonProps & { items: GuiCrumb[]; label?: string }>();
const { dir, tr } = useLang(props);
const isCurrent = (item: GuiCrumb, i: number) => item.current ?? i === props.items.length - 1;
</script>
<template>
  <nav class="gui-breadcrumb" :dir="dir" :aria-label="label ?? tr('Breadcrumb', 'مسار التنقل')">
    <ol>
      <template v-for="(item, i) in items" :key="i">
        <li v-if="i > 0" aria-hidden="true">
          <ChevronRight :size="14" class="gui-crumb-sep" aria-hidden="true" />
        </li>
        <li>
          <span v-if="item.label === '…'" class="inline-flex px-1 gui-muted" aria-hidden="true">
            <Ellipsis :size="16" aria-hidden="true" />
          </span>
          <span v-else-if="isCurrent(item, i)" aria-current="page" class="max-w-48 truncate">{{ item.label }}</span>
          <a v-else :href="item.href ?? '#'" class="max-w-48 truncate">{{ item.label }}</a>
        </li>
      </template>
    </ol>
  </nav>
</template>
