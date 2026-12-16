<script lang="ts">
export interface KanbanCard { id: string; title: string; tag?: string; meta?: string; assignees?: string[] }
export interface KanbanColumn { id: string; title: string; color?: string; cards: KanbanCard[] }
</script>
<script setup lang="ts">
import { ref } from "vue";
import { ChevronLeft, ChevronRight, Plus } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import GuiAvatarStack from "../primitives/GuiAvatarStack.vue";
import { fmtNum, uid, useLang, type GuiCommonProps } from "../../lib/utils";
const props = defineProps<GuiCommonProps>();
/** v-model = columns (drag, move buttons and inline add all emit updates). */
const model = defineModel<KanbanColumn[]>({ required: true });
const emit = defineEmits<{ change: [columns: KanbanColumn[]] }>();
const { lang, tr } = useLang(props);
const dragId = ref<string | null>(null);
const overCol = ref<string | null>(null);
const addingTo = ref<string | null>(null);
const drafts = ref<Record<string, string>>({});
const announcement = ref("");

function commit(cols: KanbanColumn[]) {
  model.value = cols;
  emit("change", cols);
}
function move(cardId: string, toColId: string, toIndex?: number) {
  let card: KanbanCard | undefined;
  const stripped = model.value.map((c) => ({
    ...c,
    cards: c.cards.filter((x) => {
      if (x.id === cardId) { card = x; return false; }
      return true;
    }),
  }));
  if (!card) return;
  commit(stripped.map((c) => {
    if (c.id !== toColId) return c;
    const cards = [...c.cards];
    cards.splice(toIndex ?? cards.length, 0, card!);
    return { ...c, cards };
  }));
}
function moveBy(cardId: string, dir: 1 | -1) {
  const from = model.value.findIndex((c) => c.cards.some((x) => x.id === cardId));
  const to = from + dir;
  if (from < 0 || to < 0 || to >= model.value.length) return;
  const card = model.value[from].cards.find((x) => x.id === cardId);
  move(cardId, model.value[to].id);
  announcement.value = tr(`Moved “${card?.title ?? ""}” to ${model.value[to].title}.`,
    `اتنقلت «${card?.title ?? ""}» لـ${model.value[to].title}.`);
}
function addCard(colId: string) {
  const title = (drafts.value[colId] ?? "").trim();
  if (!title) return;
  commit(model.value.map((c) =>
    c.id === colId ? { ...c, cards: [...c.cards, { id: uid(), title }] } : c));
  drafts.value[colId] = "";
  addingTo.value = null;
  announcement.value = tr(`Added “${title}”.`, `اتضافت «${title}».`);
}
function onDrop(colId: string) {
  if (dragId.value) move(dragId.value, colId);
  dragId.value = null;
  overCol.value = null;
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="gui-scroll gui-kanban flex items-start gap-3 overflow-x-auto pb-2">
      <p role="status" class="sr-only">{{ announcement }}</p>
      <section v-for="(col, ci) in model" :key="col.id"
        class="flex flex-none flex-col rounded-[var(--gui-radius)] border p-3 transition-colors"
        :style="{
          background: overCol === col.id ? 'var(--gui-brand-soft)' : 'var(--gui-surface-2)',
          borderColor: overCol === col.id ? 'var(--gui-brand)' : 'var(--gui-line)',
        }"
        :aria-label="col.title"
        @dragover.prevent="overCol = col.id" @dragleave="overCol = null" @drop.prevent="onDrop(col.id)">
        <header class="mb-3 flex items-center gap-2 px-1">
          <span class="gui-dot" :style="{ background: col.color ?? 'var(--gui-brand)' }" aria-hidden="true" />
          <h3 class="min-w-0 flex-1 truncate text-sm font-extrabold">{{ col.title }}</h3>
          <span class="gui-tag gui-num">{{ fmtNum(col.cards.length, lang) }}</span>
        </header>
        <div class="grid gap-2">
          <article v-for="card in col.cards" :key="card.id" draggable="true"
            class="gui-card cursor-grab p-3.5 transition-shadow hover:shadow-[var(--gui-shadow-lg)] active:cursor-grabbing"
            :style="{ opacity: dragId === card.id ? 0.45 : 1 }"
            @dragstart="dragId = card.id" @dragend="dragId = null; overCol = null">
            <span v-if="card.tag" class="gui-tag mb-2" :style="{ background: `color-mix(in srgb, ${col.color ?? 'var(--gui-brand)'} 14%, transparent)`, color: col.color ?? 'var(--gui-brand-strong)', borderColor: 'transparent' }">{{ card.tag }}</span>
            <p dir="auto" class="break-words text-sm font-bold leading-snug">{{ card.title }}</p>
            <p v-if="card.meta" class="mt-1 break-words text-[13px] font-semibold gui-muted">{{ card.meta }}</p>
            <div class="mt-2.5 flex items-center gap-1">
              <GuiAvatarStack v-if="card.assignees?.length" :names="card.assignees" :size="24" :max="3" />
              <span class="ms-auto flex gap-1">
                <button type="button" class="gui-icon-btn" style="width: 2.75rem; height: 2.75rem"
                  :disabled="ci === 0" :aria-label="tr(`Move “${card.title}” to previous column (${model[ci - 1]?.title ?? ''})`, `انقل «${card.title}» للعمود اللي قبله (${model[ci - 1]?.title ?? ''})`)"
                  @click="moveBy(card.id, -1)">
                  <ChevronLeft :size="16" aria-hidden="true" class="rtl:rotate-180" />
                </button>
                <button type="button" class="gui-icon-btn" style="width: 2.75rem; height: 2.75rem"
                  :disabled="ci === model.length - 1" :aria-label="tr(`Move “${card.title}” to next column (${model[ci + 1]?.title ?? ''})`, `انقل «${card.title}» للعمود اللي بعده (${model[ci + 1]?.title ?? ''})`)"
                  @click="moveBy(card.id, 1)">
                  <ChevronRight :size="16" aria-hidden="true" class="rtl:rotate-180" />
                </button>
              </span>
            </div>
          </article>
          <p v-if="!col.cards.length" class="rounded-xl border border-dashed px-3 py-5 text-center text-[13px] font-bold gui-muted"
            style="border-color: var(--gui-line-strong)">
            {{ tr("Drop cards here", "اسحب كروت هنا") }}
          </p>
        </div>
        <div v-if="addingTo === col.id" class="mt-2 grid gap-2">
          <input v-model="drafts[col.id]" autofocus class="gui-input" style="font-size: 1rem" :placeholder="tr('Card title…', 'عنوان الكارت…')"
            :aria-label="tr('New card title', 'عنوان كارت جديد')"
            @keydown.enter="addCard(col.id)" @keydown.escape="addingTo = null" />
          <div class="flex gap-2">
            <button type="button" class="gui-btn gui-btn-primary gui-btn-sm min-h-11 flex-1" :disabled="!(drafts[col.id] ?? '').trim()" @click="addCard(col.id)">
              {{ tr("Add", "أضف") }}
            </button>
            <button type="button" class="gui-btn gui-btn-ghost gui-btn-sm min-h-11" @click="addingTo = null">
              {{ tr("Cancel", "إلغاء") }}
            </button>
          </div>
        </div>
        <button v-else type="button"
          class="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-extrabold gui-muted transition-colors hover:bg-[var(--gui-surface)]"
          @click="addingTo = col.id">
          <Plus :size="15" aria-hidden="true" />{{ tr("Add card", "كارت جديد") }}
        </button>
      </section>
    </div>
  </GuiRoot>
</template>
