<script lang="ts">
import type { Component } from "vue";
export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  hint?: string;
  icon?: Component;
  keywords?: string;
  run: () => void;
}
</script>
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { CornerDownLeft, Search } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import { useLang, useOverlay, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & { commands: CommandItem[]; hotkey?: boolean }>(),
  { hotkey: true },
);
/** v-model:open. Ctrl/⌘+K toggles when `hotkey` is on. */
const open = defineModel<boolean>("open", { default: false });
const { lang, tr } = useLang(props);
const query = ref("");
const highlight = ref(0);
const input = ref<HTMLInputElement | null>(null);
const panel = ref<HTMLElement | null>(null);
useOverlay(open, () => (open.value = false), panel, { initialFocus: "input" });

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.commands;
  return props.commands.filter((c) =>
    `${c.label} ${c.group ?? ""} ${c.keywords ?? ""}`.toLowerCase().includes(q));
});
const groups = computed(() => {
  const out: Array<{ name: string; items: Array<{ cmd: CommandItem; index: number }> }> = [];
  filtered.value.forEach((cmd, index) => {
    const name = cmd.group ?? tr("Commands", "أوامر");
    const g = out.find((x) => x.name === name);
    if (g) g.items.push({ cmd, index }); else out.push({ name, items: [{ cmd, index }] });
  });
  return out;
});
watch(open, async (o) => {
  if (o) {
    query.value = "";
    highlight.value = 0;
    await nextTick();
    input.value?.focus();
  }
});
watch(query, () => (highlight.value = 0));
function run(cmd: CommandItem) {
  open.value = false;
  cmd.run();
}
function onKey(e: KeyboardEvent) {
  if (e.key === "ArrowDown") { e.preventDefault(); highlight.value = Math.min(highlight.value + 1, filtered.value.length - 1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); highlight.value = Math.max(highlight.value - 1, 0); }
  else if (e.key === "Home") { e.preventDefault(); highlight.value = 0; }
  else if (e.key === "End") { e.preventDefault(); highlight.value = Math.max(0, filtered.value.length - 1); }
  else if (e.key === "PageDown") { e.preventDefault(); highlight.value = Math.min(highlight.value + 5, filtered.value.length - 1); }
  else if (e.key === "PageUp") { e.preventDefault(); highlight.value = Math.max(highlight.value - 5, 0); }
  if (e.key.startsWith("Arrow") || ["Home", "End", "PageDown", "PageUp"].includes(e.key))
    nextTick(() => document.getElementById(`gui-cmd-${highlight.value}`)?.scrollIntoView({ block: "nearest" }));
  else if (e.key === "Enter" && filtered.value[highlight.value]) { e.preventDefault(); run(filtered.value[highlight.value]); }
  else if (e.key === "Escape") open.value = false;
}
const onHotkey = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    open.value = !open.value;
  }
};
onMounted(() => { if (props.hotkey) document.addEventListener("keydown", onHotkey); });
onBeforeUnmount(() => document.removeEventListener("keydown", onHotkey));
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <span @click="open = true">
      <slot name="trigger">
        <button type="button" class="gui-input flex min-h-11 w-full min-w-0 items-center gap-2 text-start gui-muted" aria-haspopup="dialog" :aria-expanded="open">
          <Search :size="16" aria-hidden="true" />
          <span class="min-w-0 flex-1 truncate">{{ tr("Search or jump to…", "دوّر أو روح لـ…") }}</span>
          <span class="gui-kbd" dir="ltr">Ctrl K</span>
        </button>
      </slot>
    </span>
    <div v-if="open" class="gui-overlay" style="place-items: start center; padding-top: 12dvh"
      @mousedown.self="open = false">
      <div role="dialog" aria-modal="true" :aria-label="tr('Command palette', 'لوحة الأوامر')"
        ref="panel" tabindex="-1" class="gui-modal gui-scroll w-full" style="max-width: 560px">
        <label class="flex items-center gap-2.5 border-b px-4 py-3.5" style="border-color: var(--gui-line)">
          <Search :size="18" aria-hidden="true" style="color: var(--gui-faint)" />
          <input ref="input" v-model="query" class="min-h-11 min-w-0 flex-1 bg-transparent font-semibold outline-none" style="font-size: 1rem"
            :placeholder="tr('Type a command or search…', 'اكتب أمر أو دوّر…')"
            :aria-label="tr('Search commands', 'ابحث في الأوامر')" role="combobox" aria-haspopup="listbox" aria-expanded="true" aria-controls="gui-cmd-list" :aria-activedescendant="`gui-cmd-${highlight}`" @keydown="onKey" />
          <span class="gui-kbd">Esc</span>
        </label>
        <div id="gui-cmd-list" class="max-h-[50dvh] overflow-y-auto p-2" role="listbox" :aria-label="tr('Commands', 'أوامر')">
          <p v-if="!filtered.length" class="break-words px-3 py-8 text-center text-sm font-semibold gui-muted">
            {{ tr(`No commands match “${query}”`, `مفيش أوامر مطابقة لـ«${query}»`) }}
          </p>
          <template v-for="g in groups" :key="g.name">
            <p class="gui-eyebrow px-3 pb-1 pt-2.5">{{ g.name }}</p>
            <button v-for="{ cmd, index } in g.items" :id="`gui-cmd-${index}`" :key="cmd.id" type="button" role="option" tabindex="-1"
              :aria-selected="highlight === index" class="gui-menu-item"
              :data-highlighted="highlight === index || undefined"
              @mouseenter="highlight = index" @click="run(cmd)">
              <component :is="cmd.icon" v-if="cmd.icon" :size="16" aria-hidden="true" style="color: var(--gui-brand)" />
              <span class="min-w-0 flex-1 truncate">{{ cmd.label }}</span>
              <span v-if="cmd.hint" class="flex-none text-[13px] font-semibold gui-faint">{{ cmd.hint }}</span>
              <CornerDownLeft v-if="highlight === index" :size="14" aria-hidden="true" class="gui-faint rtl:-scale-x-100" />
            </button>
          </template>
        </div>
        <footer class="hidden gap-4 border-t px-4 py-2.5 text-xs font-bold gui-muted sm:flex" style="border-color: var(--gui-line)">
          <span><span class="gui-kbd">↑↓</span> {{ tr("move", "تنقّل") }}</span>
          <span><span class="gui-kbd">Enter</span> {{ tr("run", "نفّذ") }}</span>
          <span><span class="gui-kbd">Esc</span> {{ tr("close", "اقفل") }}</span>
        </footer>
      </div>
    </div>
  </GuiRoot>
</template>
