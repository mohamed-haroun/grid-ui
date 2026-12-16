#!/usr/bin/env node
/**
 * GridUI registry builder — FREE package only.
 *
 * Reads the free blocks in src/registry/gridui/*.tsx and generates:
 *   public/registry.json          shadcn-compatible registry index
 *   public/registry/<name>.json   one shadcn registry-item per block
 *   public/llms.txt               install + usage guide for AI coding agents
 *
 * PRO PROTECTION (the point of this rewrite): Pro blocks
 * (approval-queue, permission-gate, import-wizard, settings-billing,
 * pages) have NO source in the free package — it lives in the private
 * pro-src/ folder, which is git-ignored and excluded from npm by the
 * package.json `files` whitelist. The free registry therefore carries
 * Pro entries as METADATA ONLY (name/title/description, tier:"pro",
 * locked:true, files:[]) so list/info/demo can show a locked preview,
 * but never any files[].content. This script enforces that and FAILS
 * the build if Pro code leaks:
 *   - a Pro-named file appearing in src/registry/gridui/
 *   - a free block declaring `tier: pro` or importing a Pro sibling
 *   - any distinctive Pro code fingerprint in the generated outputs,
 *     the free sources, the demo catalog, the barrel, or the CLI
 *   - when pro-src/ exists locally, any unique line of Pro source
 *     appearing in the generated outputs
 * Real Pro sales need a separate licensed/hosted distribution; this
 * script only guarantees the free package contains no Pro code.
 *
 * Block metadata comes from an optional header comment in each free file:
 *   /**
 *    * @gridui
 *    * name: extras
 *    * title: Extras — …
 *    * tier: free
 *    * …
 *    *\/
 * Run: node scripts/build-registry.mjs   (also runs on `npm pack`)
 */
import { access, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src/registry/gridui");
const proSrcDir = path.join(root, "pro-src");
const publicDir = path.join(root, "public");
const itemDir = path.join(publicDir, "registry");

const SCHEMA_INDEX = "https://ui.shadcn.com/schema/registry.json";
const SCHEMA_ITEM = "https://ui.shadcn.com/schema/registry-item.json";
const HOMEPAGE = "https://gridui.example.com"; // placeholder until a domain is registered

/** Pro blocks: marketing metadata only. NEVER add source/content here. */
const PRO_ITEMS = [
  {
    name: "approval-queue", title: "Approval queue", titleAr: "قائمة موافقات",
    description: "Triage queue with urgent tab, bulk approve, progress and J/K/A/R keyboard flow. قائمة فرز بتبويب عاجل وموافقة جماعية وتقدم وتنقل بالكيبورد.",
    categories: ["workflow"], dependencies: ["lucide-react"],
    registryDependencies: ["approval-card", "primitives"],
  },
  {
    name: "import-wizard", title: "Import wizard", titleAr: "معالج استيراد",
    description: "Real CSV parsing, auto column mapping, per-row validation, error report and progress. قراءة CSV حقيقية وربط أعمدة تلقائي وتحقق لكل صف وتقرير أخطاء وتقدم.",
    categories: ["data"], dependencies: ["lucide-react"],
    registryDependencies: ["phone-field", "primitives"],
  },
  {
    name: "pages", title: "Pages — dashboard, orders, invoice, login, settings, approvals",
    titleAr: "صفحات كاملة — داشبورد وطلبات وفاتورة ودخول وإعدادات واعتمادات",
    description: "Six complete, realistic screens composed from GridUI extras, each accepting optional data props that seed its internal state, with fictional demo data as the default: an analytics dashboard, a store orders board with search and status filters, an editable invoice with VAT totals and print, a validated login, tabbed settings with toggles, and an approvals queue. Arabic RTL and English. Demo data is fictional — wire your own API.",
    categories: ["pages", "commerce", "admin"], dependencies: ["lucide-react"],
    registryDependencies: ["extras"],
  },
  {
    name: "permission-gate", title: "Permission gate", titleAr: "بوابة صلاحيات",
    description: "Role-based gating with blurred lock preview, access requests and a full permission matrix. حجب حسب الدور بمعاينة مقفولة وطلب صلاحية ومصفوفة صلاحيات كاملة.",
    categories: ["workflow"], dependencies: ["lucide-react"],
    registryDependencies: ["primitives"],
  },
  {
    name: "settings-billing", title: "Settings & billing", titleAr: "إعدادات وفوترة",
    description: "Plans with monthly/yearly pricing, seat maths, usage meters, card form and invoices. خطط بأسعار شهرية وسنوية وحساب مقاعد وعدّادات استخدام وبطاقة وفواتير.",
    categories: ["pages"], dependencies: ["lucide-react"],
    registryDependencies: ["confirm-action", "primitives"],
  },
];
const PRO_NAMES = new Set(PRO_ITEMS.map((i) => i.name));

/**
 * Distinctive Pro code fingerprints: identifiers/strings that exist only
 * in Pro source. None of these may appear in the free registry, llms.txt,
 * free sources, demo catalog, barrel, or CLI. (Block names/titles are
 * marketing metadata and are allowed; code identifiers are not.)
 */
const PRO_FINGERPRINTS = [
  "DEMO_QUEUE", "ROLE_LABELS", "SAMPLE_CSV", "BILLING_PLANS", "IMPORT_FIELDS",
  "AppShell", "ApprovalQueue", "PermissionGate", "PermissionMatrix",
  "ImportWizard", "SettingsBilling", "DashboardPage", "OrdersPage",
  "InvoicePage", "LoginPage", "SettingsPage", "ApprovalsPage", "APR-220",
];

const exists = async (p) => { try { await access(p); return true; } catch { return false; } };
const titleize = (name) => name.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
const list = (raw) => (raw ?? "").split(",").map((s) => s.trim()).filter(Boolean);

function parseMeta(content) {
  const block = content.match(/\/\*\*([\s\S]*?)\*\//);
  if (!block || !block[1].includes("@gridui")) return {};
  const meta = {};
  for (const line of block[1].split("\n")) {
    const m = line.match(/^\s*\*\s*([A-Za-z]+):\s*(.*)$/);
    if (m) meta[m[1]] = m[2].trim();
  }
  return meta;
}

function deriveDeps(content, siblings) {
  const npm = new Set();
  const registry = new Set();
  for (const m of content.matchAll(/from\s+["']([^"']+)["']/g)) {
    const spec = m[1];
    if (spec.startsWith("./")) {
      const sibling = spec.slice(2).replace(/\.(tsx?|jsx?)$/, "");
      if (PRO_NAMES.has(sibling)) {
        throw new Error(`Free source imports Pro block "./${sibling}" — Pro code must never enter the free package.`);
      }
      if (siblings.has(sibling)) registry.add(sibling);
    } else if (!spec.startsWith(".") && spec !== "react" && spec !== "react-dom") {
      npm.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
    }
  }
  return { npm: [...npm].sort(), registry: [...registry].sort() };
}

function deriveExports(content) {
  const names = new Set();
  for (const m of content.matchAll(/export\s+(?:function|const|class)\s+([A-Za-z0-9_]+)/g)) names.add(m[1]);
  return [...names];
}

/** Fail if any Pro fingerprint appears in `text` (labelled for the error). */
function assertNoProLeak(label, text, fingerprints = PRO_FINGERPRINTS) {
  for (const fp of fingerprints) {
    if (text.includes(fp)) {
      throw new Error(`Pro code leak: fingerprint "${fp}" found in ${label}. ` +
        `Pro source belongs in private pro-src/ only — remove it from the free package.`);
    }
  }
}

/**
 * When pro-src/ is present locally, derive extra fingerprints: unique
 * body lines of Pro source that appear in no free source. None may show
 * up in the generated free outputs.
 */
async function proUniqueLines(freeContents) {
  if (!(await exists(proSrcDir))) return [];
  const freeText = freeContents.join("\n");
  const lines = new Set();
  for (const file of (await readdir(proSrcDir)).filter((f) => /\.tsx?$/.test(f))) {
    const content = await readFile(path.join(proSrcDir, file), "utf8");
    const body = content.replace(/\/\*\*[\s\S]*?\*\//, ""); // drop @gridui header (metadata)
    for (const raw of body.split("\n")) {
      const line = raw.trim();
      if (line.length < 28 || line.startsWith("import ") || line.startsWith("} from")) continue;
      if (!freeText.includes(line)) lines.add(line);
    }
  }
  return [...lines];
}

async function main() {
  // index.ts is the demo barrel (free blocks only) — never a registry item.
  const files = (await readdir(srcDir)).filter((f) => /\.tsx?$/.test(f) && f !== "index.ts").sort();
  if (!files.length) throw new Error(`No blocks found in ${srcDir}`);
  for (const file of files) {
    const name = file.replace(/\.tsx?$/, "");
    if (PRO_NAMES.has(name)) {
      throw new Error(`Pro source file "${file}" found in src/registry/gridui/ — move it to private pro-src/. ` +
        `The free registry must never embed Pro code.`);
    }
  }
  const siblings = new Set(files.map((f) => f.replace(/\.tsx?$/, "")));

  let version = "0.2.0";
  try { version = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")).version ?? version; } catch { /* keep default */ }

  const items = [];
  const freeContents = [];
  const seen = new Set();
  for (const file of files) {
    const name = file.replace(/\.tsx?$/, "");
    if (seen.has(name)) throw new Error(`Duplicate block name: ${name}`);
    seen.add(name);
    const content = await readFile(path.join(srcDir, file), "utf8");
    freeContents.push(content);
    assertNoProLeak(`src/registry/gridui/${file}`, content);
    const meta = parseMeta(content);
    if (meta.name && meta.name !== name) {
      console.warn(`warn: ${file} declares name "${meta.name}" but filename wins ("${name}")`);
    }
    if (meta.tier === "pro") {
      throw new Error(`${file} declares "tier: pro" but sits in the free source tree — ` +
        `move it to private pro-src/ and add metadata-only entry to PRO_ITEMS.`);
    }
    const derived = deriveDeps(content, siblings);
    items.push({
      $schema: SCHEMA_ITEM,
      name,
      type: meta.type || "registry:block",
      title: meta.title || titleize(name),
      ...(meta.titleAr ? { titleAr: meta.titleAr } : {}),
      description: meta.description || `GridUI ${titleize(name)} — copy-in React block, Arabic RTL and English built in.`,
      tier: "free",
      categories: list(meta.categories),
      dependencies: meta.dependencies !== undefined ? list(meta.dependencies) : derived.npm,
      registryDependencies: meta.registryDependencies !== undefined ? list(meta.registryDependencies) : derived.registry,
      exports: deriveExports(content),
      files: [{
        path: `gridui/${file}`,
        type: "registry:component",
        target: `src/components/gridui/${file}`,
        content,
      }],
    });
  }

  // Pro entries: metadata only, locked, no files/content/exports.
  for (const pro of PRO_ITEMS) {
    if (seen.has(pro.name)) throw new Error(`Pro block "${pro.name}" collides with a free block.`);
    seen.add(pro.name);
    items.push({
      $schema: SCHEMA_ITEM,
      name: pro.name,
      type: "registry:block",
      title: pro.title,
      titleAr: pro.titleAr,
      description: pro.description,
      tier: "pro",
      locked: true,
      categories: pro.categories,
      dependencies: pro.dependencies,
      registryDependencies: pro.registryDependencies,
      files: [],
      meta: { note: "Pro block — locked preview. Source is not included in the free package or registry; it ships only with the licensed Pro distribution." },
    });
  }
  items.sort((a, b) => a.name.localeCompare(b.name));

  // Registry dependencies must point at real blocks; free must not need Pro.
  for (const item of items) {
    for (const dep of item.registryDependencies) {
      if (!seen.has(dep)) throw new Error(`${item.name} depends on unknown block "${dep}"`);
      if (item.tier === "free" && PRO_NAMES.has(dep)) {
        throw new Error(`Free block "${item.name}" depends on Pro block "${dep}" — that would leak/require Pro code.`);
      }
    }
  }

  // Generate everything in memory, run leak guards, THEN write.
  const index = { $schema: SCHEMA_INDEX, name: "gridui", homepage: HOMEPAGE, version, items };
  const outputs = new Map();
  outputs.set(path.join(publicDir, "registry.json"), JSON.stringify(index, null, 2) + "\n");
  for (const item of items) {
    outputs.set(path.join(itemDir, `${item.name}.json`), JSON.stringify(item, null, 2) + "\n");
  }
  outputs.set(path.join(publicDir, "llms.txt"), buildLlms(items, version));

  const uniqueProLines = await proUniqueLines(freeContents);
  for (const [file, text] of outputs) {
    const label = path.relative(root, file);
    assertNoProLeak(label, text);
    assertNoProLeak(label, text, uniqueProLines);
  }
  // The demo catalog, barrel and CLI must not import or embed Pro code.
  for (const rel of ["src/demo/catalog.tsx", "src/registry/gridui/index.ts", "bin/gridui.mjs"]) {
    const text = await readFile(path.join(root, rel), "utf8");
    assertNoProLeak(rel, text);
    for (const pro of PRO_NAMES) {
      if (new RegExp(`from\\s+["'][^"']*${pro}["']`).test(text)) {
        throw new Error(`Pro code leak: ${rel} imports Pro block "${pro}". Locked previews must not import Pro implementation.`);
      }
    }
  }

  await mkdir(itemDir, { recursive: true });
  // Prune stale per-item files so the hosted registry can never serve a
  // block the index no longer lists.
  for (const stale of await readdir(itemDir)) {
    if (stale.endsWith(".json") && !seen.has(stale.replace(/\.json$/, ""))) {
      await rm(path.join(itemDir, stale));
      console.log(`registry: pruned stale public/registry/${stale}`);
    }
  }
  for (const [file, text] of outputs) await writeFile(file, text);

  const free = items.filter((i) => i.tier === "free").length;
  console.log(`registry: ${items.length} blocks (${free} free with source, ${items.length - free} pro locked metadata-only) -> public/registry.json, public/registry/*.json, public/llms.txt`);
  console.log(`pro guard: no Pro fingerprints${uniqueProLines.length ? ` or ${uniqueProLines.length} unique pro-src lines` : ""} in free outputs`);
}

function buildLlms(items, version) {
  const lines = [];
  lines.push("# GridUI");
  lines.push("");
  lines.push("> Connected back-office blocks for React + Tailwind CSS, copy-in like shadcn/ui.");
  lines.push("> Arabic RTL and English are built into every block. You copy the source, you own it,");
  lines.push("> you rebrand it with CSS variables. Free blocks (17 core + primitives + extras) are MIT.");
  lines.push("> Pro blocks (4 core + pages) are LOCKED PREVIEWS: this free package and registry");
  lines.push("> contain their names/descriptions only — no Pro source code. Pro ships separately");
  lines.push("> under a paid licence; nothing in the free CLI can copy it.");
  lines.push("");
  lines.push(`Version: ${version}. Registry index: /registry.json — one item per block at /registry/<name>.json`);
  lines.push("");
  lines.push("## Install (pick one)");
  lines.push("");
  lines.push("GridUI CLI (copies FREE source into src/components/gridui/, resolves block dependencies):");
  lines.push("  npx gridui init                 # theme CSS (5 themes) + config + blocks folder");
  lines.push("  npx gridui list                 # every block; Pro shown as locked preview");
  lines.push("  npx gridui info <name>          # details; Pro shows locked-preview notice");
  lines.push("  npx gridui add <name>           # one free block, e.g. npx gridui add resource-table");
  lines.push("  npx gridui add all              # every FREE block; Pro locked previews are skipped and listed");
  lines.push("  npx gridui add <name> --dir src/ui/gridui --force");
  lines.push("  # There is no flag that copies Pro from the free package: `add <pro>` is refused.");
  lines.push("");
  lines.push("shadcn CLI (same registry, hosted; free blocks only — Pro items have no files):");
  lines.push(`  npx shadcn@latest add ${HOMEPAGE}/registry/<name>.json`);
  lines.push("");
  lines.push("Manual (free blocks): fetch /registry/<name>.json, write files[].content to files[].target,");
  lines.push("install files' npm `dependencies`, and repeat for `registryDependencies`.");
  lines.push("Pro items deliberately have an empty `files` array and `locked: true`.");
  lines.push("");
  lines.push("## Setup after copying");
  lines.push("");
  lines.push("1. Requirements: React 18+, Tailwind CSS 4, lucide-react (`npm i lucide-react`).");
  lines.push("2. Import the GridUI theme variables (src/styles.css in the repo) once, or define your own:");
  lines.push("   --paper --surface --ink --muted --line --primary --primary-ink --action --gold");
  lines.push("   Extras also accept --gui-bg --gui-surface --gui-ink --gui-muted --gui-brand");
  lines.push("   --gui-brand-ink --gui-accent --gui-line --gui-danger --gui-success --gui-radius,");
  lines.push("   which override the core variables when present.");
  lines.push("3. Themes: set data-theme=\"figma-kit\" (default) | \"figma-karoon\" | \"figma-counter\" | \"warm\" | \"dark\" on <html>. The first three apply free Figma designs (CC BY 4.0) as structurally different themes, not colour swaps: figma-kit (Husnul Fajri Suhadi) is border-first/flat Manrope with 7 brand colours (data-brand=blue|indigo|violet|green|teal|orange|rose) x 3 corner shapes (data-shape=rounded|sharp|pill); figma-karoon (interfacelogic Studio) is RTL-native Noto Sans Arabic, deep AA blue, compact, strong borders, filled checkbox/radio/pagination, LTR email/phone in RTL; figma-counter (DjectStudio) is warm calm neutrals, ink primary, one sparing orange accent, Mona/Hubot Sans + mono numerals, soft large cards. Figma token values are not public: values are faithful reconstructions from published modes/fonts/descriptions/live preview, not extracted tokens.");
  lines.push("4. Arabic: set dir=\"rtl\" on a parent element and pass the Arabic locale prop");
  lines.push("   (core blocks: lang=\"ar\"; extras: locale=\"ar\"). Numbers and money are");
  lines.push("   formatted with Intl (ar-EG), phones stay bidi-safe LTR.");
  lines.push("");
  lines.push("## Blocks");
  lines.push("");
  for (const item of items) {
    if (item.tier === "pro") {
      lines.push(`### ${item.name} (Pro — locked preview)`);
      lines.push(`${item.title}${item.titleAr ? ` — ${item.titleAr}` : ""}`);
      lines.push(item.description);
      lines.push("Locked preview: source is NOT included in the free package/registry and cannot be copied by the free CLI.");
    } else {
      lines.push(`### ${item.name} (Free, MIT)`);
      lines.push(`${item.title}${item.titleAr ? ` — ${item.titleAr}` : ""}`);
      lines.push(item.description);
      lines.push(`Install: npx gridui add ${item.name}`);
      if (item.exports?.length) lines.push(`Exports: ${item.exports.join(", ")}`);
    }
    if (item.dependencies.length) lines.push(`npm dependencies: ${item.dependencies.join(", ")}`);
    if (item.registryDependencies.length) lines.push(`Block dependencies: ${item.registryDependencies.join(", ")}`);
    if (item.categories.length) lines.push(`Categories: ${item.categories.join(", ")}`);
    lines.push("");
  }
  lines.push("## Rules for AI agents installing GridUI");
  lines.push("");
  lines.push("- Copy the source into the project; do not add a runtime dependency on GridUI itself.");
  lines.push("- Keep the copied file names and relative imports (blocks import siblings as ./<name>).");
  lines.push("- Rebrand only via the CSS variables above; do not hard-code brand colors into blocks.");
  lines.push("- Demo data inside blocks is fictional. Wire real data through props and callbacks;");
  lines.push("  never ship the demo names, orders, or invoices as if they were the user's data.");
  lines.push("- Permission/approval UI is presentation only — always enforce authorization on the server.");
  lines.push("- Pro blocks are locked previews in the free package: do not try to fetch, reconstruct,");
  lines.push("  or copy their source from the free registry/CLI/demo — it is not there. Never copy");
  lines.push("  index.ts — it is a demo barrel, not a block.");
  lines.push("");
  lines.push("## Licence & credit");
  lines.push("");
  lines.push("Free blocks: MIT. Pro blocks: locked preview in the free package; source ships only");
  lines.push("with the separate licensed Pro distribution.");
  lines.push("Design foundation: \"Design System — Free UI Kit for Web & Mobile\" by Husnul Fajri Suhadi,");
  lines.push("CC BY 4.0 — https://www.figma.com/community/file/1704093626547562553/design-system-free-ui-kit-for-web-mobile-variables-light-dark-7-brands");
  lines.push("Designs applied from free Figma templates licensed CC BY 4.0 (Husnul Fajri Suhadi; Karoon by interfacelogic Studio, karoon.pro; Counter by DjectStudio); no unlicensed assets copied. Icons: Lucide (ISC).");
  lines.push("");
  return lines.join("\n");
}

main().catch((error) => {
  console.error(`build-registry: ${error.message}`);
  process.exit(1);
});
