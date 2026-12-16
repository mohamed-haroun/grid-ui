#!/usr/bin/env node
/**
 * GridUI CLI — GridUI's own installer. It copies foundation primitives,
 * blocks, suites and complete pages into your project as source you own
 * (MIT), resolving block dependencies automatically. No runtime package,
 * no other tool's CLI or registry involved.
 *
 *   gridui init [--dir <path>] [--force]   theme CSS + config + blocks folder
 *   gridui list [--json]                   catalog, grouped foundation/blocks/suites
 *   gridui info <name>                     details, dependencies, exports
 *   gridui add <name...> | all             copy block(s) + dependencies
 *   gridui add <name> --dir <path>         copy into a different folder
 *   gridui add <name> --force              overwrite existing files
 *   gridui --help | --version
 *
 * Run it with npx (no install), from your app's folder:
 *   npx gridui init
 *   npx gridui add resource-table
 *
 * Source resolution: src/registry/gridui/*.tsx next to this package —
 * discovery is by file, so a foundation file such as ui-primitives.tsx
 * joins the catalog (and every importing block's dependency list)
 * automatically — else file contents embedded in public/registry.json
 * (GridUI registry format "gridui-registry/1"). `index.ts` is the demo
 * barrel, never a block. Existing files are kept unless --force.
 */
import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_DIR = "src/components/gridui";
const EXCLUDED = new Set(["index"]);

const exists = async (p) => { try { await access(p); return true; } catch { return false; } };

const INIT_CSS = `/* GridUI theme variables — written by \`gridui init\`.
   «الأبيض النقي» (pure) is the default identity (:root): white ground,
   ink, violet primary, one violet-to-pink gradient touch, 20px cards,
   pill buttons. Three further designs are applied from Figma templates
   (CC BY 4.0): figma-kit (Husnul Fajri Suhadi), figma-karoon
   (interfacelogic Studio), figma-counter (DjectStudio); warm and dark
   complete the six. Set data-theme on <html> to switch, dir="rtl"
   for Arabic.
   figma-kit modes: data-brand="blue|indigo|violet|green|teal|orange|rose"
   and data-shape="rounded|sharp|pill" on <html>. Token values are faithful
   reconstructions (Figma does not publish them), not extracted tokens. */
:root, [data-theme="pure"] {
  --paper:#FFFFFF; --surface:#FFFFFF; --surface-2:#F6F6FA; --ink:#16161D;
  --muted:#6E6E7E; --line:#E9E9F0; --primary:#5B4BDB; --primary-ink:#fff;
  --primary-soft:#ECE9FF; --action:#5B4BDB; --action-ink:#fff;
  --gold:#D64BA0; --gold-soft:#FAE7F2; --dot:rgb(91 75 219/.12);
  --glow:rgb(214 75 160/.10);
  --shadow-card:0 1px 2px rgb(22 22 29/.04),0 16px 40px -24px rgb(60 50 140/.18);
  --shadow-lift:0 24px 70px rgb(60 50 140/.13);
  --font-ui:"Inter","Noto Sans Arabic",system-ui,sans-serif;
  --font-ar-ui:"Noto Sans Arabic","Inter",system-ui,sans-serif;
  --radius-sm:12px; --radius-md:14px; --radius-lg:20px; --radius-xl:20px; --btn-radius:999px;
  --code-bg:#16161D; --code-ink:#E4E2FF;
  color-scheme:light;
}
[data-theme="figma-kit"] {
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
  --gui-line:var(--line); --gui-radius:min(var(--radius-lg,1.25rem),1.25rem); --gui-radius-sm:min(var(--radius-md,.65rem),1rem); --gui-radius-menu:min(var(--radius-lg,1rem),1rem); --gui-radius-modal:min(var(--radius-xl,1.25rem),1.5rem); --gui-radius-input:min(var(--radius-md,.65rem),.875rem); --gui-radius-item:min(var(--radius-sm,.5rem),.625rem);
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
[data-theme="figma-kit"][data-shape="pill"]{--radius-sm:10px;--radius-md:14px;--radius-lg:18px;--radius-xl:24px;--btn-radius:999px;--chip-radius:999px}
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
[data-theme="figma-counter"] .gui-card{border-color:var(--line);border-radius:min(var(--radius-lg,20px),20px);box-shadow:0 1px 2px rgb(28 25 23/.04),0 18px 38px -24px rgb(87 64 35/.35)}
[data-theme="figma-counter"] .gui-inset{background:var(--surface-2);border-color:transparent;border-radius:14px}
[data-theme="figma-counter"] .gui-menu{border-radius:min(var(--radius-lg,16px),16px)}
[data-theme="figma-counter"] .gui-modal{border-radius:min(var(--radius-xl,24px),24px)}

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
[data-theme="figma-kit"] .gui-preview-tile{background:var(--surface);border:1px solid var(--line);border-radius:min(var(--radius-md),14px)}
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
[data-theme="figma-counter"] .gui-hero-preview{border:1px solid var(--line);border-radius:24px;box-shadow:0 24px 48px -24px rgb(87 64 35/.35)}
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

const FOUNDATION = new Set(["primitives", "ui-primitives"]);
const SUITES = new Set(["extras", "table-suite", "app-suite", "pages"]);
const kindOf = (name) => FOUNDATION.has(name) ? "foundation" : SUITES.has(name) ? "suite" : "block";
const KIND_LABELS = { foundation: "Foundation — الأساسيات", block: "Blocks — البلوكات", suite: "Suites & pages — مجموعات وصفحات كاملة" };

const splitList = (raw) => (raw ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const union = (...lists) => [...new Set(lists.flat())].sort();

function parseHeader(content) {
  const block = content.match(/\/\*\*([\s\S]*?)\*\//);
  if (!block || !block[1].includes("@gridui")) return {};
  const meta = {};
  for (const line of block[1].split("\n")) {
    const m = line.match(/^\s*\*\s*([A-Za-z]+):\s*(.*)$/);
    if (m) meta[m[1]] = m[2].trim();
  }
  return meta;
}

function deriveSiblingDeps(content) {
  const deps = new Set();
  for (const m of content.matchAll(/from\s+["']\.\/([A-Za-z0-9-]+)["']/g)) {
    if (!EXCLUDED.has(m[1])) deps.add(m[1]);
  }
  return [...deps];
}

function deriveNpmDeps(content) {
  const deps = new Set();
  for (const m of content.matchAll(/from\s+["']([^"']+)["']/g)) {
    const spec = m[1];
    if (spec.startsWith(".") || spec === "react" || spec === "react-dom") continue;
    deps.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
  }
  return [...deps];
}

function deriveExports(content) {
  const names = new Set();
  for (const m of content.matchAll(/export\s+(?:function|const|class)\s+([A-Za-z0-9_]+)/g)) names.add(m[1]);
  return [...names];
}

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
      if (EXCLUDED.has(name)) continue;
      const content = await readFile(path.join(srcDir, file), "utf8");
      const header = parseHeader(content);
      const reg = meta.get(name);
      blocks.set(name, {
        name, file, kind: kindOf(name), license: "MIT",
        title: header.title || reg?.title || name,
        titleAr: header.titleAr || reg?.titleAr || "",
        description: header.description || reg?.description || "",
        categories: splitList(header.categories).length ? splitList(header.categories) : (reg?.categories ?? [kindOf(name)]),
        variants: splitList(header.variants).length ? splitList(header.variants) : (reg?.variants ?? []),
        exports: deriveExports(content),
        // Union of header, registry and actual imports: a newly added
        // foundation file (ui-primitives) is pulled in automatically by
        // every block that imports it, even if headers lag behind.
        dependencies: union(splitList(header.dependencies), reg?.dependencies ?? [], deriveNpmDeps(content)),
        registryDependencies: union(splitList(header.registryDependencies), reg?.registryDependencies ?? [], deriveSiblingDeps(content))
          .filter((dep) => dep !== name && !EXCLUDED.has(dep)),
        read: async () => content,
      });
    }
  }
  for (const [name, item] of meta) {
    if (blocks.has(name) || EXCLUDED.has(name)) continue;
    const fileEntry = item.files?.[0];
    if (!fileEntry?.content) continue;
    blocks.set(name, {
      name,
      file: path.basename(fileEntry.path ?? `${name}.tsx`),
      kind: item.kind || kindOf(name), license: "MIT",
      title: item.title ?? name,
      titleAr: item.titleAr ?? "",
      description: item.description ?? "",
      categories: item.categories ?? [kindOf(name)],
      variants: item.variants ?? [],
      exports: item.exports ?? deriveExports(fileEntry.content),
      dependencies: item.dependencies ?? [],
      registryDependencies: (item.registryDependencies ?? []).filter((dep) => dep !== name && !EXCLUDED.has(dep)),
      read: async () => fileEntry.content,
    });
  }
  return blocks;
}

function suggest(blocks, name) {
  const names = [...blocks.keys()];
  const words = name.split("-").filter((w) => w.length > 2);
  const close = names.filter((n) => n.includes(name) || name.includes(n)
    || n.split("-").some((w) => words.includes(w) || w.startsWith(name) || name.startsWith(w)));
  return close.length ? ` Did you mean: ${close.slice(0, 4).join(", ")}?` : "";
}

function unknownBlock(blocks, name) {
  return new Error(`Unknown block "${name}".${suggest(blocks, name)} Run: gridui list  (بلوك غير موجود — شوف الكتالوج)`);
}

function resolveWithDeps(blocks, wanted) {
  const ordered = [];
  const visiting = new Set();
  const visit = (name, from) => {
    if (ordered.includes(name)) return;
    if (visiting.has(name)) throw new Error(`Circular block dependency involving "${name}"`);
    const block = blocks.get(name);
    if (!block) {
      throw new Error(from
        ? `"${from}" depends on "${name}", which is not in the catalog. The GridUI copy may be incomplete — re-clone https://github.com/mohamed-haroun/grid-ui`
        : `Unknown block "${name}". Run: gridui list`);
    }
    visiting.add(name);
    for (const dep of block.registryDependencies) visit(dep, name);
    visiting.delete(name);
    ordered.push(name);
  };
  wanted.forEach((name) => visit(name));
  return ordered;
}

const installHint = (block) => `gridui add ${block.name}`;

function printHelp() {
  console.log(`GridUI — connected back-office UI for React, Arabic RTL built in.
بلوكات لوحات تحكم لـ React، العربي RTL مدمج فيها، والكود بيتنسخ في مشروعك ويمتلكه.

Usage:
  gridui init                          Write theme CSS + config, create the blocks folder
  gridui list [--json]                 List the catalog (foundation / blocks / suites & pages)
  gridui info <name>                   Show one block: details, dependencies, exports
  gridui add <name...>                 Copy block(s) + dependencies into ./${DEFAULT_DIR}
  gridui add all                       Copy everything
  gridui add <name> --dir <path>       Copy into a different folder
  gridui add <name> --force            Overwrite existing files (default: keep yours)
  gridui --version

Examples:
  gridui init
  gridui add resource-table filter-bar
  gridui add table-suite
  gridui info pages

Every block and complete page is under MIT. Run without installing:
npx gridui <command>  ·  Vue: npm i gridui-vue  ·  https://github.com/mohamed-haroun/grid-ui
After adding: npm i lucide-react, import gridui.css once (written by
gridui init), set dir="rtl" + lang="ar" for Arabic.`);
}

function parseFlags(rest) {
  let dir = DEFAULT_DIR, force = false;
  const names = [];
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === "--force") force = true;
    else if (arg === "--dir") { dir = rest[++i]; if (!dir) throw new Error("--dir needs a path, e.g. --dir src/ui/gridui"); }
    else if (arg.startsWith("--dir=")) { dir = arg.slice("--dir=".length); if (!dir) throw new Error("--dir needs a path, e.g. --dir=src/ui/gridui"); }
    else if (arg.startsWith("--")) throw new Error(`Unknown flag "${arg}". Known flags: --dir <path>, --force (and --json for list). Run: gridui --help`);
    else names.push(arg);
  }
  return { dir, force, names };
}

async function packageVersion() {
  try { return JSON.parse(await readFile(path.join(packageRoot, "package.json"), "utf8")).version ?? "0.0.0"; }
  catch { return "0.0.0"; }
}

async function runInit(rest) {
  const { dir, force, names } = parseFlags(rest);
  if (names.length) throw new Error(`gridui init takes no block names (got "${names[0]}"). Try: gridui add ${names[0]}`);
  const targetDir = path.resolve(process.cwd(), dir);
  await mkdir(targetDir, { recursive: true });
  const files = [
    ["gridui.css", INIT_CSS],
    ["gridui.config.json", JSON.stringify({
      $schema: "gridui-config/1", version: await packageVersion(), dir,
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
  console.log(`\nGridUI initialised (${written} file(s) written${kept ? `, ${kept} kept` : ""}). تم التهيئة.`);
  console.log("Next steps:");
  console.log("  1. npm i lucide-react");
  console.log(`  2. Import the theme once:  import "./${path.posix.join(dir.replace(/\\/g, "/"), "gridui.css")}";  (adjust the relative path)`);
  console.log('  3. On <html>: data-theme="pure" (pure|figma-kit|figma-karoon|figma-counter|warm|dark), dir="rtl" lang="ar" for Arabic');
  console.log('     figma-kit modes: data-brand="blue|indigo|violet|green|teal|orange|rose", data-shape="rounded|sharp|pill"');
  console.log("  4. Copy your first block:  gridui add resource-table");
}

async function main(argv) {
  const [command, ...rest] = argv;
  if (!command || command === "--help" || command === "-h" || command === "help") return printHelp();
  if (command === "--version" || command === "-v") return console.log(await packageVersion());
  if (command === "init") return runInit(rest);
  if (!["list", "info", "add"].includes(command)) {
    throw new Error(`Unknown command "${command}". Commands: init, list, info, add. Run: gridui --help`);
  }

  const blocks = await loadCatalog();
  if (!blocks.size) throw new Error("No GridUI blocks found (src/registry/gridui and public/registry.json are both missing). Re-clone https://github.com/mohamed-haroun/grid-ui");

  if (command === "list") {
    const unknown = rest.filter((a) => a !== "--json");
    if (unknown.length) throw new Error(`gridui list takes no names (got "${unknown[0]}"). For one block: gridui info ${unknown[0]}`);
    const items = [...blocks.values()].sort((a, b) => a.name.localeCompare(b.name));
    if (rest.includes("--json")) {
      return console.log(JSON.stringify(items.map(({ read, ...item }) => ({ ...item, install: installHint(item) })), null, 2));
    }
    console.log("GridUI catalog — كتالوج GridUI (MIT)\n");
    for (const kind of ["foundation", "block", "suite"]) {
      const group = items.filter((b) => b.kind === kind);
      if (!group.length) continue;
      console.log(`${KIND_LABELS[kind]}:`);
      for (const block of group) {
        console.log(`  ${block.name.padEnd(22)} ${block.title}${block.titleAr ? ` — ${block.titleAr}` : ""}`);
      }
      console.log("");
    }
    console.log(`${items.length} items, all MIT.`);
    console.log("Install one:  gridui add resource-table\nInstall all:  gridui add all\nDetails:      gridui info pages");
    return;
  }

  if (command === "info") {
    if (rest.length !== 1) throw new Error("Usage: gridui info <name>   e.g. gridui info resource-table");
    const block = blocks.get(rest[0]);
    if (!block) throw unknownBlock(blocks, rest[0]);
    console.log(`${block.name} (MIT, ${block.kind})`);
    console.log(`${block.title}${block.titleAr ? ` — ${block.titleAr}` : ""}`);
    if (block.description) console.log(`\n${block.description}`);
    if (block.variants.length) console.log(`\nVariants: ${block.variants.join(", ")}`);
    if (block.exports.length) console.log(`Exports: ${block.exports.join(", ")}`);
    if (block.categories.length) console.log(`Categories: ${block.categories.join(", ")}`);
    console.log(`\nCopies to: ${DEFAULT_DIR}/${block.file} (override with --dir)`);
    if (block.dependencies.length) console.log(`npm dependencies: ${block.dependencies.join(", ")}`);
    if (block.registryDependencies.length) {
      console.log(`Block dependencies (copied automatically): ${block.registryDependencies.join(", ")}`);
      console.log(`Full install set: ${resolveWithDeps(blocks, [block.name]).join(" → ")}`);
    }
    console.log(`\nInstall: ${installHint(block)}`);
    return;
  }

  // add
  const { dir, force, names: rawNames } = parseFlags(rest);
  if (!rawNames.length) throw new Error("Usage: gridui add <name...> | gridui add all   e.g. gridui add resource-table filter-bar");
  const names = [...new Set(rawNames)];
  for (const name of names) {
    if (EXCLUDED.has(name)) throw new Error(`"${name}" is not a block — it is the demo barrel file and is never copied. Run: gridui list`);
    if (name !== "all" && !blocks.has(name)) throw unknownBlock(blocks, name);
  }
  const wantsAll = names.includes("all");
  const wanted = wantsAll ? [...blocks.keys()] : names;
  const ordered = resolveWithDeps(blocks, wanted);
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
  console.log(`\n${copied} file(s) copied${skipped ? `, ${skipped} kept` : ""}. تم النسخ — الكود بقى بتاعك.`);
  if (npmDeps.size) {
    let present = new Set();
    try {
      const pkg = JSON.parse(await readFile(path.join(process.cwd(), "package.json"), "utf8"));
      present = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
    } catch { /* no package.json here — just list them all */ }
    const missing = [...npmDeps].filter((d) => !present.has(d));
    if (missing.length) console.log(`Install npm dependencies: npm i ${missing.join(" ")}`);
    else console.log(`npm dependencies already in package.json: ${[...npmDeps].join(", ")}`);
  }
  if (!await exists(path.join(targetDir, "gridui.css"))) {
    console.log(`Theme CSS not found in ${dir} — run: gridui init${dir !== DEFAULT_DIR ? ` --dir ${dir}` : ""}`);
  }
  console.log('Next: import gridui.css once, set dir="rtl" + lang="ar" (core) or locale="ar" (extras) for Arabic, and rebrand via CSS variables.');
}

main(process.argv.slice(2)).catch((error) => {
  console.error(`gridui: ${error.message}`);
  process.exit(1);
});
