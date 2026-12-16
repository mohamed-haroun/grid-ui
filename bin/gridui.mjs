#!/usr/bin/env node
/**
 * GridUI CLI — copy FREE blocks into your project, shadcn-style. You own the code.
 *
 *   gridui init [--dir <path>] [--force]
 *   gridui list [--json]
 *   gridui info <name>
 *   gridui add <name...> | all [--dir <path>] [--force] [--pro]
 *   gridui --help | --version
 *
 * PRO PROTECTION: this free package contains NO Pro source. Pro blocks
 * (approval-queue, permission-gate, import-wizard, settings-billing,
 * pages) appear in list/info as locked previews (metadata only) and
 * `add <pro>` is refused — including with --pro, which no longer
 * distributes anything; it is accepted only so old commands fail with
 * a clear message instead of "unknown flag". Pro source lives outside
 * the free package and ships with a separate licensed distribution.
 * Even if a Pro file or registry content somehow appeared next to this
 * CLI, the hard-coded PRO_NAMES gate below refuses to read or copy it.
 * `index.ts` is the demo barrel file, not a block, and is never copied.
 *
 * Source resolution (free blocks): src/registry/gridui/*.tsx next to
 * this package, else file contents embedded in public/registry.json.
 * Dependencies are copied recursively. Existing files are kept unless
 * --force is passed.
 */
import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_DIR = "src/components/gridui";
const EXCLUDED = new Set(["index"]);
/** Hard-coded Pro gate: these names are never read or copied by the free CLI. */
const PRO_NAMES = new Set(["approval-queue", "permission-gate", "import-wizard", "settings-billing", "pages"]);
/** Metadata-only fallback so list/info/add-refusal work even without registry.json. */
const PRO_FALLBACK = [
  { name: "approval-queue", title: "Approval queue", description: "Triage queue with urgent tab, bulk approve, progress and J/K/A/R keyboard flow." },
  { name: "import-wizard", title: "Import wizard", description: "Real CSV parsing, auto column mapping, per-row validation, error report and progress." },
  { name: "pages", title: "Pages — dashboard, orders, invoice, login, settings, approvals", description: "Six complete screens composed from GridUI extras: dashboard, orders, invoice, login, settings, approvals." },
  { name: "permission-gate", title: "Permission gate", description: "Role-based gating with blurred lock preview, access requests and a full permission matrix." },
  { name: "settings-billing", title: "Settings & billing", description: "Plans with monthly/yearly pricing, seat maths, usage meters, card form and invoices." },
];
const lockedEntry = (name, title, description, dependencies = ["lucide-react"], registryDependencies = []) => ({
  name, file: `${name}.tsx`, title, tier: "pro", locked: true,
  description, dependencies, registryDependencies,
  // deliberately no `read`: the free CLI holds no Pro source to copy
});

const exists = async (p) => { try { await access(p); return true; } catch { return false; } };

const INIT_CSS = `/* GridUI theme variables — written by \`gridui init\`.
   Three designs applied from free Figma templates (CC BY 4.0):
   figma-kit (Husnul Fajri Suhadi), figma-karoon (interfacelogic Studio),
   figma-counter (DjectStudio). figma-kit is the default (:root);
   set data-theme on <html> to switch, dir="rtl" for Arabic.
   figma-kit modes: data-brand="blue|indigo|violet|green|teal|orange|rose"
   and data-shape="rounded|sharp|pill" on <html>. Token values are faithful
   reconstructions (Figma does not publish them), not extracted tokens. */
:root, [data-theme="figma-kit"] {
  --paper:#f8fafc; --surface:#ffffff; --surface-2:#eef2f7; --ink:#0f172a;
  --muted:#475569; --line:#d7e0ec; --primary:#2563eb; --primary-ink:#fff;
  --primary-soft:#eff6ff; --action:#2563eb; --action-ink:#fff;
  --gold:#2563eb; --gold-soft:#eff6ff; --dot:rgb(37 99 235/.14); --glow:transparent;
  --shadow-card:0 1px 2px rgb(15 23 42/.05); --shadow-lift:0 10px 24px -12px rgb(15 23 42/.18);
  --font-ui:"Manrope","IBM Plex Sans Arabic",system-ui,sans-serif;
  --font-ar-ui:"IBM Plex Sans Arabic","Manrope",system-ui,sans-serif;
  --radius-sm:6px; --radius-md:10px; --radius-lg:12px; --radius-xl:16px; --btn-radius:10px;
  color-scheme:light;
}
[data-theme="figma-karoon"] {
  --paper:#eaf1fb; --surface:#ffffff; --surface-2:#dfeaf9; --ink:#0a1e3c;
  --muted:#3c5578; --line:#aec6e6; --primary:#1e40af; --primary-ink:#fff;
  --primary-soft:#dbeafe; --action:#1e40af; --action-ink:#fff;
  --gold:#92400e; --gold-soft:#fef3c7; --dot:rgb(30 64 175/.12); --glow:transparent;
  --shadow-card:0 1px 2px rgb(10 30 60/.07); --shadow-lift:0 12px 26px -12px rgb(30 64 175/.35);
  --font-ui:"Inter","Noto Sans Arabic",system-ui,sans-serif;
  --font-ar-ui:"Noto Sans Arabic","Inter",system-ui,sans-serif;
  --radius-sm:5px; --radius-md:8px; --radius-lg:10px; --radius-xl:14px; --btn-radius:8px;
  color-scheme:light;
}
[data-theme="figma-counter"] {
  --paper:#f6f2ea; --surface:#fffdf8; --surface-2:#efe8da; --ink:#1c1917;
  --muted:#57534e; --line:#e2d9c8; --primary:#1c1917; --primary-ink:#fffdf8;
  --primary-soft:#ece4d4; --action:#1c1917; --action-ink:#fffdf8;
  --gold:#c2410c; --gold-soft:#fdeadd; --dot:rgb(194 65 12/.10); --glow:rgb(194 65 12/.08);
  --shadow-card:0 1px 2px rgb(28 25 23/.04),0 16px 36px -20px rgb(87 64 35/.28);
  --shadow-lift:0 24px 48px -24px rgb(87 64 35/.35);
  --font-ui:"Mona Sans","Hubot Sans","IBM Plex Sans Arabic",system-ui,sans-serif;
  --font-ar-ui:"IBM Plex Sans Arabic","Mona Sans",system-ui,sans-serif;
  --radius-sm:10px; --radius-md:14px; --radius-lg:20px; --radius-xl:28px; --btn-radius:999px;
  color-scheme:light;
}
[data-theme="warm"] {
  --paper:#faf7f2; --surface:#fffdf9; --surface-2:#f3ede2; --ink:#14201c;
  --muted:#5c6b64; --line:rgb(20 32 28/.1); --primary:#0b5d4e;
  --primary-ink:#fff; --primary-soft:#e1efe8; --action:#f97316;
  --action-ink:#fff; --gold:#d9a441; --gold-soft:#f7ecd4; color-scheme:light;
}
[data-theme="dark"] {
  --paper:#0d1411; --surface:#151f1a; --surface-2:#1c2922; --ink:#edf3ef;
  --muted:#9db3a8; --line:rgb(237 243 239/.11); --primary:#2fbf9b;
  --primary-ink:#06231b; --primary-soft:#173a30; --action:#f97316;
  --action-ink:#fff; --gold:#e3b45c; --gold-soft:#33290f; color-scheme:dark;
}
:root {
  --gui-bg:var(--paper); --gui-surface:var(--surface); --gui-ink:var(--ink);
  --gui-muted:var(--muted); --gui-brand:var(--primary);
  --gui-brand-ink:var(--primary-ink); --gui-accent:var(--gold);
  --gui-line:var(--line); --gui-radius:var(--radius-lg,1.25rem);
  --gui-btn-radius:var(--btn-radius,999px);
  font-family:var(--font-ar-ui,"IBM Plex Sans Arabic"),var(--font-ui,"Inter"),system-ui,sans-serif;
}

/* ============================================================
   Figma designs — STRUCTURAL differentiation (not a colour swap)
   Each design keeps its own geometry, density, borders, type and
   component treatment. Values are faithful reconstructions from
   each file's published modes/fonts/description (and Counter's
   public live preview); Figma token values are not public, so
   nothing here claims literal token extraction. CC BY 4.0,
   credited in README/footer.
   - figma-kit: border-first, flat, Manrope; its signature modes
     are real: data-brand = blue|indigo|violet|green|teal|orange|
     rose (7 brands) and data-shape = rounded|sharp|pill.
   - figma-karoon: RTL-native, Noto Sans Arabic, deep AA blue on a
     blue-tinted ground, compact radius, strong borders/focus,
     filled checkbox/radio/pagination/badge, LTR email/phone.
   - figma-counter: warm calm neutrals, ink primary, ONE orange
     accent used sparingly, soft large cards, mono numerals.
   ============================================================ */
[data-theme="figma-kit"]{--gui-line-strong:#b3c2d6;--gui-brand-strong:#1d4ed8;--gui-faint:#5b6b80;--chip-radius:8px;--gui-ring:0 0 0 3px color-mix(in srgb,var(--primary) 22%,transparent)}
[data-theme="figma-kit"][data-brand="indigo"]{--primary:#4f46e5;--action:#4f46e5;--gold:#4f46e5;--primary-soft:#eef2ff;--gold-soft:#eef2ff;--gui-brand-strong:#4338ca;--dot:rgb(79 70 229/.14)}
[data-theme="figma-kit"][data-brand="violet"]{--primary:#7c3aed;--action:#7c3aed;--gold:#7c3aed;--primary-soft:#f5f3ff;--gold-soft:#f5f3ff;--gui-brand-strong:#6d28d9;--dot:rgb(124 58 237/.14)}
[data-theme="figma-kit"][data-brand="green"]{--primary:#15803d;--action:#15803d;--gold:#15803d;--primary-soft:#f0fdf4;--gold-soft:#f0fdf4;--gui-brand-strong:#166534;--dot:rgb(21 128 61/.14)}
[data-theme="figma-kit"][data-brand="teal"]{--primary:#0f766e;--action:#0f766e;--gold:#0f766e;--primary-soft:#f0fdfa;--gold-soft:#f0fdfa;--gui-brand-strong:#115e59;--dot:rgb(15 118 110/.14)}
[data-theme="figma-kit"][data-brand="orange"]{--primary:#c2410c;--action:#c2410c;--gold:#c2410c;--primary-soft:#fff7ed;--gold-soft:#fff7ed;--gui-brand-strong:#9a3412;--dot:rgb(194 65 12/.14)}
[data-theme="figma-kit"][data-brand="rose"]{--primary:#be123c;--action:#be123c;--gold:#be123c;--primary-soft:#fff1f2;--gold-soft:#fff1f2;--gui-brand-strong:#9f1239;--dot:rgb(190 18 60/.14)}
[data-theme="figma-kit"][data-shape="sharp"]{--radius-sm:2px;--radius-md:3px;--radius-lg:4px;--radius-xl:6px;--btn-radius:3px;--chip-radius:3px}
[data-theme="figma-kit"][data-shape="pill"]{--radius-sm:999px;--radius-md:999px;--radius-lg:18px;--radius-xl:24px;--btn-radius:999px;--chip-radius:999px}
[data-theme="figma-karoon"]{--gui-line-strong:#7ea3d4;--gui-brand-strong:#1e3a8a;--gui-faint:#4a648c;--chip-radius:6px;--gui-ring:0 0 0 3px rgb(30 64 175/.28)}
[data-theme="figma-counter"]{--gui-line-strong:#cfc2a8;--gui-brand-strong:#292524;--gui-faint:#78716c;--chip-radius:999px;--gui-ring:0 0 0 3px rgb(194 65 12/.22)}

/* Type + density */
[data-theme="figma-kit"] .gui-root{font-size:.9375rem;line-height:1.55}
[data-theme="figma-karoon"] .gui-root{font-size:.9rem;line-height:1.65}
[data-theme="figma-counter"] .gui-root{font-size:.95rem;line-height:1.6}
html[lang="en"][data-theme="figma-kit"] h1,html[lang="en"][data-theme="figma-kit"] h2{letter-spacing:-.025em}
html[lang="en"][data-theme="figma-counter"] h1,html[lang="en"][data-theme="figma-counter"] h2{letter-spacing:-.015em}
[data-theme="figma-counter"] .gui-num,[data-theme="figma-counter"] .gui-stat-value{font-family:"Geist Mono","JetBrains Mono",ui-monospace,SFMono-Regular,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.02em}

/* Buttons: kit flat border-first · karoon filled compact · counter ink pill */
[data-theme="figma-kit"] .gui-btn{box-shadow:none;border-width:1px}
[data-theme="figma-kit"] .gui-btn-primary,[data-theme="figma-kit"] .gui-btn-accent{background:var(--primary)}
[data-theme="figma-kit"] .gui-btn-primary:hover:not(:disabled),[data-theme="figma-kit"] .gui-btn-accent:hover:not(:disabled){background:var(--gui-brand-strong)}
[data-theme="figma-kit"] .gui-btn-ghost{border-color:var(--gui-line-strong)}
[data-theme="figma-karoon"] .gui-btn{border-width:1.5px;padding:.5rem .95rem;box-shadow:none}
[data-theme="figma-karoon"] .gui-btn-primary,[data-theme="figma-karoon"] .gui-btn-accent{background:var(--primary);border-color:var(--gui-brand-strong)}
[data-theme="figma-karoon"] .gui-btn-ghost{border-color:var(--gui-line-strong);color:var(--gui-brand-strong)}
[data-theme="figma-karoon"] .gui-btn-soft{background:var(--primary-soft);border-color:#b9cfee;color:var(--gui-brand-strong)}
[data-theme="figma-counter"] .gui-btn{box-shadow:none;padding:.6rem 1.2rem}
[data-theme="figma-counter"] .gui-btn-primary,[data-theme="figma-counter"] .gui-btn-accent{background:var(--ink);color:#fffdf8}
[data-theme="figma-counter"] .gui-btn-primary:hover:not(:disabled),[data-theme="figma-counter"] .gui-btn-accent:hover:not(:disabled){background:#292524}
[data-theme="figma-counter"] .gui-btn-ghost{border-color:var(--gui-line-strong);background:var(--surface)}
[data-theme="figma-counter"] .gui-btn-soft{background:var(--primary-soft);color:var(--ink)}

/* Cards / insets / menus / modals */
[data-theme="figma-kit"] .gui-card,[data-theme="figma-kit"] .gui-menu,[data-theme="figma-kit"] .gui-modal{box-shadow:none;border-color:var(--line)}
[data-theme="figma-kit"] .gui-inset{background:var(--surface);border-color:var(--line)}
[data-theme="figma-karoon"] .gui-card{border:1.5px solid #c3d5ef;box-shadow:0 1px 2px rgb(10 30 60/.06)}
[data-theme="figma-karoon"] .gui-inset{background:#f2f7fe;border-color:#c3d5ef}
[data-theme="figma-karoon"] .gui-menu,[data-theme="figma-karoon"] .gui-modal{border:1.5px solid #c3d5ef;border-radius:12px}
[data-theme="figma-counter"] .gui-card{border-color:var(--line);border-radius:20px;box-shadow:0 1px 2px rgb(28 25 23/.04),0 18px 38px -24px rgb(87 64 35/.35)}
[data-theme="figma-counter"] .gui-inset{background:var(--surface-2);border-color:transparent;border-radius:14px}
[data-theme="figma-counter"] .gui-menu{border-radius:16px}
[data-theme="figma-counter"] .gui-modal{border-radius:24px}

/* Fields: karoon stronger + denser, email/phone stay LTR inside RTL */
[data-theme="figma-kit"] .gui-input{border-width:1px;border-color:var(--gui-line-strong);background:var(--surface)}
[data-theme="figma-karoon"] .gui-input{border-width:1.5px;border-color:#93b2dc;padding:.5rem .8rem;background:#fff}
[data-theme="figma-karoon"] .gui-input:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgb(30 64 175/.25)}
[data-theme="figma-counter"] .gui-input{border-color:var(--gui-line-strong);background:#fffdf8;border-radius:14px;padding:.65rem .95rem}
[data-theme="figma-counter"] .gui-input:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgb(194 65 12/.18)}
[dir="rtl"] input[type="email"],[dir="rtl"] input[type="tel"],[dir="rtl"] input[type="url"]{direction:ltr;text-align:left;unicode-bidi:isolate}
[data-theme="figma-karoon"] :focus-visible{outline:3px solid rgb(30 64 175/.55);outline-offset:2px}
[data-theme="figma-counter"] :focus-visible{outline:2px solid var(--gold);outline-offset:2px}

/* Chips / tags / badges: kit squared outline · karoon filled · counter sand pill */
[data-theme="figma-kit"] .gui-chip{border-radius:var(--chip-radius);border-width:1px;box-shadow:none}
[data-theme="figma-kit"] .gui-chip[data-active="true"]{background:var(--primary);box-shadow:none}
[data-theme="figma-kit"] .gui-tag,[data-theme="figma-kit"] .gui-badge{border-radius:var(--chip-radius)}
[data-theme="figma-karoon"] .gui-chip{border-radius:6px;border-width:1.5px;border-color:#93b2dc;color:var(--gui-brand-strong);background:#fff;padding:.38rem .75rem}
[data-theme="figma-karoon"] .gui-chip[data-active="true"]{background:var(--primary);border-color:var(--gui-brand-strong);color:#fff;box-shadow:none}
[data-theme="figma-karoon"] .gui-tag{background:var(--primary-soft);border:1.5px solid #93b2dc;color:var(--gui-brand-strong);border-radius:6px}
[data-theme="figma-karoon"] .gui-badge{border-radius:6px;box-shadow:inset 0 0 0 1.5px rgb(30 64 175/.35)}
[data-theme="figma-counter"] .gui-chip{border-radius:999px;border-color:var(--gui-line-strong);background:var(--surface);color:var(--ink)}
[data-theme="figma-counter"] .gui-chip[data-active="true"]{background:var(--ink);color:#fffdf8;box-shadow:none}
[data-theme="figma-counter"] .gui-tag{background:var(--surface-2);border-color:transparent;color:var(--ink)}
[data-theme="figma-counter"] .gui-badge{border-radius:999px}

/* Checkbox / radio / switch: karoon filled and unmistakable */
[data-theme="figma-kit"] .gui-check{border-radius:min(var(--chip-radius),6px);border-width:1.5px}
[data-theme="figma-karoon"] .gui-check{width:1.35rem;height:1.35rem;border:2px solid #5b84c4;border-radius:5px;background:#fff}
[data-theme="figma-karoon"] .gui-check:checked,[data-theme="figma-karoon"] .gui-check:indeterminate{background:var(--primary);border-color:var(--gui-brand-strong)}
[data-theme="figma-karoon"] .gui-check:checked::after{width:.72rem;height:.72rem}
[data-theme="figma-counter"] .gui-check{border-radius:6px;border-color:var(--gui-line-strong)}
[data-theme="figma-counter"] .gui-check:checked{background:var(--ink);border-color:var(--ink)}
.gui-check[type="radio"]{border-radius:50%}
.gui-check[type="radio"]:checked::after{clip-path:none;width:.55rem;height:.55rem;border-radius:50%}
[data-theme="figma-karoon"] .gui-check[type="radio"]:checked{background:#fff;border-color:var(--primary)}
[data-theme="figma-karoon"] .gui-check[type="radio"]:checked::after{background:var(--primary);width:.65rem;height:.65rem}
[data-theme="figma-counter"] .gui-switch[aria-checked="true"],[data-theme="figma-counter"] .gui-switch[data-checked="true"]{background:var(--ink)}
[data-theme="figma-kit"] .gui-progress>i,[data-theme="figma-karoon"] .gui-progress>i{background:var(--primary)}
[data-theme="figma-counter"] .gui-progress>i{background:var(--gold)}

/* Tables + pagination */
[data-theme="figma-kit"] .gui-table th{background:var(--surface-2);border-bottom:1px solid var(--gui-line-strong);font-size:.7rem}
[data-theme="figma-kit"] .gui-table td{padding:.7rem .9rem}
[data-theme="figma-karoon"] .gui-table th{background:var(--primary-soft);color:var(--gui-brand-strong);border-bottom:2px solid #93b2dc;padding:.55rem .8rem}
[data-theme="figma-karoon"] .gui-table td{padding:.55rem .8rem;border-bottom-color:#d7e4f5}
[data-theme="figma-karoon"] .gui-table tbody tr:hover{background:#eef4fd}
[data-theme="figma-counter"] .gui-table th{background:transparent;color:var(--muted);border-bottom:1px solid var(--gui-line-strong)}
[data-theme="figma-counter"] .gui-table td{padding:.85rem .95rem}
[data-theme="figma-counter"] .gui-table tbody tr:hover{background:#faf5ea}
.gui-page-btn{min-width:2.75rem;min-height:2.75rem}
[data-theme="figma-kit"] .gui-page-btn{border-radius:var(--chip-radius);border:1px solid var(--line);background:var(--surface)}
[data-theme="figma-kit"] .gui-page-btn[aria-current="page"]{border-color:var(--primary)}
[data-theme="figma-karoon"] .gui-page-btn{border-radius:6px;border:1.5px solid #93b2dc;background:#fff;color:var(--gui-brand-strong)}
[data-theme="figma-karoon"] .gui-page-btn[aria-current="page"]{background:var(--primary);border-color:var(--gui-brand-strong);color:#fff;box-shadow:0 0 0 2px #fff,0 0 0 4px rgb(30 64 175/.45)}
[data-theme="figma-counter"] .gui-page-btn{border-radius:999px;border:1px solid var(--gui-line-strong);background:var(--surface)}
[data-theme="figma-counter"] .gui-page-btn[aria-current="page"]{background:var(--ink);color:#fffdf8;border-color:var(--ink)}

/* Demo shell: each design gets its own hero, not a recolour */
[data-theme="figma-kit"] .gui-shell-header{background:color-mix(in srgb,var(--surface) 92%,transparent);border-bottom:1px solid var(--gui-line-strong);backdrop-filter:none}
[data-theme="figma-kit"] .gui-hero{background-color:var(--surface);background-image:linear-gradient(color-mix(in srgb,var(--line) 55%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--line) 55%,transparent) 1px,transparent 1px);background-size:56px 56px;border-bottom:1px solid var(--line)}
[data-theme="figma-kit"] .gui-hero-badge{border:1.5px solid var(--gui-line-strong);background:var(--surface);color:var(--ink);border-radius:var(--chip-radius)}
[data-theme="figma-kit"] .gui-hero-accent{color:var(--primary);box-shadow:inset 0 -.16em 0 var(--primary-soft)}
[data-theme="figma-kit"] .gui-hero-cta{box-shadow:none;border-radius:var(--btn-radius)}
[data-theme="figma-kit"] .gui-hero-preview{border:1.5px solid var(--gui-line-strong);border-radius:var(--radius-xl);box-shadow:none}
[data-theme="figma-kit"] .gui-preview-tile{background:var(--surface);border:1px solid var(--line);border-radius:min(var(--radius-md),16px)}
[data-theme="figma-kit"] .gui-catalog-card{border-radius:var(--radius-lg);box-shadow:none}
[data-theme="figma-karoon"] .gui-shell-header{background:#fff;border-bottom:2px solid #aec6e6;backdrop-filter:none}
[data-theme="figma-karoon"] .gui-hero{background:linear-gradient(180deg,#cfe1f8 0%,#eaf1fb 72%);border-bottom:2px solid #aec6e6}
[data-theme="figma-karoon"] .gui-hero-badge{background:var(--primary);border:1.5px solid var(--gui-brand-strong);color:#fff;border-radius:6px}
[data-theme="figma-karoon"] .gui-hero-badge svg{color:#fff}
[data-theme="figma-karoon"] .gui-hero-accent{color:var(--primary);box-shadow:inset 0 -.22em 0 #bfd6f6}
[data-theme="figma-karoon"] .gui-hero-cta{border-radius:8px;border:1.5px solid var(--gui-brand-strong);box-shadow:0 8px 18px -10px rgb(30 64 175/.65)}
[data-theme="figma-karoon"] .gui-hero-preview{border:1.5px solid #93b2dc;border-top:5px solid var(--primary);border-radius:14px;box-shadow:0 14px 30px -18px rgb(30 64 175/.45)}
[data-theme="figma-karoon"] .gui-preview-tile{background:#eef4fd;border:1.5px solid #c3d5ef;border-radius:8px}
[data-theme="figma-karoon"] .gui-catalog-card{border:1.5px solid #c3d5ef;border-radius:12px;box-shadow:none}
[data-theme="figma-counter"] .gui-shell-header{background:color-mix(in srgb,var(--paper) 88%,transparent);border-bottom:1px solid var(--line)}
[data-theme="figma-counter"] .gui-hero{background:radial-gradient(720px 360px at 85% -10%,rgb(194 65 12/.09),transparent 65%),var(--paper)}
[data-theme="figma-counter"] .gui-hero-badge{background:var(--surface-2);border:1px solid var(--gui-line-strong);color:var(--ink);border-radius:999px}
[data-theme="figma-counter"] .gui-hero-badge svg{color:var(--gold)}
[data-theme="figma-counter"] .gui-hero-accent{color:var(--ink);text-decoration:underline;text-decoration-color:var(--gold);text-decoration-thickness:.09em;text-underline-offset:.14em}
[data-theme="figma-counter"] .gui-hero-cta{background:var(--ink);color:#fffdf8;border-radius:999px;box-shadow:none}
[data-theme="figma-counter"] .gui-hero-preview{border:1px solid var(--line);border-radius:28px;box-shadow:0 24px 48px -24px rgb(87 64 35/.35)}
[data-theme="figma-counter"] .gui-preview-tile{background:var(--surface-2);border:1px solid transparent;border-radius:16px}
[data-theme="figma-counter"] .gui-catalog-card{border-radius:24px}
[data-theme^="figma-"] .gui-hero-dots{display:none}
.gui-kit-bar{border-bottom:1px solid var(--line);background:var(--surface)}
.gui-kit-bar button{min-height:2.75rem}
@media (prefers-reduced-motion:reduce){.gui-kit-bar *{transition:none!important}}

/* ============================================================
   Arabic typography & spacing (all themes, React + Vue)
   Arabic needs taller line boxes than Latin: ascenders,
   descenders and diacritics clip at Latin leading (1.2-1.55),
   and letter-spacing breaks joined letterforms.
   ============================================================ */
html[lang="ar"] body{line-height:1.8}
html[dir="rtl"] body,html[dir="rtl"] h1,html[dir="rtl"] h2,html[dir="rtl"] h3,
html[dir="rtl"] h4,html[dir="rtl"] p,html[dir="rtl"] li,html[dir="rtl"] button,
html[dir="rtl"] input,html[dir="rtl"] select,html[dir="rtl"] textarea,
html[dir="rtl"] label,html[dir="rtl"] td,html[dir="rtl"] th,html[dir="rtl"] span,
html[dir="rtl"] a,html[dir="rtl"] small{letter-spacing:0}
[dir="rtl"] h1,[dir="rtl"] h2,[dir="rtl"] h3,[dir="rtl"] h4{line-height:1.42;text-wrap:balance}
html[lang="ar"] .gui-hero-title{line-height:1.34;padding-block:.06em}
[dir="rtl"] p,[dir="rtl"] li{text-wrap:pretty}
[dir="rtl"] .gui-root{line-height:1.78}
[dir="rtl"] .gui-btn{line-height:1.55;padding-block:.62rem}
[dir="rtl"] .gui-btn-sm{padding-block:.48rem}
[dir="rtl"] .gui-btn-lg{padding-block:.8rem}
[dir="rtl"] .gui-chip{line-height:1.55;padding-block:.5rem}
[dir="rtl"] .gui-tag,[dir="rtl"] .gui-badge{line-height:1.55;padding-block:.3rem}
[dir="rtl"] .gui-input{line-height:1.7;padding-block:.68rem}
[dir="rtl"] textarea.gui-input{line-height:1.85}
[dir="rtl"] .gui-table th{line-height:1.6;padding:.82rem .95rem}
[dir="rtl"] .gui-table td{line-height:1.7;padding:.92rem .95rem}
[dir="rtl"] .gui-menu-item{line-height:1.65;padding-block:.65rem}
[dir="rtl"] .gui-eyebrow{line-height:1.7}
[dir="rtl"] label{line-height:1.65}
[dir="rtl"] .gui-page-btn{line-height:1.55;padding-block:.45rem}
[dir="rtl"] .gui-stat-value{line-height:1.3}
@media (max-width:640px){
  html[lang="ar"] .gui-hero-title{line-height:1.42}
  [dir="rtl"] .gui-table td{padding:.82rem .8rem}
}
`;

async function loadCatalog() {
  const srcDir = path.join(packageRoot, "src/registry/gridui");
  const registryJson = path.join(packageRoot, "public/registry.json");
  let meta = new Map();
  if (await exists(registryJson)) {
    try {
      const index = JSON.parse(await readFile(registryJson, "utf8"));
      meta = new Map((index.items ?? [])
        .filter((item) => !EXCLUDED.has(item.name))
        .map((item) => [item.name, item]));
    } catch { /* metadata is optional; source files are the truth */ }
  }
  const blocks = new Map();
  if (await exists(srcDir)) {
    for (const file of (await readdir(srcDir)).filter((f) => /\.tsx?$/.test(f)).sort()) {
      const name = file.replace(/\.tsx?$/, "");
      // Never read a Pro file, even if one leaked into the free tree.
      if (EXCLUDED.has(name) || PRO_NAMES.has(name)) continue;
      blocks.set(name, {
        name, file,
        title: meta.get(name)?.title ?? name,
        tier: "free", locked: false,
        description: meta.get(name)?.description ?? "",
        dependencies: meta.get(name)?.dependencies ?? ["lucide-react"],
        registryDependencies: (meta.get(name)?.registryDependencies
          ?? deriveSiblingDeps(await readFile(path.join(srcDir, file), "utf8")))
          .filter((dep) => !EXCLUDED.has(dep)),
        read: () => readFile(path.join(srcDir, file), "utf8"),
      });
    }
  }
  for (const [name, item] of meta) {
    if (blocks.has(name) || EXCLUDED.has(name)) continue;
    // Pro = metadata-only locked preview. Any embedded content for a Pro
    // name is ignored on purpose: the free CLI must not distribute it.
    if (PRO_NAMES.has(name) || item.tier === "pro" || item.locked) {
      blocks.set(name, lockedEntry(name, item.title ?? name, item.description ?? "",
        item.dependencies ?? ["lucide-react"],
        (item.registryDependencies ?? []).filter((dep) => !EXCLUDED.has(dep))));
      continue;
    }
    const fileEntry = item.files?.[0];
    if (!fileEntry?.content) continue;
    blocks.set(name, {
      name,
      file: path.basename(fileEntry.path ?? `${name}.tsx`),
      title: item.title ?? name,
      tier: "free", locked: false,
      description: item.description ?? "",
      dependencies: item.dependencies ?? [],
      registryDependencies: (item.registryDependencies ?? []).filter((dep) => !EXCLUDED.has(dep)),
      read: async () => fileEntry.content,
    });
  }
  for (const pro of PRO_FALLBACK) {
    if (!blocks.has(pro.name)) blocks.set(pro.name, lockedEntry(pro.name, pro.title, pro.description));
  }
  return blocks;
}

function deriveSiblingDeps(content) {
  const deps = new Set();
  for (const m of content.matchAll(/from\s+["']\.\/([A-Za-z0-9-]+)["']/g)) {
    if (!EXCLUDED.has(m[1])) deps.add(m[1]);
  }
  return [...deps];
}

function resolveWithDeps(blocks, wanted) {
  const ordered = [];
  const visiting = new Set();
  const visit = (name) => {
    if (ordered.includes(name)) return;
    if (visiting.has(name)) throw new Error(`Circular block dependency involving "${name}"`);
    const block = blocks.get(name);
    if (!block) throw new Error(`Unknown block "${name}". Run: gridui list`);
    visiting.add(name);
    for (const dep of block.registryDependencies) if (blocks.has(dep)) visit(dep);
    visiting.delete(name);
    ordered.push(name);
  };
  wanted.forEach(visit);
  return ordered;
}

const installHint = (block) => `gridui add ${block.name}`; // free blocks only; Pro has no install command
const proLockedMessage = (names) =>
  `${names.join(", ")} ${names.length > 1 ? "are" : "is"} Pro (locked preview) — ` +
  `the source is not included in the free GridUI package, so it cannot be copied here, not even with --pro.\n` +
  `Pro ships with the separate licensed distribution. See the free blocks with: gridui list`;

function printHelp() {
  console.log(`GridUI — connected back-office blocks for React, Arabic RTL built in.

Usage:
  gridui init                          Write theme CSS + config, create the blocks folder
  gridui list [--json]                 List every block (Free / Pro locked preview)
  gridui info <name>                   Show one block's details
  gridui add <name...>                 Copy free block(s) into ./${DEFAULT_DIR}
  gridui add all                       Copy every FREE block (Pro locked previews skipped + listed)
  gridui add <name> --dir <path>       Copy into a different folder
  gridui add <name> --force            Overwrite existing files
  gridui --version

Free blocks are MIT. Pro blocks are locked previews in this free
package: their source is not included and cannot be copied here
(--pro does not unlock anything); Pro ships separately under licence.
After adding: npm i lucide-react, import the GridUI CSS variables
(written by gridui init), set dir="rtl" + lang="ar" for Arabic.`);
}

function parseFlags(rest, { allowPro = false } = {}) {
  let dir = DEFAULT_DIR, force = false, pro = false;
  const names = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--force") force = true;
    else if (rest[i] === "--pro" && allowPro) pro = true;
    else if (rest[i] === "--dir") { dir = rest[++i]; if (!dir) throw new Error("--dir needs a path"); }
    else if (rest[i].startsWith("--")) throw new Error(`Unknown flag "${rest[i]}"`);
    else names.push(rest[i]);
  }
  return { dir, force, pro, names };
}

async function runInit(rest) {
  const { dir, force, names } = parseFlags(rest);
  if (names.length) throw new Error(`gridui init takes no block names (got "${names[0]}"). Try: gridui add ${names[0]}`);
  const targetDir = path.resolve(process.cwd(), dir);
  await mkdir(targetDir, { recursive: true });
  const files = [
    ["gridui.css", INIT_CSS],
    ["gridui.config.json", JSON.stringify({
      $schema: "gridui", version: "0.2.0", dir,
      theme: "figma-kit", themes: ["figma-kit", "figma-karoon", "figma-counter", "warm", "dark"],
      locale: "ar", dirAttr: "rtl",
      brand: "blue", brands: ["blue", "indigo", "violet", "green", "teal", "orange", "rose"],
      shape: "rounded", shapes: ["rounded", "sharp", "pill"],
      note: "Set data-theme + dir on <html> (figma-kit also reads data-brand + data-shape), import gridui.css once, pass lang=\"ar\" (core) / locale=\"ar\" (extras).",
    }, null, 2) + "\n"],
  ];
  let written = 0, kept = 0;
  for (const [file, content] of files) {
    const target = path.join(targetDir, file);
    if (!force && await exists(target)) {
      console.log(`- ${path.relative(process.cwd(), target)} (exists, kept — use --force to overwrite)`);
      kept++; continue;
    }
    await writeFile(target, content);
    console.log(`✓ ${path.relative(process.cwd(), target)}`);
    written++;
  }
  console.log(`\nGridUI initialised (${written} file(s) written${kept ? `, ${kept} kept` : ""}).`);
  console.log("Next steps:");
  console.log("  1. npm i lucide-react");
  console.log(`  2. Import the theme once:  import "./${path.posix.join(dir.replace(/\\/g, "/"), "gridui.css")}";  (adjust the relative path)`);
  console.log('  3. On <html>: data-theme="figma-kit" (figma-kit|figma-karoon|figma-counter|warm|dark), dir="rtl" lang="ar" for Arabic');
  console.log('     figma-kit modes: data-brand="blue|indigo|violet|green|teal|orange|rose", data-shape="rounded|sharp|pill"');
  console.log("  4. Copy your first block:  gridui add resource-table");
}

async function main(argv) {
  const [command, ...rest] = argv;
  if (!command || command === "--help" || command === "-h" || command === "help") return printHelp();
  if (command === "--version" || command === "-v") {
    let version = "0.2.0";
    try { version = JSON.parse(await readFile(path.join(packageRoot, "package.json"), "utf8")).version ?? version; } catch { /* default */ }
    return console.log(version);
  }
  if (command === "init") return runInit(rest);

  const blocks = await loadCatalog();
  if (!blocks.size) throw new Error("No GridUI blocks found (src/registry/gridui and public/registry.json are both missing).");

  if (command === "list") {
    const items = [...blocks.values()].sort((a, b) => a.name.localeCompare(b.name));
    if (rest.includes("--json")) {
      return console.log(JSON.stringify(items.map(({ read, ...restItem }) => restItem), null, 2));
    }
    const free = items.filter((b) => b.tier !== "pro");
    const pro = items.filter((b) => b.tier === "pro");
    console.log("GridUI blocks:\n");
    for (const block of items) {
      const badge = block.tier === "pro" ? "Pro locked " : "Free       ";
      console.log(`  [${badge}] ${block.name.padEnd(22)} ${block.title}`);
    }
    console.log(`\n${free.length} free (MIT) · ${pro.length} Pro locked preview (source not included in the free package).`);
    console.log("Install one:  gridui add resource-table\nInstall all free:  gridui add all\nPro details:  gridui info pages");
    return;
  }

  if (command === "info") {
    const block = blocks.get(rest[0]);
    if (!block) throw new Error(`Unknown block "${rest[0] ?? ""}". Run: gridui list`);
    console.log(`${block.name} (${block.tier === "pro" ? "Pro — locked preview" : "Free, MIT"})`);
    console.log(block.title);
    if (block.description) console.log(`\n${block.description}`);
    if (block.dependencies.length) console.log(`\nnpm dependencies: ${block.dependencies.join(", ")}`);
    if (block.registryDependencies.length) console.log(`Block dependencies: ${block.registryDependencies.join(", ")}`);
    if (block.tier === "pro") {
      console.log(`\nLocked preview: the source is not included in the free GridUI package and cannot be copied by this CLI (not even with --pro).`);
      console.log("Pro ships with the separate licensed distribution.");
    } else {
      console.log(`\nInstall: ${installHint(block)}`);
    }
    return;
  }

  if (command === "add") {
    const { dir, force, pro: proFlag, names } = parseFlags(rest, { allowPro: true });
    if (!names.length) throw new Error("Usage: gridui add <name...> | gridui add all");
    for (const name of names) {
      if (EXCLUDED.has(name)) throw new Error(`"${name}" is not a block — it is the demo barrel file and is never copied. Run: gridui list`);
      if (name !== "all" && !blocks.has(name)) throw new Error(`Unknown block "${name}". Run: gridui list`);
    }
    const wantsAll = names.includes("all");
    // Explicit Pro request: refused outright. --pro unlocks nothing in
    // the free package (it carries no Pro source to distribute).
    const explicitPro = names.filter((name) => name !== "all" && blocks.get(name).tier === "pro");
    if (explicitPro.length) throw new Error(proLockedMessage(explicitPro));
    const wanted = wantsAll
      ? [...blocks.values()].filter((b) => b.tier !== "pro").map((b) => b.name)
      : names;
    const skippedPro = wantsAll
      ? [...blocks.values()].filter((b) => b.tier === "pro").map((b) => b.name).sort()
      : [];
    const ordered = resolveWithDeps(blocks, wanted);
    const proDeps = ordered.filter((name) => blocks.get(name).tier === "pro");
    if (proDeps.length) {
      throw new Error(`This would require Pro block(s) (${proDeps.join(", ")}) whose source is not in the free package — not copied.`);
    }
    const targetDir = path.resolve(process.cwd(), dir);
    await mkdir(targetDir, { recursive: true });
    const npmDeps = new Set();
    let copied = 0, skipped = 0;
    for (const name of ordered) {
      const block = blocks.get(name);
      block.dependencies.forEach((d) => npmDeps.add(d));
      const target = path.join(targetDir, block.file);
      if (!force && await exists(target)) {
        console.log(`- ${path.relative(process.cwd(), target)} (exists, kept — use --force to overwrite)`);
        skipped++; continue;
      }
      await writeFile(target, await block.read());
      console.log(`✓ ${path.relative(process.cwd(), target)}${wanted.includes(name) ? "" : " (dependency)"}`);
      copied++;
    }
    console.log(`\n${copied} file(s) copied${skipped ? `, ${skipped} kept` : ""}.`);
    if (skippedPro.length) {
      console.log(`Skipped ${skippedPro.length} Pro locked preview block(s): ${skippedPro.join(", ")}.`);
      console.log("Their source is not included in the free package; Pro ships with the separate licensed distribution.");
      if (proFlag) console.log("Note: --pro does not unlock Pro in the free package — there is no Pro source here to copy.");
    }
    if (npmDeps.size) console.log(`Install npm dependencies: npm i ${[...npmDeps].join(" ")}`);
    console.log('Next: run gridui init if you have not (theme CSS), set dir="rtl" + lang="ar" (core) or locale="ar" (extras) for Arabic, and rebrand via CSS variables.');
    return;
  }

  throw new Error(`Unknown command "${command}". Run: gridui --help`);
}

main(process.argv.slice(2)).catch((error) => {
  console.error(`gridui: ${error.message}`);
  process.exit(1);
});
