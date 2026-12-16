# GridUI for Vue

**Connected back-office blocks for Vue 3 — Arabic RTL built in, MIT
licensed, no other component kit required.**

The GridUI system ported to Vue 3 + TypeScript + Tailwind CSS 4: a
foundation layer of everyday controls, the connected workflow blocks
(table + filters + saved views + bulk actions + row drawer, approvals,
import, settings), specialised table and app suites, and the extras —
every piece Arabic-first (RTL) with complete English (LTR), logical CSS
properties, `Intl` number/money formatting (`ar-EG`), bidi-safe phone
display, and loading / empty / error states where the block has them.

> بلوكات لوحات تحكم جاهزة لـ Vue 3، والعربي RTL مدمج فيها من الأساس —
> أساسيات وبلوكات شغل ومجموعات جداول وتطبيقات وإضافات، كلها مرخّصة MIT،
> من غير ما تحتاج مكتبة مكونات تانية جنبها.

**Home:** https://github.com/mohamed-haroun/grid-ui (this package lives
in `vue/`). **Status, honestly:** the first npm release as `gridui-vue`
is prepared and lands after the current page fixes are verified; no
custom domain yet. Until it lands, consume it from a clone, from source
or a local build (below). Roadmap: [../PLAN.md](../PLAN.md).

![GridUI Vue demo — Arabic RTL home](screenshots/pages/home-ar-desktop.png)

## Use in your Vue app

```bash
npm i gridui-vue   # Vue 3 library + types; lucide-vue-next comes with it
```

From a clone instead: `cd grid-ui/vue && npm install && npm run build:lib`,
then `npm i ../grid-ui/vue` in your app.

Requirements: Vue 3.5+, Tailwind CSS 4 (blocks use utility classes plus
the `gui-*` classes in `styles.css`).

```ts
// main.ts
import { createApp } from "vue";
import App from "./App.vue";
import "gridui-vue/styles.css"; // theme tokens + component classes

createApp(App).mount("#app");
```

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ResourceTable, PhoneField } from "gridui-vue";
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

Or register the main blocks globally: `app.use(GridUiVue)` (default
export). Prefer owning the source, like the React side? Copy the `.vue`
files you need from `src/components/` (plus `src/lib/utils.ts` and
`src/styles.css`) into your project — MIT either way. There is no Vue
CLI/registry yet; the React `gridui` CLI does not install Vue blocks.

## Themes

`pure` (pure white: #FFFFFF ground, #16161D ink, #5B4BDB violet, a
violet-to-pink gradient for limited touches, 20px cards, pill buttons)
is the default. Set `data-theme` on `<html>` to switch:
`pure`, `figma-kit`, `figma-karoon`, `figma-counter`, `warm`, `dark` (plus
`kit`, `violet` and `ocean` in `styles.css`). The first three apply
Figma designs (CC BY 4.0: Husnul Fajri Suhadi; Karoon by interfacelogic
Studio; Counter by DjectStudio) as structurally different themes —
geometry, density, borders and type, not a colour swap — identical to
the React package: `figma-kit` is border-first flat Manrope with
switchable modes `data-brand="blue|indigo|violet|green|teal|orange|rose"`
× `data-shape="rounded|sharp|pill"`; `figma-karoon` is RTL-native Noto
Sans Arabic, deep AA blue, compact, filled controls; `figma-counter` is
warm neutrals, ink primary, one sparing orange accent, mono numerals.
Figma token values are not public — these are faithful reconstructions,
not extracted tokens. Rebrand by overriding the CSS variables (`--paper`,
`--surface`, `--ink`, `--primary`, `--action`, `--gold`, and the
`--gui-*` component tokens) without touching component code.

## What's inside

### Foundation primitives

Everyday controls, so a Vue app needs no second kit beside GridUI:
`GuiRoot`, `GuiButton`, `GuiIconButton`, `GuiCard`, `GuiField`,
`GuiInput`, `GuiTextarea`, `GuiSelect`, `GuiCheckbox`, `GuiSwitch`,
`GuiAvatar`, `GuiAvatarStack`, `GuiProgressBar`, `GuiSpinner`,
`LoadingState`, `EmptyState`, `ErrorState`, `AsyncBoundary`,
`GuiDropdown`, `GuiMenuItem`, `GuiModal`, `GuiDrawer`, `ToastStack`
(+ `useToasts()`), `SegmentedControl`, `GuiBadge`, `GuiAlert`,
`GuiLabel`, `GuiSeparator`, `GuiRadioGroup`, `GuiSlider`, `GuiToggle`,
`GuiToggleGroup`, `GuiBreadcrumb`, `GuiPagination`, `GuiTooltip`,
`GuiPopover`, `GuiCollapsible`, the `GuiTable` family
(header/body/footer/row/head/cell/caption), `GuiAspectRatio`,
`GuiScrollArea`, `GuiInputOtp`, `GuiCarousel`, and `Dialog`, `Sheet`,
`DropdownMenu`. Helpers in `src/lib/utils.ts`: `fmtNum`, `fmtMoney`,
`fmtDate`, `relTime`, `toCsv`, `parseCsv`, `download`, Egyptian-phone
helpers, `amountInWordsAr`, `useLang`, `useDebounced`, `useOutsideClose`.

### Blocks

| Component | What it does |
| --- | --- |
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
| `StatusBadge` / `StatusSelect` / `StatusBadgeShowcase` | Status system in both languages, tones, `dot`/`soft`/`solid`, pulse, icons, click-to-change |
| `ExportMenu` | `menu` / `panel`; real CSV/Excel(TSV)/JSON downloads + print, scope and column selection, Arabic UTF-8 headers |

### Suites

- `TableSuite` — six specialised tables via
  `kind="orders|employees|products|finance|editable|tree"`: search,
  filters, sorting, selection/bulk actions, states, keyboard support,
  Arabic RTL/English LTR, safe in-card horizontal scrolling on mobile.
- `AppSuite` — the app blocks (auth, forms, dashboard, reports,
  settings) as one component with a `kind` prop.

### Extras

`StatCard` (plain/gradient/compact, delta, sparkline) · `Chart`
(bar/line/donut, pure SVG, hover values) · `Calendar` (month grid,
event dots, today jump, min/max) · `Tabs` (pills/underline/boxed,
arrow keys, badges) · `Accordion` (single/multi) · `Avatar` /
`AvatarStack` · `ProgressRing` / `ProgressBar` · `Stepper`
(horizontal/vertical) · `ToastViewport` + `useToast()` · `Kanban`
(drag & drop **and** move buttons, inline add) · `Chat` (bubbles,
typing, quick replies) · `CommandPalette` (Ctrl/⌘+K, grouped,
keyboard) · `Pricing` (monthly/yearly toggle for your own plans,
featured plan) · `ExtrasEmptyState` (inbox/search/error/success) ·
`Skeleton` (lines/card/table/stat).

Every block renders realistic demo data with zero props (fictional
Egyptian-commerce data, same as React) and accepts controlled props to
wire a real API.

## Vue API notes

Idiomatic Vue instead of callback props:

- Controlled values use **`v-model`** (`v-model:selected`,
  `v-model:activeId`, `v-model:open`, `v-model:currency`,
  `v-model:decision`, …) and emit `update:*` plus semantic events
  (`@row-click`, `@decide`, `@action`, `@choose`, `@send`, …).
- React `trigger` / `children` render props become **slots**
  (`#trigger`, `#tab-<id>`, `#cell-<key>`, `#emptyAction`, `#footer`).
  `ResourceTable` columns can also use `render: (row) => VNode | string`.
- `lang="ar"` is the default everywhere; `locale` is accepted as an
  alias, `dir` can override direction.
- Toasts: `useToasts()` + `<ToastStack>` for core blocks,
  `useToast()` + `<ToastViewport>` for extras — same split as React.

## Demo site

```bash
cd vue
npm install
npm run dev        # hash-routed demo: home, catalog, component pages, themes, docs
npm test           # vitest + @vue/test-utils (jsdom)
npm run build      # typecheck + demo production build (dist/)
npm run build:lib  # library build + .d.ts (dist-lib/)
```

Routes: `#/` home, `#/catalog` (searchable, filterable by category),
`#/components/<id>` (live preview, usage code, prev/next, related),
`#/themes`, `#/docs`, `#/license`. Arabic RTL by default with an English
LTR toggle, desktop and mobile navigation, global search (Ctrl/⌘+K,
Arabic or English). Screenshots live in `screenshots/pages/`.

## Honest limits

- **First npm release pending final verification** as `gridui-vue`; no
  custom domain, and no CLI/registry for Vue yet (the React `gridui` CLI
  does not install Vue blocks).
- **React-only for now:** the advanced blocks (`approval-queue`,
  `permission-gate`, `import-wizard`, `settings-billing`) and the six
  complete pages (Dashboard, Orders, Invoice, Login, Settings,
  Approvals) are MIT with full source in React and not ported to Vue
  yet. Everything listed above is in this package.
- `lucide-vue-next@0.469` is pinned to match the React icon set;
  upstream now recommends `@lucide/vue` (icon names changed there) —
  migrating is a deliberate follow-up, not done silently.
- Charts are pure SVG, same as React — not a charting library.
- Demo data is fictional. Approval/permission-style UI renders
  decisions; always enforce authorization and money movement on your
  server.
- The library bundle externalises `vue` and `lucide-vue-next`; your app
  must provide Tailwind 4 so utility classes in the SFCs are generated
  (import `styles.css` after Tailwind, or let it import Tailwind for
  you as the demo does).

## Licence

All GridUI blocks and pages: MIT, same as the React package (see
[../LICENSE](../LICENSE)). Design foundation credit as in the root
README (Husnul Fajri Suhadi's "Design System — Free UI Kit", Karoon by
interfacelogic Studio, Counter by DjectStudio — CC BY 4.0, no assets
copied). Icons: Lucide (ISC).
