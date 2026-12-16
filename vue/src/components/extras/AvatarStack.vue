<script setup lang="ts">
import { computed } from "vue";
import Avatar from "./Avatar.vue";
import GuiRoot from "../primitives/GuiRoot.vue";
import { fmtNum, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & { names: string[]; max?: number; size?: number }>(),
  { max: 4, size: 36 },
);
const { lang } = useLang(props);
const shown = computed(() => props.names.slice(0, props.max));
const extra = computed(() => props.names.length - shown.value.length);
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir" class="inline-block">
    <span class="inline-flex items-center" role="img" :aria-label="names.join('، ')" :title="names.join('، ')">
      <span v-for="(n, i) in shown" :key="n + i" aria-hidden="true" class="transition-transform hover:-translate-y-1"
        :style="{ marginInlineStart: i ? `${-size * 0.32}px` : 0, zIndex: shown.length - i, position: 'relative' }">
        <Avatar :name="n" :size="size" />
      </span>
      <span v-if="extra > 0" aria-hidden="true" class="gui-avatar gui-num"
        :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.34}px`, marginInlineStart: `${-size * 0.32}px`, background: 'var(--gui-surface-2)', color: 'var(--gui-muted)', border: '1.5px solid var(--gui-line)' }">
        +{{ fmtNum(extra, lang) }}
      </span>
    </span>
  </GuiRoot>
</template>
