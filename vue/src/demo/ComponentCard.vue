<script setup lang="ts">
import { ArrowLeft, ArrowRight } from "lucide-vue-next";
import type { Lang } from "../index";
import { CATEGORIES, type CatalogItem } from "./catalog";
import { href } from "./router";

const props = defineProps<{ item: CatalogItem; lang: Lang }>();
const cat = CATEGORIES.find((entry) => entry.id === props.item.category);
const tr = (en: string, ar: string) => (props.lang === "ar" ? ar : en);
/** Monogram from the exported name, e.g. ResourceTable -> R. */
const monogram = props.item.name.replace(/^Gui/, "").charAt(0) || "G";
</script>

<template>
  <article data-component-card class="gui-catalog-card group">
    <!-- controlled preview zone: same height on every card -->
    <div class="gui-card-preview" aria-hidden="true">
      <span class="gui-card-monogram">{{ monogram }}</span>
      <code dir="ltr" class="absolute bottom-2.5 start-4 text-[12px] font-semibold gui-muted">{{ item.name }}</code>
    </div>
    <div class="flex flex-1 flex-col gap-1.5 p-5 sm:p-6">
      <span class="flex items-center gap-2 text-[13px] font-bold gui-muted">
        {{ lang === "ar" ? cat?.ar : cat?.en }}
        <span aria-hidden="true">·</span>
        {{ item.variants.length }} {{ tr("variants", "نسخ") }}
        <component :is="lang === 'ar' ? ArrowLeft : ArrowRight" :size="16" aria-hidden="true"
          class="ms-auto opacity-0 transition-opacity group-hover:opacity-100" style="color: var(--primary)" />
      </span>
      <a :href="href.component(item.id)" data-component-link
        class="text-[17px] font-extrabold leading-snug hover:underline">
        {{ lang === "ar" ? item.ar : item.en }}
      </a>
      <p class="line-clamp-2 text-[15px] leading-relaxed gui-muted">
        {{ lang === "ar" ? item.descAr : item.descEn }}
      </p>
      <nav class="gui-card-variants"
        :aria-label="tr(`${item.en} variants`, `نسخ ${item.ar}`)">
        <a v-for="entry in item.variants" :key="entry.id"
          :href="href.component(item.id, entry.id)"
          :data-variant-link="`${item.id}/${entry.id}`">
          {{ tr(entry.en, entry.ar) }}
        </a>
      </nav>
    </div>
  </article>
</template>
