<script setup lang="ts">
import { ArrowLeft, ArrowRight } from "lucide-vue-next";
import type { Lang } from "../index";
import { CATEGORIES, type CatalogItem } from "./catalog";
import { href } from "./router";

const props = defineProps<{ item: CatalogItem; lang: Lang }>();
const cat = CATEGORIES.find((entry) => entry.id === props.item.category);
</script>

<template>
  <a :href="href.component(item.id)"
    class="group grid h-full content-start gap-1.5 border p-5"
    style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
    <span class="flex items-center gap-2 text-[12px] font-bold gui-muted">
      {{ lang === "ar" ? cat?.ar : cat?.en }}
      <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="14" aria-hidden="true"
        class="ms-auto opacity-0 transition-opacity group-hover:opacity-70" style="color: var(--primary)" />
    </span>
    <span class="text-[16px] font-bold leading-snug">{{ lang === "ar" ? item.ar : item.en }}</span>
    <code dir="ltr" class="justify-self-start text-start text-[12px] gui-muted">{{ item.name }}</code>
    <span class="line-clamp-3 text-sm leading-relaxed gui-muted">{{ lang === "ar" ? item.descAr : item.descEn }}</span>
  </a>
</template>
