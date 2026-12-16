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
    class="group grid content-start gap-2 border p-4 transition-transform hover:-translate-y-0.5"
    style="border-color: var(--line); border-radius: var(--radius-lg); background: var(--surface)">
    <span class="flex items-center gap-2">
      <span class="gui-tag">{{ lang === "ar" ? cat?.ar : cat?.en }}</span>
      <span class="gui-tag">{{ lang === "ar" ? "مجاني" : "Free" }}</span>
      <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="15" aria-hidden="true"
        class="ms-auto opacity-40 transition-opacity group-hover:opacity-100" style="color: var(--primary)" />
    </span>
    <span class="text-[15px] font-bold leading-snug">{{ lang === "ar" ? item.ar : item.en }}</span>
    <code dir="ltr" class="justify-self-start text-start text-[12px] gui-muted">{{ item.name }}</code>
    <span class="text-[13.5px] leading-relaxed gui-muted">{{ lang === "ar" ? item.descAr : item.descEn }}</span>
  </a>
</template>
