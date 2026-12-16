<script setup lang="ts">
import LoadingState from "./LoadingState.vue";
import EmptyState from "./EmptyState.vue";
import ErrorState from "./ErrorState.vue";
import type { AsyncState, Lang } from "../../lib/utils";
withDefaults(
  defineProps<{ state: AsyncState; lang?: Lang; emptyTitle?: string; emptyHint?: string; retryable?: boolean }>(),
  { lang: "ar" },
);
defineEmits<{ retry: [] }>();
</script>
<template>
  <LoadingState v-if="state === 'loading'" :lang="lang" />
  <ErrorState v-else-if="state === 'error'" :lang="lang" :retryable="retryable" @retry="$emit('retry')" />
  <EmptyState v-else-if="state === 'empty'" :lang="lang" :title="emptyTitle" :hint="emptyHint">
    <template v-if="$slots.emptyAction" #action><slot name="emptyAction" /></template>
  </EmptyState>
  <slot v-else />
</template>
