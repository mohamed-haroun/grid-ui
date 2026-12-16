# GridUI for Vue

**Connected back-office blocks for Vue 3 — Arabic RTL built in.**
The free GridUI blocks, ported from the React package
(`../src/registry/gridui/`) to Vue 3 + TypeScript + Tailwind CSS 4.
Every block ships Arabic (default, RTL) and English, logical CSS
properties, `Intl` number/money formatting (`ar-EG`), bidi-safe phone
display, and loading / empty / error states where the React block has them.

> بلوكات لوحات تحكم جاهزة لـ Vue 3، منقولة من نسخة React المجانية —
> والعربي RTL مدمج فيها من الأساس. ١٧ بلوك أساسي (منهم ستة جداول متخصصة) + primitives + ١٥ إضافة،
> كلها مجانية. بلوكات وصفحات Pro مش منقولة لـVue لسه؛ مفتوحة للاختبار المحلي في React بس ومش منشورة على GitHub العام.

![GridUI Vue demo — Arabic RTL](screenshots/demo-ar.png)

## Status

- **Not published to npm yet.** This package lives in the repo at
  `grid-ui-v2/vue/` and is consumed from source / a local build for now.
  The package name `@gridui/vue` is a placeholder until publishing is decided.
- Free blocks only. Pro is open free for **local testing in the React demo
  only**; it is not ported to Vue, not published on public GitHub, and no
  Pro source is included in this folder.

## Quick start (in this repo)

```bash
cd vue
npm install
npm run dev        # demo site (below): pages, search, ar/en, 7 themes
npm test           # vitest + @vue/test-utils (jsdom)
npm run build      # typecheck + demo production build (dist/)
npm run build:lib  # library build + .d.ts (dist-lib/)
```

## Demo site — split into pages

`npm run dev` serves a hash-routed site (no server rewrites; every page is
linkable), Arabic RTL by default with an English LTR toggle, desktop and
mobile navigation, and global search (Ctrl/⌘+K, Arabic or English):

| Route | Page |
| --- | --- |
| `#/` | Home — what GridUI Vue is, live stat cards, the three shelves |
| `#/catalog` | All 61 free component pages, searchable, filterable by category (`?cat=primitives\|core\|extras&q=…`) |
| `#/components/<id>` | One page per component (61): live preview, usage code, prev/next, related |
| `#/themes` | 7 themes + Figma Kit brand/shape modes, applied live |
| `#/docs` | Setup, language/direction, themes, Vue API notes, honest limits |
| `#/pricing` | Free tier vs Pro (React local test; Vue pending) — no Pro price is announced yet |

Legacy section hashes (`#primitives`, `#data`, `#forms`, `#workflow`,
`#extras`) land on the matching catalog category. Page screenshots live in
`screenshots/pages/`.

## Use in your Vue app

```ts
// main.ts
import { createApp } from "vue";
import App from "./App.vue";
import "@gridui/vue/styles.css"; // theme tokens + component classes (Tailwind 4)

createApp(App).mount("#app");
```

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ResourceTable, PhoneField } from "@gridui/vue";
const phone = ref("01001234567");
const selected = ref<Array<string | number>>([]);
</script>

<template>
  <!-- Arabic RTL is the default; pass lang="en" for English LTR -->
  <ResourceTable v-model:selected="selected" />
  <PhoneField v-model="phone" label="رقم الموبايل" />
  <ResourceTable lang="en" variant="cards" />
</template>
```

Or register the main blocks globally: `app.use(GridUiVue)` (default export).
Figma Kit is the default theme. Set `data-theme="figma-kit|figma-karoon|figma-counter|warm|dark"` on `<html>` to switch — the first three apply free Figma designs (CC BY 4.0: Husnul Fajri Suhadi; Karoon by interfacelogic Studio; Counter by DjectStudio) as structurally different themes (geometry/density/borders/type, not a colour swap), identical to the React package: `figma-kit` is border-first flat Manrope with switchable modes `data-brand="blue|indigo|violet|green|teal|orange|rose"` × `data-shape="rounded|sharp|pill"` (the Vue demo shows the switcher and persists it); `figma-karoon` is RTL-native Noto Sans Arabic, deep AA blue, compact, filled controls; `figma-counter` is warm neutrals, ink primary, one sparing orange accent, mono numerals. Figma token values are not public — these are faithful reconstructions, not extracted tokens — for the
ready themes, or override the CSS variables (`--paper`, `--surface`,
`--ink`, `--primary`, `--action`, `--gold`, and the `--gui-*` component
tokens) to rebrand without touching component code.

Requirements: Vue 3.5+, Tailwind CSS 4 (the blocks use utility classes plus
the `gui-*` classes in `styles.css`), `lucide-vue-next` icons.

## Catalog — what's actually in here

### Primitives (foundation, free)

`GuiRoot`, `GuiButton`, `GuiIconButton`, `GuiCard`, `GuiField`, `GuiInput`,
`GuiTextarea`, `GuiSelect`, `GuiCheckbox`, `GuiSwitch`, `GuiAvatar`,
`GuiAvatarStack`, `GuiProgressBar`, `GuiSpinner`, `LoadingState`,
`EmptyState`, `ErrorState`, `AsyncBoundary`, `GuiDropdown`, `GuiMenuItem`,
`GuiModal`, `GuiDrawer`, `ToastStack` (+ `useToasts()` composable),
`SegmentedControl`. Helpers in `src/lib/utils.ts`: `fmtNum`, `fmtMoney`,
`fmtDate`, `relTime`, `toCsv`, `parseCsv`, `download`, Egyptian-phone
helpers, `amountInWordsAr`, `useLang`, `useDebounced`, `useOutsideClose`.

### Core blocks — 17 free (22 demo pages)

| Component | What it does |
| --- | --- |
| `TableSuite` | Six specialised tables via `kind`: orders, employees, products with coloured tiles, finance ledger, inline-editable, tree — search/filters/sorting/selection/bulk actions/states/keyboard, Arabic RTL/English LTR; mobile uses safe in-card horizontal scrolling |
| `ResourceTable` | Search, status chips with counts, sorting, selection, column picker, CSV export, pagination, row actions, `connected`/`compact`/`cards`, loading/empty/error |
| `FilterBar` | `horizontal` / `sidebar` / `chips`; faceted filters with counts, amount slider, date presets, removable active pills |
| `SavedViews` | Named presets: select, create (modal), rename, duplicate, pin, default, delete with undo, dirty-state update |
| `BulkActions` | `floating` / `inline`; assign/tag/export/archive/delete with progress, confirm-before-delete, undo toasts |
| `RowDrawer` | Slide-over: status editing, payment collection, delivery info, line items, activity tab |
| `ResourceForm` | `single` / `two-column` / `steps`; composes AsyncSelect + Money + Phone + ErrorSummary, live summary, success state |
| `AsyncSelect` | Debounced server search (your `fetcher`), keyboard navigation, match highlighting, multi-select, create-new, loading/error/retry |
| `DateRange` (+ `DateRangeSummary`) | Presets + two-month range calendar, hover preview, day count, min/max |
| `MoneyField` | Currency picker (EGP/SAR/AED/KWD/USD), steppers, quick amounts, +14% VAT, Arabic amount-in-words |
| `PhoneField` | Normalises +20/0020/0 and Arabic-Indic digits, detects Vodafone/Etisalat/Orange/WE, validates, WhatsApp/call/copy actions |
| `ErrorSummary` (+ `ErrorSummaryDemo`) | Grouped clickable errors that scroll to, focus and flash the field; success variant |
| `ConfirmAction` | `dialog` / `inline`; consequences, type-to-confirm, reason capture, async busy state |
| `ApprovalCard` | Diff view, attachments, live SLA countdown, approve / reject (reason required) / request changes, undo |
| `ActivityTimeline` | Day-grouped events, kind filters, relative times, note composer, load-more, async states |
| `StatusBadge` / `StatusSelect` / `StatusBadgeShowcase` | 17 statuses, 6 tones, `dot`/`soft`/`solid`, pulse, icons, click-to-change |
| `ExportMenu` | `menu` / `panel`; real CSV/Excel(TSV)/JSON downloads + print, scope and column selection, Arabic UTF-8 headers |

Every block renders realistic demo data with zero props (same fictional
Egyptian-commerce data as React) and accepts controlled props to wire a
real API.

### Extras — 15 free

`StatCard` (plain/gradient/compact, delta, sparkline) · `Chart`
(bar/line/donut, pure SVG, hover values) · `Calendar` (month grid, event
dots, today jump, min/max) · `Tabs` (pills/underline/boxed, arrow keys,
badges) · `Accordion` (single/multi) · `Avatar` / `AvatarStack` ·
`ProgressRing` / `ProgressBar` · `Stepper` (horizontal/vertical) ·
`ToastViewport` + `useToast()` · `Kanban` (drag & drop **and** move
buttons, inline add) · `Chat` (bubbles, typing, quick replies) ·
`CommandPalette` (Ctrl/⌘+K, grouped, keyboard) · `Pricing`
(monthly/yearly, featured plan) · `ExtrasEmptyState`
(inbox/search/error/success) · `Skeleton` (lines/card/table/stat).

## Vue API notes (vs the React props)

Idiomatic Vue instead of callback props:

- Controlled values use **`v-model`** (`v-model:selected`,
  `v-model:activeId`, `v-model:open`, `v-model:currency`,
  `v-model:decision`, …) and emit `update:*` plus semantic events
  (`@row-click`, `@decide`, `@action`, `@choose`, `@send`, …).
- React `trigger` / `children` render props become **slots**
  (`#trigger`, `#tab-<id>`, `#cell-<key>`, `#emptyAction`, `#footer`).
  `ResourceTable` columns can also use `render: (row) => VNode | string`.
- `lang="ar"` is the default everywhere (React extras defaulted to English);
  `locale` is accepted as an alias, `dir` can override direction.
- Toasts: `useToasts()` + `<ToastStack>` for core blocks,
  `useToast()` + `<ToastViewport>` for extras — same split as React.

## Pro — React local test only (not in this Vue package)

The 4 Pro core blocks and 6 Pro pages are open free for local testing in
the React demo through a private gitignored overlay. They are **not**
ported to Vue, not published on public GitHub, and no Pro source is
included here. Planned for a future paid tier:

- Core Pro: `approval-queue`, `permission-gate`, `import-wizard`,
  `settings-billing`
- Pages Pro: Dashboard, Orders, Invoice, Login, Settings, Approvals

Nothing is sold yet; no price or checkout exists.

## Honest limits

- Not published: no npm release, no CLI/registry for Vue yet (the React
  `gridui` CLI does not install Vue blocks). Copy from `src/` or build the
  library locally.
- `lucide-vue-next@0.469` is pinned to match the React icon set; upstream
  now recommends `@lucide/vue` (icon names changed there) — migrating is a
  deliberate follow-up, not done silently.
- Charts are dependency-free SVG, same as React — not a charting library.
- Demo data is fictional. Approval/permission-style UI renders decisions;
  always enforce authorization and money movement on your server.
- Library bundle externalises `vue` and `lucide-vue-next`; your app must
  provide Tailwind 4 so utility classes in the SFCs are generated (import
  `styles.css` after Tailwind, or let it import Tailwind for you as the
  demo does).

## Licence

Free blocks (17 core + primitives + extras): MIT, same as the React free
tier. Design foundation credit as in the root README (Husnul Fajri Suhadi's
free UI kit, CC BY 4.0 — discipline only, no assets copied). Icons: Lucide
(ISC).
