<script setup lang="ts">
/** Simple semantic table in a keyboard-scrollable region. For search /
 *  sort / selection use ResourceTable or TableSuite instead. */
defineProps<{ label?: string; caption?: string }>();
</script>
<template>
  <div class="gui-table-wrap" tabindex="0" role="region" :aria-label="label ?? caption">
    <table class="gui-table gui-table-simple">
      <caption v-if="caption" class="gui-table-caption">{{ caption }}</caption>
      <slot />
    </table>
  </div>
</template>
