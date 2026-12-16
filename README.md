# GridUI

**Connected back-office blocks for React — copy-in like shadcn/ui, Arabic RTL built in.**

Most admin UI kits treat Arabic as an afterthought: flipped icons, broken
numbers, phone fields that scramble in RTL. GridUI is Arabic-first and
English-complete. Every block ships with both languages, logical CSS
properties, `Intl` number/money formatting (`ar-EG`), and bidi-safe phone
display — and because you copy the source into your project, you own it,
restyle it, and never wait on a library release.

> بلوكات لوحات تحكم جاهزة لـ React، بتتنسخ في مشروعك زي shadcn، والعربي
> RTL مدمج فيها من الأساس — مش ترجمة على السطح. انسخ الكود، امتلكه،
> وغيّر هويته بمتغيرات CSS.

## Quick start — one command

```bash
npx gridui init                 # theme CSS (5 themes) + config + blocks folder
npx gridui add resource-table   # one free block (+ its dependencies)
npx gridui add table-suite      # six specialised tables: orders/employees/products/finance/editable/tree
npx gridui add all              # every FREE block; Pro previews skipped + listed
npx gridui add pages            # Pro: locked preview — source is NOT in the free package
npx gridui list                 # see the catalog, Free / Pro locked labelled
npx gridui info pages           # details before you copy
```

Blocks land in `src/components/gridui/` (override with `--dir <path>`,
overwrite with `--force`). Then:

```bash
npm i lucide-react              # the only runtime dependency
```

`gridui init` writes the theme variables to `gridui.css` in the blocks
folder (plus `gridui.config.json`); import that file once, set
`dir="rtl"` for Arabic, and pass the locale prop — `lang="ar"` on core
blocks, `locale="ar"` on extras/pages. That's the whole setup; there is no
GridUI runtime package to keep updated.

Prefer the shadcn CLI? The registry is shadcn-compatible:

```bash
npx shadcn@latest add https://gridui.example.com/registry/resource-table.json
```

(`gridui.example.com` is a placeholder until the public domain is
registered — see *Honest limits*.)

## Catalog

`npx gridui list` is always the source of truth; `public/registry.json` and
`public/llms.txt` are generated from the same source.

### Core blocks — 21 total: 17 free (MIT) + 4 Pro (locked publicly)

Plus `primitives`, the shared foundation every core block depends on
(free, MIT, copied automatically as a dependency — not counted as a block).
Every card in the demo catalog, every `gridui list` line and every registry
item carries the same Free / Pro locked label. Pro items are metadata-only in the free registry: no source, no install command.

| Block | What it does |
| --- | --- |
| `primitives` | Buttons, cards, fields, loading/empty/error states, formatting helpers |
| `resource-table` | Connected sortable/selectable data table wired for real rows |
| `table-suite` | Six distinct tables, one demo page each: orders, employees, products with generated image tiles, finance ledger, inline-editable price list, and collapsible tree — each with tolerant Arabic search, filters, sorting, selection/bulk actions, loading/empty/error states, keyboard support, Arabic RTL/English LTR and mobile cards or safe scrolling |
| `filter-bar` | Search + filter chips that compose with the table |
| `saved-views` | Named filter/sort presets per user |
| `bulk-actions` | Selection toolbar with confirm-before-destroy |
| `row-drawer` | Detail/edit drawer that opens from a table row |
| `resource-form` | Create/edit form with sections and inline errors |
| `async-select` | Search-as-you-type select over your API |
| `date-range` | RTL-safe date-range picker with presets |
| `money-field` | Currency input with locale formatting |
| `phone-field` | Egyptian phone input, bidi-safe display |
| `error-summary` | Form-level error list that jumps to fields |
| `confirm-action` | Destructive-action confirmation with typed guard |
| `status-badge` | Order/approval status pills in both languages |
| `approval-card` | One decision: approve, reject with reason, undo |
| `activity-timeline` | Who did what, when — audit-friendly |
| `export-menu` | Export current view to CSV/Excel |

The 4 Pro core blocks (locked previews in the public demo; source ships only through a separate licensed Pro distribution, never in the free package):

| Block | What it does |
| --- | --- |
| `approval-queue` | The queue those cards live in |
| `permission-gate` | Hide/disable UI by role (server still enforces) |
| `import-wizard` | CSV/Excel import with column mapping and preview |
| `settings-billing` | Plan, invoices and payment method settings |

### Extras — free, MIT

Fifteen interactive blocks in one file (`npx gridui add extras`), each with
variants where variants matter:

- **StatCard** — `plain` / `gradient` / `compact`, delta chip, sparkline
- **Chart** — `bar` / `line` / `donut`, pure SVG, hover values, no chart lib
- **Calendar** — month grid, event dots, today jump, min/max
- **Tabs** — `pills` / `underline` / `boxed`, arrow-key navigation, badges
- **Accordion** — single or multi-open, smooth height
- **Avatar / AvatarStack** — deterministic colors, `+N` overflow
- **ProgressRing / ProgressBar** — animated, screen-reader values
- **Stepper** — horizontal or vertical, done/current/todo
- **Toasts** — `useToast()` hook + viewport, action button (undo!), auto-dismiss
- **Kanban** — drag & drop **and** move buttons for touch/keyboard, inline add
- **Chat** — bubbles, typing indicator, quick replies
- **CommandPalette** — Ctrl/⌘+K, grouped, full keyboard control
- **Pricing** — monthly/yearly toggle, featured plan
- **EmptyState** — `inbox` / `search` / `error` / `success` presets
- **Skeleton** — `lines` / `card` / `table` / `stat` shimmer placeholders

### Pages — Pro (locked)

Six complete, realistic screens composed from the blocks above
(locked preview in the public demo; source is not in the free package). Demo data
is fictional Egyptian commerce. Each page accepts optional data props that
seed its internal state — `DashboardPage` (`stats`, `latestOrders`,
`topProducts`), `OrdersPage` (`initialOrders`, `onStatusChange`),
`InvoicePage` (`initialLines`, `customerName`, `invoiceNumber`,
`initialDiscountPct`, `vatRate`, `onPaidChange`), `LoginPage`
(`brandName`, `onLogin`), `SettingsPage` (`initialProfile`, `onSave`) and
`ApprovalsPage` (`initialQueue`, `onDecision`). They are starting points,
not API clients: fetching, auth and persistence stay yours, and edits live
in local state until you wire the callbacks to your backend.

- **DashboardPage** — gradient stat cards, week/month sales chart, channel
  donut, latest orders, top products, team presence
- **OrdersPage** — search, status filters with counts, bulk ship, row
  actions (mark paid → ship → delivered), live totals
- **InvoicePage** — editable quantities, discount slider, 14% VAT, print,
  paid stamp
- **LoginPage** — validation, show/hide password, remember me, success state
- **SettingsPage** — profile / notifications / billing / security tabs,
  switches, save toasts
- **ApprovalsPage** — refunds, discounts, expenses, leave; reject requires a
  reason; undo from the toast

## Vue version

Every free block also ships as Vue 3 + TypeScript in `vue/` — same Arabic
RTL/English, same themes (three Figma designs + warm/dark), `v-model` + slots API, its own demo and
tests. The six specialised tables are one Vue `TableSuite` component with
`kind="orders|employees|products|finance|editable|tree"` and six demo pages.
Pro blocks/pages are not ported to Vue yet. See
`vue/README.md`. Not published to npm yet; consume from source or a local
build.

## Interactive docs

The React demo is split into pages with direct hash links: `#/` (home),
`#/catalog`, `#/components/<id>` (one page per component: live preview,
copyable install command and usage example, props table, variants that
update the example, Free/Pro status), `#/pages` (full Pro pages),
`#/themes`, `#/docs` (setup + component index) and `#/pricing` (Free vs
Pro — Pro has no announced price and nothing is sold yet). Search (⌘K)
jumps straight to a component page; legacy hashes (`#docs/<id>`,
`#catalog`, `#theme-gallery`, `#setup`) redirect to the new pages. Docs
and catalog load lazily; the initial bundle is split into
vendor/catalog/docs chunks.

## Themes & rebranding

Base design: **Husnul Fajri Suhadi's Design System** (86 components, 700+ variants, 23 templates, 7 brands, Rounded/Sharp/Pill, Manrope — CC BY 4.0), with Karoon for RTL rules and Counter for warm calm; other kits surveyed (Plus UI, Paubha, Obra shadcn, Dashboard UI Kit, Strata, Pulse, UnnamedUI) were weaker, narrower or dated. Three Figma designs applied as structurally different themes — geometry,
density, borders, type and component treatment, not just a colour swap —
plus the original warm/dark. Set `data-theme` on `<html>`:

| Theme | Source design (CC BY 4.0) | What is structurally different |
| --- | --- | --- |
| `figma-kit` (default) | Design System — Free UI Kit by Husnul Fajri Suhadi | Border-first, flat (no gradients/shadows), Manrope, squared chips/tags. The demo shell itself follows this base: compact hero with a real dashboard preview, 4pt spacing, one type scale, full hover/focus states. Its signature Figma modes are real and switchable in the demo: **7 brand colours** (`data-brand="blue\|indigo\|violet\|green\|teal\|orange\|rose"`) × **3 corner shapes** (`data-shape="rounded\|sharp\|pill"`), persisted like the theme. |
| `figma-karoon` | Karoon RTL UI Kit by interfacelogic Studio | RTL-native, not flipped: Noto Sans Arabic/Inter, deep WCAG-AA blue on a blue-tinted ground, compact 8px radius, denser controls, strong 1.5–2px borders and focus rings, filled checkbox/radio/pagination/badges, blue table headers, and email/phone fields that stay LTR inside RTL forms. |
| `figma-counter` | Counter e-commerce admin by DjectStudio | Warm calm neutrals with an **ink primary** and one orange accent used sparingly (underline, focus, progress — never painting the headline/buttons orange), Mona/Hubot Sans, Geist Mono numerals for stats/money, soft large 20–28px cards, pill buttons/chips, shop-dashboard feel. |
| `warm` | Warm paper, deep emerald, gold — the original GridUI identity | |
| `dark` | Warm dark, emerald glow | |

The same three designs apply to the React demo, the Vue demo, the copied
blocks (`primitives` CSS) and the CSS written by `gridui init`.

**Honest limit:** Figma files do not publish their token values publicly, so
colours/radii/density are faithful reconstructions from each file's published
modes, fonts and description (and Counter's public live preview) — not copied
assets, and not claimed as the files' exact variables or literal token
extraction. Manrope/Mona Sans have no Arabic glyphs, so Arabic text falls
back to IBM Plex Sans Arabic in `figma-kit`/`figma-counter`; `figma-karoon`
uses Noto Sans Arabic natively.

Rebrand without touching component code — override the CSS variables:

```css
:root {
  --paper: #faf7f2;  --surface: #fffdf9;  --ink: #14201c;
  --muted: #5c6b64;  --line: rgb(20 32 28 / .1);
  --primary: #0b5d4e; --primary-ink: #fff;
  --action: #f97316; --gold: #d9a441;
}
```

Extras and pages read `--gui-*` variables first (`--gui-bg`, `--gui-surface`,
`--gui-ink`, `--gui-muted`, `--gui-brand`, `--gui-brand-ink`, `--gui-accent`,
`--gui-line`, `--gui-danger`, `--gui-success`, `--gui-radius`), fall back to
the core variables above so they follow the active theme automatically, and
finally to built-in defaults — a copied block looks right even before you
import any CSS.

## RTL & Arabic

- Set `dir="rtl"` on a parent and pass `lang="ar"` (core) / `locale="ar"`
  (extras, pages). Layout uses logical properties (`ms/me/ps/pe/start/end`)
  throughout — no mirrored hacks.
- Numbers and money go through `Intl.NumberFormat("ar-EG")`; dates through
  `Intl.DateTimeFormat`. Phone numbers render LTR inside RTL text.
- Copy is written in natural Egyptian Arabic for product UI, not literal
  translation. Swap the strings if your audience prefers MSA — they're all
  in the copied source.
- Keyboard and screen-reader basics are included (tabs, palette, switches,
  progress values, live regions), and `prefers-reduced-motion` is respected.

## Free vs Pro

One split, stated the same way in this README, the demo catalog badges,
`gridui list`, the registry and `llms.txt`:

- **Free (MIT, see `LICENSE`):** 17 core blocks + the `primitives`
  foundation + all 15 `extras` components. Use them commercially, modify
  them, ship them. Attribution appreciated, not required.
- **Pro (locked):** 4 core blocks (`approval-queue`, `permission-gate`,
  `import-wizard`, `settings-billing`) + the 6 `pages`. They are a
  future paid tier — **nothing is sold yet**, no price or checkout exists
  (any numbers in the pricing demo card are illustrative design
  placeholders, not an offer). Pro source is **not in the free package at
  all**: not in the registry (metadata only), not in the CLI, not in the
  public demo bundle, and `gridui add <pro-block>` refuses even with `--pro`.
  A leak guard in the registry builder fails the build if Pro code ever
  appears in free outputs. Licensed Pro distribution (private ZIP /
  authenticated registry) and terms come before any sale.
- **Local test mode (owner only):** if a private, gitignored
  `src/local-pro/` overlay is present on the owner's machine, the React
  demo opens all 4 Pro blocks and 6 Pro pages and labels them
  **“Free for testing”**. That overlay is not in this repository, the free
  ZIP, npm package, registry or CLI; a public clone remains locked. Local
  testing does not relicense Pro as MIT or publish its source.

## For AI agents

`public/llms.txt` explains installation and every block to coding agents,
and `public/registry.json` (+ `public/registry/<name>.json`) is a
shadcn-compatible registry with full source per block. Regenerate both after
editing blocks:

```bash
node scripts/build-registry.mjs
```

Block metadata lives in an `@gridui` header comment at the top of each file
(name, title, Arabic title, description, tier, dependencies, categories);
files without it get sensible derived metadata.

## Design foundation & licence

Three designs applied from free Figma templates, all licensed **CC BY 4.0**:

- **Design System — Free UI Kit for Web & Mobile** by **Husnul Fajri Suhadi** —
  https://www.figma.com/community/file/1704093626547562553/design-system-free-ui-kit-for-web-mobile-variables-light-dark-7-brands
- **Karoon: RTL UI Kit** by **interfacelogic Studio** (karoon.pro) —
  https://www.figma.com/community/file/1698394041960849933/karoon-rtl-ui-kit-for-persian-arabic-and-english
- **Counter · E-commerce Admin Dashboard UI Kit (Free Version)** by **DjectStudio** —
  https://www.figma.com/community/file/1710744946809543447/counter-e-commerce-admin-dashboard-ui-kit-free-version

No unlicensed assets are copied. Icons: [Lucide](https://lucide.dev) (ISC). Free blocks (17 core + primitives + extras): MIT — see `LICENSE`.
Pro blocks (4 core + pages): locked, source excluded from the free package and from that licence
(see above).

## Honest limits

- **Not published yet.** The npm name, GitHub repo, domain, and trademark
  are not verified; `npx gridui` and the shadcn registry URL work from this
  repo / a placeholder domain until launch. The CLI itself is real and
  copies real code today.
- **Demo data is fictional.** Pages show invented orders, customers, and
  invoices. Wire your API through props and callbacks; don't ship the demo
  data as if it were yours.
- **UI only where it matters.** Approval/permission components render
  decisions — always enforce authorization and money movement on your
  server.
- **Pro has no price or checkout yet.** Don't build a business plan on it
  until terms are published.
- Charts are intentionally dependency-free SVG — great for dashboards, not a
  replacement for a full charting library (zoom, huge series, annotations).
- React blocks require React 18+ and Tailwind CSS 4. A Vue 3 port of every free block lives in `vue/` (see below); no Angular port yet.

## Develop

```bash
npm install
npm run dev                        # live demo: catalog, themes, EN/AR
node scripts/build-registry.mjs    # regenerate registry.json + llms.txt
npx vitest run tests/gridui.test.tsx --environment jsdom   # extras/pages/registry/CLI tests
npm run build                      # production build
```
