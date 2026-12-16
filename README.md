# GridUI

**The back-office UI system that starts where your product actually lives:
Arabic RTL, real workflows, code you own.**

Most component kits give you a button and wish you luck. GridUI gives you
the connected pieces a back office is really made of — a data table wired
to filters, saved views, bulk actions and a row drawer; an approval queue
with undo; an import wizard that maps columns and reports bad rows;
complete dashboard, orders, invoice, login, settings and approvals
screens — every piece in Arabic (RTL) and English (LTR), installed by
copying its source into your project with GridUI's own CLI. No runtime
package to keep updated, no other tool's registry or CLI in the loop, no
waiting on a library release to fix a label. You copy it, you own it, you
rebrand it with CSS variables. Everything is MIT.

> GridUI نظام واجهات لوحات تحكم بيبدأ من اللي منتجك محتاجه فعلًا: عربي
> RTL من الأساس، وبلوكات شغل حقيقية متوصلة ببعض — جدول بفلاتر وإجراءات
> جماعية ودرج تفاصيل، قائمة اعتمادات بتراجع، معالج استيراد، وصفحات
> كاملة. الكود بيتنسخ في مشروعك بأداة GridUI نفسها ويبقى بتاعك،
> وكل حاجة مرخّصة MIT.

**Home:** https://github.com/mohamed-haroun/grid-ui
**Status, honestly:** the first npm release (`gridui` + `gridui-vue`) is
prepared and lands after the current page fixes are verified; no custom
domain yet. Until it lands, install from a clone (below) — the CLI is
plain Node and copies real code now. The roadmap and the order of work
live in [PLAN.md](PLAN.md).

## Install — React

Requirements: React 18+, Tailwind CSS 4, and `lucide-react` (the one npm
dependency the blocks use).

```bash
npx gridui init            # theme CSS (6 themes) + config + blocks folder
npx gridui list            # the catalog, grouped
npx gridui info pages      # details, dependencies, exports
npx gridui add resource-table filter-bar
npx gridui add table-suite # six specialised tables
npx gridui add all         # everything, MIT
npm i lucide-react
```

Prefer a pinned CLI? `npm i -D gridui`, then `npx gridui …` uses your
local copy. From a clone it is the same commands with
`node ../grid-ui/bin/gridui.mjs` instead of `npx gridui`.

Blocks land in `src/components/gridui/` (override with `--dir <path>`,
overwrite with `--force`; your existing files are kept by default).
Dependencies are resolved for you: add `approval-queue` and its
`approval-card`, `status-badge` and foundation files arrive with it, in
order. Then import the theme once and set direction:

```tsx
import "./components/gridui/gridui.css"; // written by gridui init
// <html data-theme="pure" dir="rtl" lang="ar">
```

```tsx
import { ResourceTable } from "./components/gridui/resource-table";
import { Button } from "./components/gridui/primitives";

export function Orders() {
  return (
    <section dir="rtl">
      <ResourceTable lang="ar" title="الطلبات" rows={orders} columns={columns}
        onRowClick={(row) => openDrawer(row)} />
      <Button variant="primary">طلب جديد</Button>
    </section>
  );
}
```

Core blocks take `lang="ar" | "en"`; extras and pages take
`locale="ar" | "en"`. Numbers and money go through
`Intl.NumberFormat("ar-EG")`, dates through `Intl.DateTimeFormat`, and
phone numbers stay bidi-safe LTR inside RTL text.

## Install — Vue 3

The Vue port lives in [`vue/`](vue/README.md): same blocks, same themes,
idiomatic `v-model` + slots, published as a normal library package:

```bash
npm i gridui-vue
```

```ts
import "gridui-vue/styles.css";
import { ResourceTable, PhoneField } from "gridui-vue";
```

Details, the Vue catalog and its current limits: [vue/README.md](vue/README.md).

## What's inside

`gridui list` is always the source of truth; the demo catalog, the
registry and this README are generated from the same block files.

### Foundation — الأساسيات

The layer everything else stands on, copied automatically as a dependency
whenever a block needs it:

| Item | What it is |
| --- | --- |
| `primitives` | Design tokens (`--gui-*` bridged to the theme variables), Button/IconButton, Card, Field/Input/Textarea/Select, Checkbox, Switch, Avatar/AvatarStack, ProgressBar, Spinner, Dropdown/Menu, Modal, Drawer, ToastStack + `useToasts()`, SegmentedControl, loading/empty/error states, `Intl` formatting, CSV and Egyptian-phone helpers |
| `ui-primitives` | The everyday building blocks: Badge, Alert, Label, Separator, RadioGroup, Slider, Toggle/ToggleGroup, Breadcrumb, Pagination, Tooltip, Popover, Collapsible, Table primitives, AspectRatio, ScrollArea, InputOTP, Carousel. Keyboard, focus and ARIA handled, controlled and uncontrolled where it matters. The CLI and registry discover it from its file automatically and pull it in as a dependency of every block that imports it |

### Blocks — البلوكات

Connected workflow pieces, each usable on its own with demo data at zero
props and wireable to your API through props and callbacks:

| Block | What it does |
| --- | --- |
| `resource-table` | Sortable/selectable data table: search, status chips with counts, column picker, CSV export, pagination, row actions, `connected`/`compact`/`cards`, loading/empty/error |
| `filter-bar` | Faceted filters with counts, amount slider, date presets, removable active pills |
| `saved-views` | Named filter/sort presets: create, rename, duplicate, pin, delete with undo |
| `bulk-actions` | Selection toolbar: assign/tag/export/archive/delete with progress, confirm-before-delete, undo toasts |
| `row-drawer` | Detail/edit drawer from a table row: status, payment, delivery, line items, activity |
| `resource-form` | Create/edit form (`single`/`two-column`/`steps`) composing async select, money, phone and error summary, with a live summary |
| `async-select` | Debounced server search over your fetcher, keyboard navigation, match highlighting, multi-select, create-new |
| `date-range` | Presets plus a two-month range calendar with hover preview, day count, min/max |
| `money-field` | Currency picker (EGP/SAR/AED/KWD/USD), steppers, quick amounts, VAT shortcut, amount in Arabic words |
| `phone-field` | Egyptian phone input: normalises +20/0020/0 and Arabic-Indic digits, detects the carrier, validates, WhatsApp/call/copy actions |
| `error-summary` | Grouped, clickable form errors that scroll to, focus and flash the field |
| `confirm-action` | Destructive-action confirmation: consequences, type-to-confirm, reason capture, async state |
| `status-badge` | Status pills in both languages, tones, dot/soft/solid, click-to-change select |
| `approval-card` | One decision: diff view, attachments, live SLA countdown, approve / reject with reason / request changes, undo |
| `approval-queue` | The queue those cards live in, with J/K/A/R keyboard flow |
| `permission-gate` | Hide/disable UI by role (your server still enforces) |
| `import-wizard` | CSV/Excel import: real parsing, auto column mapping, per-row validation, error report, progress |
| `settings-billing` | Plan, invoices and payment-method settings |
| `activity-timeline` | Who did what, when — day-grouped audit trail with kind filters and a note composer |
| `export-menu` | CSV/Excel/JSON/print downloads with scope and column selection, Arabic UTF-8 headers |

### Suites & pages — مجموعات وصفحات كاملة

| Item | What it is |
| --- | --- |
| `table-suite` | Six specialised tables, each its own component: orders, employees, products with generated image tiles, finance ledger, inline-editable price list, collapsible tree — tolerant Arabic search, filters, sorting, selection/bulk actions, states, keyboard support, mobile cards or safe scrolling |
| `app-suite` | Nine independent app blocks: RegisterForm, LoginForm, MultiStepForm, UploadForm, PaymentForm, SettingsForm, DashboardOverview, ReportsOverview, SettingsOverview — real local interaction (validation, password strength, wizard steps, drag-and-drop upload, card formatting + Luhn, dirty tracking, period/search/filter, sortable report table with real CSV export, danger zone) |
| `extras` | Fifteen interactive components: StatCard (plain/gradient/compact, sparkline), Chart (bar/line/donut, pure SVG), Calendar, Tabs, Accordion, Avatar/AvatarStack, ProgressRing/ProgressBar, Stepper, Toasts (`useToast()` + viewport, undo action), Kanban (drag & drop and move buttons), Chat, CommandPalette (Ctrl/⌘+K), Pricing (monthly/yearly toggle for your own plans), EmptyState presets, Skeleton placeholders |
| `pages` | Six complete screens composed from the blocks: DashboardPage, OrdersPage, InvoicePage (editable lines, discount, 14% VAT, print, paid stamp), LoginPage, SettingsPage, ApprovalsPage. Each accepts optional data props that seed its state; fetching, auth and persistence stay yours |

## Recipes — start from a job, not a component

- **Orders back office:** `gridui add resource-table filter-bar saved-views bulk-actions row-drawer export-menu`
  — search, filter, select, ship in bulk, open a row, export the view.
- **Approvals inbox:** `gridui add approval-queue` — queue, cards, status
  badges and foundation arrive together; wire `onDecision` to your API.
- **Bring a spreadsheet in:** `gridui add import-wizard` — mapping,
  validation and an error report instead of a support ticket.
- **A whole app shell today:** `gridui add pages app-suite` — dashboard,
  orders, invoice, login, settings, approvals, auth and settings forms,
  then replace the fictional demo data through props.
- **Dashboard widgets:** `gridui add extras` — stat cards, SVG charts,
  kanban, chat and a command palette, themed by the same variables.

## Coming from another component kit

GridUI is a replacement, not an add-on: the foundation layer covers the
everyday controls, and the blocks cover the workflows those controls get
assembled into. A practical mapping (props differ — check `gridui info
<name>` and the demo page for each piece before swapping):

| You had | GridUI |
| --- | --- |
| Button, Input, Textarea, Select, Checkbox, Switch, Label/Field, RadioGroup, Slider, Toggle, Separator | `primitives` (Button, Input, Textarea, Select, Checkbox, Switch, Field) + `ui-primitives` (Label, RadioGroup, Slider, Toggle/ToggleGroup, Separator) |
| Badge, Alert, Breadcrumb, Pagination, Tooltip, Popover, Collapsible, AspectRatio, ScrollArea, InputOTP, Carousel | `ui-primitives`, same names, Arabic RTL and English built in |
| Card | `primitives` Card; metric cards: `extras` StatCard |
| Dialog / AlertDialog | `ui-primitives` Dialog (over `primitives` Modal); destructive confirm: `confirm-action` |
| Sheet / Drawer | `ui-primitives` Sheet / `primitives` Drawer; record detail/edit: `row-drawer` |
| DropdownMenu / Popover | `ui-primitives` DropdownMenu + Popover; lower-level `primitives` Dropdown + MenuItem |
| Toast / Sonner | `primitives` ToastStack + `useToasts()`; `extras` ToastViewport + `useToast()` |
| Tabs, Accordion, Avatar, Progress, Skeleton, Calendar | `extras` Tabs, Accordion, Avatar/AvatarStack, ProgressRing/ProgressBar, Skeleton, Calendar |
| Badge | `ui-primitives` Badge; status-aware pills in both languages: `status-badge` |
| Table + pagination + sorting assembled by hand | `resource-table`, or a ready-made `table-suite` table |
| Form + validation summary assembled by hand | `resource-form` + `error-summary` + `money-field` + `phone-field` + `async-select` |
| Command menu | `extras` CommandPalette |
| Charts from a charting dependency | `extras` Chart (pure SVG; see limits) |

What you stop carrying: a runtime component dependency, a second
registry/CLI to install pieces, and RTL fixes layered on top of a
LTR-first kit. What stays yours: data fetching, auth, authorization and
money movement on the server.

## Themes & rebranding

Six themes, set with `data-theme` on `<html>`. The default is
«الأبيض النقي» (pure white). Three more apply Figma designs (CC BY 4.0)
as structurally different themes — geometry, density, borders, type and
component treatment, not a colour swap:

| Theme | Source design | Character |
| --- | --- | --- |
| `pure` (default) | «الأبيض النقي» — the GridUI identity | White ground, near-black ink, violet primary, one violet-to-pink gradient touch, soft grey-violet surfaces, 20px cards, pill buttons, generous spacing |
| `figma-kit` | Design System — Free UI Kit by Husnul Fajri Suhadi | Border-first, flat, Manrope, squared chips. Its signature modes are real: 7 brand colours (`data-brand="blue\|indigo\|violet\|green\|teal\|orange\|rose"`) × 3 corner shapes (`data-shape="rounded\|sharp\|pill"`) |
| `figma-karoon` | Karoon RTL UI Kit by interfacelogic Studio | RTL-native, not flipped: Noto Sans Arabic/Inter, deep WCAG-AA blue, compact radius, strong borders and focus rings, filled checkbox/radio/pagination/badges, email/phone stay LTR inside RTL forms |
| `figma-counter` | Counter e-commerce admin by DjectStudio | Warm calm neutrals, ink primary, one orange accent used sparingly, mono numerals, soft large cards, pill buttons |
| `warm` | The original GridUI identity | Warm paper, deep emerald, gold |
| `dark` | Warm dark | Emerald glow on deep green-black |

**Honest limit:** Figma files do not publish their token values, so
colours/radii/density are faithful reconstructions from each file's
published modes, fonts and description (and Counter's public live
preview) — not copied assets, not claimed as exact variables. Manrope and
Mona Sans have no Arabic glyphs, so Arabic falls back to IBM Plex Sans
Arabic in `figma-kit`/`figma-counter`; `figma-karoon` uses Noto Sans
Arabic natively.

Rebrand without touching component code — override the CSS variables:

```css
:root {
  --paper: #faf7f2;  --surface: #fffdf9;  --ink: #14201c;
  --muted: #5c6b64;  --line: rgb(20 32 28 / .1);
  --primary: #0b5d4e; --primary-ink: #fff;
  --action: #f97316; --gold: #d9a441;
}
```

Extras and pages read `--gui-*` variables first (`--gui-bg`,
`--gui-surface`, `--gui-ink`, `--gui-muted`, `--gui-brand`,
`--gui-brand-ink`, `--gui-accent`, `--gui-line`, `--gui-danger`,
`--gui-success`, `--gui-radius`), fall back to the core variables so they
follow the active theme, and finally to built-in defaults — a copied
block looks right even before you import any CSS.

## RTL & Arabic

- Set `dir="rtl"` on a parent and pass `lang="ar"` (core) / `locale="ar"`
  (extras, pages). Layout uses logical properties (`ms/me/ps/pe/start/end`)
  throughout — no mirrored hacks, and Arabic gets its own line-height and
  letter-spacing rules so joined letterforms never break.
- Numbers and money go through `Intl.NumberFormat("ar-EG")`; dates
  through `Intl.DateTimeFormat`. Phone numbers render LTR inside RTL text.
- Copy is written in natural Egyptian Arabic for product UI, not literal
  translation. Prefer MSA? The strings are all in the copied source.
- Keyboard and screen-reader basics are included (tabs, palette,
  switches, progress values, live regions), and `prefers-reduced-motion`
  is respected.

## Interactive docs

The React demo is split into pages with direct hash links: `#/` (home),
`#/catalog`, `#/components/<id>` (live preview, install command, usage
example, props, variants), `#/pages`, `#/themes`, `#/docs` and
`#/license`. Search (⌘K) jumps to a component page. Run it with
`npm install && npm run dev` in this repo.

## Registry format — `gridui-registry/1`

GridUI's own format, generated from the block files; a descriptive
identifier, not a hosted schema URL, and not tied to any other tool's
CLI. `public/registry.json` is the index; `public/registry/<name>.json`
holds one item with its full source; `public/llms.txt` explains the whole
catalog to coding agents.

- Index fields: `$schema`, `format`, `formatVersion`, `name`, `title`,
  `license`, `homepage`, `repository`, `version`, `install`, `note`,
  `items[]`.
- Item fields: `$schema`, `name`, `kind` (`foundation|block|suite`),
  `type`, `title`, `titleAr`, `description`, `categories`, `variants`,
  `license`, `install`, `dependencies` (npm), `registryDependencies`
  (other GridUI items, resolved recursively), `exports`, and `files[]`
  with `path`, `type`, `target`, `content`.
- To install without the CLI: write each `files[].content` to its
  `files[].target`, install `dependencies`, repeat for
  `registryDependencies`. Unknown fields should be ignored.
- Block metadata lives in an `@gridui` header comment at the top of each
  file; dependencies are the union of that header and the actual imports,
  so a new foundation file joins every importing block's install set
  automatically.

Regenerate after editing blocks (or validate without writing):

```bash
node scripts/build-registry.mjs           # registry.json + registry/*.json + llms.txt
node scripts/build-registry.mjs --check   # validate only, write nothing
```

## Licence — MIT

Everything is MIT (see [LICENSE](LICENSE)): foundation, blocks, suites
and complete pages, in React and in the Vue port. Use it commercially,
modify it, ship it. Attribution appreciated, not required.

Design foundation, credited under CC BY 4.0:

- **Design System — Free UI Kit for Web & Mobile** by **Husnul Fajri Suhadi** —
  https://www.figma.com/community/file/1704093626547562553/design-system-free-ui-kit-for-web-mobile-variables-light-dark-7-brands
- **Karoon: RTL UI Kit** by **interfacelogic Studio** (karoon.pro) —
  https://www.figma.com/community/file/1698394041960849933/karoon-rtl-ui-kit-for-persian-arabic-and-english
- **Counter · E-commerce Admin Dashboard UI Kit** by **DjectStudio** —
  https://www.figma.com/community/file/1710744946809543447/counter-e-commerce-admin-dashboard-ui-kit-free-version

No unlicensed assets are copied. Icons: [Lucide](https://lucide.dev) (ISC).

## Honest limits

- **First npm release pending final verification.** Packages `gridui`
  (React CLI) and `gridui-vue` (Vue 3) are prepared; no custom domain and
  trademark not verified yet. The CLI, registry and blocks are real and
  usable now from a clone.
- **Demo data is fictional.** Pages and blocks show invented orders,
  customers and invoices so you can judge the UI; wire your API through
  props and callbacks and never ship the demo data as your own.
- **UI only where it matters.** Approval/permission components render
  decisions — always enforce authorization and money movement on your
  server.
- **Charts are intentionally SVG** with no charting dependency — right
  for dashboards, not a replacement for a full charting library (zoom,
  huge series, annotations).
- **React 18+ and Tailwind CSS 4** are required for the React blocks.
  The Vue 3 port covers the core blocks, extras and suites; the advanced
  blocks (`approval-queue`, `permission-gate`, `import-wizard`,
  `settings-billing`) and the complete pages are React-only for now.
  No Angular port yet.
- **You own the copy — including updates.** Improvements land in this
  repo; re-running `gridui add <name> --force` refreshes a block, and
  your edits to a copied file are yours to keep or merge.

## Develop

```bash
npm install
npm run dev                        # live demo: catalog, themes, EN/AR
npm run registry:check             # validate the registry without writing
npm run registry                   # regenerate registry.json + llms.txt
npm test                           # React tests
npm run test:vue                   # Vue tests
npm run build                      # production build
```

Where this is going, and in what order: [PLAN.md](PLAN.md).
