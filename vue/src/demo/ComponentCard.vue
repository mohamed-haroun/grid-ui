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
    class="group grid h-full content-start gap-2.5 border p-5 transition-transform hover:-translate-y-0.5 xl:p-6"
    style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
    <span class="flex items-center gap-2">
      <span class="gui-tag">{{ lang === "ar" ? cat?.ar : cat?.en }}</span>
      <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="15" aria-hidden="true"
        class="ms-auto opacity-40 transition-opacity group-hover:opacity-100" style="color: var(--primary)" />
    </span>
    <span class="text-base font-bold leading-snug xl:text-[17px]">{{ lang === "ar" ? item.ar : item.en }}</span>
    <code dir="ltr" class="justify-self-start text-start text-[12.5px] gui-muted">{{ item.name }}</code>
    <span class="text-sm leading-relaxed gui-muted xl:text-[15px]">{{ lang === "ar" ? item.descAr : item.descEn }}</span>
  </a>
</template>
