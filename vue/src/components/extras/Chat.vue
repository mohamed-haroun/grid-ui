<script lang="ts">
export interface ChatMessage { id: string; from: "me" | "them"; text: string; time?: string; name?: string }
</script>
<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { CheckCheck, SendHorizonal } from "lucide-vue-next";
import GuiRoot from "../primitives/GuiRoot.vue";
import GuiAvatar from "../primitives/GuiAvatar.vue";
import { uid, useLang, type GuiCommonProps } from "../../lib/utils";
const props = withDefaults(
  defineProps<GuiCommonProps & {
    title: string; subtitle?: string; quickReplies?: string[]; typing?: boolean;
  }>(),
  { quickReplies: () => [] },
);
/** v-model = messages. Sending appends locally and emits `send`. */
const model = defineModel<ChatMessage[]>({ default: () => [] });
const emit = defineEmits<{ send: [text: string] }>();
const { lang, tr } = useLang(props);
const draft = ref("");
const scroller = ref<HTMLElement | null>(null);
const nearBottom = ref(true);
function onScroll() {
  const el = scroller.value;
  if (el) nearBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
}
watch([() => model.value.length, () => props.typing], async () => {
  await nextTick();
  const el = scroller.value;
  if (!el || !nearBottom.value) return; // don't yank readers of history
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
});
function send(text = draft.value) {
  const clean = text.trim();
  if (!clean) return;
  model.value = [...model.value, {
    id: uid(), from: "me", text: clean,
    time: new Intl.DateTimeFormat(lang.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { hour: "numeric", minute: "2-digit" }).format(new Date()),
  }];
  emit("send", clean);
  draft.value = "";
}
</script>
<template>
  <GuiRoot :lang="lang" :dir="dir">
    <div class="gui-card flex flex-col overflow-hidden">
      <header class="flex items-center gap-3 border-b px-4 py-3" style="border-color: var(--gui-line)">
        <GuiAvatar :name="title" :size="40" />
        <div class="min-w-0 flex-1">
          <h3 class="truncate font-extrabold">{{ title }}</h3>
          <p v-if="subtitle" class="truncate text-[13px] font-semibold gui-muted">{{ subtitle }}</p>
        </div>
        <span class="inline-flex items-center gap-1.5 text-xs font-bold" style="color: var(--gui-success)">
          <span class="gui-dot gui-dot-pulse" style="background: var(--gui-success); color: var(--gui-success)" aria-hidden="true" />
          {{ tr("Online", "متصل") }}
        </span>
      </header>
      <div ref="scroller" class="gui-scroll grid max-h-96 gap-2.5 overflow-y-auto p-4" role="log"
        aria-live="polite" aria-relevant="additions" :aria-label="title" @scroll="onScroll">
        <p v-if="!model.length && !typing" class="py-8 text-center text-sm font-semibold gui-muted">
          {{ tr("No messages yet — say hello.", "لسه مفيش رسائل — ابدأ الكلام.") }}
        </p>
        <div v-for="m in model" :key="m.id"
          :class="['flex', m.from === 'me' ? 'justify-end' : 'justify-start']">
          <div class="max-w-[88%] px-3.5 py-2.5 text-sm leading-[1.75] sm:max-w-[78%]"
            :style="m.from === 'me'
              ? { background: 'var(--gui-brand)', color: 'var(--gui-brand-ink)', borderRadius: 'min(var(--radius-lg),18px)', borderEndEndRadius: '.35rem' }
              : { background: 'var(--gui-surface-2)', border: '1px solid var(--gui-line)', borderRadius: 'min(var(--radius-lg),18px)', borderEndStartRadius: '.35rem' }">
            <p v-if="m.name && m.from === 'them'" class="mb-0.5 text-[13px] font-extrabold" style="color: var(--gui-brand-strong)">{{ m.name }}</p>
            <p dir="auto" class="break-words">{{ m.text }}</p>
            <p v-if="m.time" class="mt-1 flex items-center justify-end gap-1 text-xs font-semibold opacity-80">
              <span class="gui-num">{{ m.time }}</span>
              <CheckCheck v-if="m.from === 'me'" :size="13" aria-hidden="true" />
            </p>
          </div>
        </div>
        <div v-if="typing" class="flex justify-start" role="status" :aria-label="tr('Typing…', 'بيكتب…')">
          <div class="flex gap-1 rounded-2xl px-3.5 py-3" style="background: var(--gui-surface-2); border: 1px solid var(--gui-line)">
            <span v-for="i in 3" :key="i" class="gui-dot gui-typing-dot" style="background: var(--gui-muted); color: var(--gui-muted)" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div v-if="quickReplies.length" class="gui-nav-scroll flex gap-1.5 px-4 pb-2">
        <button v-for="q in quickReplies" :key="q" type="button" class="gui-chip min-h-11 flex-none" @click="send(q)">{{ q }}</button>
      </div>
      <form class="flex items-center gap-2 border-t p-3" style="border-color: var(--gui-line)" @submit.prevent="send()">
        <input v-model="draft" class="gui-input min-w-0 flex-1" style="font-size: 1rem; border-radius: 14px" :placeholder="tr('Type a message…', 'اكتب رسالة…')"
          :aria-label="tr('Message', 'الرسالة')" />
        <button type="submit" class="gui-btn gui-btn-primary min-h-11 flex-none" :disabled="!draft.trim()"
          :aria-label="tr('Send', 'ابعت')">
          <SendHorizonal :size="16" aria-hidden="true" class="rtl:-scale-x-100" />
          <span class="hidden sm:inline">{{ tr("Send", "ابعت") }}</span>
        </button>
      </form>
    </div>
  </GuiRoot>
</template>
