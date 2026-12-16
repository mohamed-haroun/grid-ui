#!/usr/bin/env node
/**
 * GridUI registry builder — every block is MIT-licensed.
 *
 * GridUI has its own registry format ("gridui-registry/1", documented in
 * README.md and in the generated llms.txt). It is not tied to any other
 * tool's schema or CLI: the GridUI CLI (bin/gridui.mjs) and any script
 * that can read JSON can install from it.
 *
 * Reads every src/registry/gridui/*.tsx block file — discovery is by
 * file, so a new foundation file such as ui-primitives.tsx is picked up
 * automatically, and block dependencies are the union of the @gridui
 * header and the actual sibling imports in the source. Generates
 * public/registry.json, public/registry/<name>.json and public/llms.txt
 * with full source for every block.
 *
 * Run: node scripts/build-registry.mjs           (also runs on `npm pack`)
 *      node scripts/build-registry.mjs --check   (validate only, write nothing)
 */
import { access, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src/registry/gridui");
const publicDir = path.join(root, "public");
const itemDir = path.join(publicDir, "registry");

// Independent GridUI format identifiers. These are descriptive names for
// the format documented in README.md — not URLs of a hosted schema.
const SCHEMA_INDEX = "gridui-registry/1";
const SCHEMA_ITEM = "gridui-registry-item/1";
const FORMAT = "gridui-registry";
const FORMAT_VERSION = 1;
// The one public home that exists today. No npm package and no custom
// domain are published yet, so nothing here pretends otherwise.
const HOMEPAGE = "https://github.com/mohamed-haroun/grid-ui";
const REPOSITORY = "https://github.com/mohamed-haroun/grid-ui.git";

// Catalog grouping, derived from the file name so new files slot in
// without editing this builder: foundation files first, then blocks,
// then the multi-component suites and complete pages.
const FOUNDATION = new Set(["primitives", "ui-primitives"]);
const SUITES = new Set(["extras", "table-suite", "app-suite", "pages"]);
const kindOf = (name) => FOUNDATION.has(name) ? "foundation" : SUITES.has(name) ? "suite" : "block";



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

async function main() {
  // index.ts is the demo barrel — never a registry item.
  const files = (await readdir(srcDir)).filter((f) => /\.tsx?$/.test(f) && f !== "index.ts").sort();
  if (!files.length) throw new Error(`No blocks found in ${srcDir}`);
  const siblings = new Set(files.map((f) => f.replace(/\.tsx?$/, "")));

  let version = "0.2.0";
  try { version = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")).version ?? version; } catch { /* keep default */ }

  const items = [];
  const seen = new Set();
  for (const file of files) {
    const name = file.replace(/\.tsx?$/, "");
    if (seen.has(name)) throw new Error(`Duplicate block name: ${name}`);
    seen.add(name);
    const content = await readFile(path.join(srcDir, file), "utf8");
    const meta = parseMeta(content);
    if (meta.name && meta.name !== name) {
      console.warn(`warn: ${file} declares name "${meta.name}" but filename wins ("${name}")`);
    }
    if (!Object.keys(meta).length) {
      console.warn(`warn: ${file} has no @gridui header — metadata derived from filename and imports`);
    }
    const derived = deriveDeps(content, siblings);
    // Union, never either/or: the header documents intent, the imports are
    // ground truth. This is what makes a newly added foundation file
    // (e.g. ui-primitives) install automatically as a dependency of every
    // block that imports it, even before headers catch up.
    const union = (...lists) => [...new Set(lists.flat())].sort();
    items.push({
      $schema: SCHEMA_ITEM,
      name,
      kind: kindOf(name),
      type: meta.type || "registry:block",
      title: meta.title || titleize(name),
      ...(meta.titleAr ? { titleAr: meta.titleAr } : {}),
      description: meta.description || `GridUI ${titleize(name)} — React block copied into your project, Arabic RTL and English built in.`,
      categories: list(meta.categories).length ? list(meta.categories) : [kindOf(name)],
      ...(meta.variants ? { variants: list(meta.variants) } : {}),
      license: "MIT",
      install: `node bin/gridui.mjs add ${name}`,
      dependencies: union(list(meta.dependencies), derived.npm),
      registryDependencies: union(list(meta.registryDependencies), derived.registry).filter((dep) => dep !== name),
      exports: deriveExports(content),
      files: [{
        path: `gridui/${file}`,
        type: "registry:component",
        target: `src/components/gridui/${file}`,
        content,
      }],
    });
  }

  items.sort((a, b) => a.name.localeCompare(b.name));

  // Registry dependencies must point at real blocks.
  for (const item of items) {
    for (const dep of item.registryDependencies) {
      if (!seen.has(dep)) throw new Error(`${item.name} depends on unknown block "${dep}"`);
    }
  }

  // Generate everything in memory, then write.
  const index = {
    $schema: SCHEMA_INDEX, format: FORMAT, formatVersion: FORMAT_VERSION,
    name: "gridui", title: "GridUI", license: "MIT",
    homepage: HOMEPAGE, repository: REPOSITORY, version,
    install: "git clone https://github.com/mohamed-haroun/grid-ui.git && cd grid-ui && node bin/gridui.mjs init",
    note: "GridUI registry format v1 (see README.md). Not published to npm and no custom domain yet; install from a clone with the GridUI CLI, or read files[].content / files[].target directly.",
    items,
  };
  const outputs = new Map();
  outputs.set(path.join(publicDir, "registry.json"), JSON.stringify(index, null, 2) + "\n");
  for (const item of items) {
    outputs.set(path.join(itemDir, `${item.name}.json`), JSON.stringify(item, null, 2) + "\n");
  }
  outputs.set(path.join(publicDir, "llms.txt"), buildLlms(items, version));

  if (process.argv.includes("--check")) {
    const byKind = {};
    for (const item of items) byKind[item.kind] = (byKind[item.kind] ?? 0) + 1;
    console.log(`registry check OK: ${items.length} items (${Object.entries(byKind).map(([k, n]) => `${n} ${k}`).join(", ")}), all dependencies resolve. Nothing written.`);
    return;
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

  console.log(`registry: ${items.length} blocks (MIT, with source) -> public/registry.json, public/registry/*.json, public/llms.txt`);
}

function buildLlms(items, version) {
  const lines = [];
  lines.push("# GridUI");
  lines.push("");
  lines.push("> Connected back-office UI for React + Tailwind CSS: foundation primitives,");
  lines.push("> workflow blocks, specialised suites and complete pages — Arabic RTL and");
  lines.push("> English built into every piece. GridUI installs by copying source into");
  lines.push("> your project with its own CLI; you own the code and rebrand it with CSS");
  lines.push("> variables. There is no GridUI runtime package to keep updated.");
  lines.push("> Every block and page is under MIT.");
  lines.push("");
  lines.push(`Version: ${version}. Home: ${HOMEPAGE}`);
  lines.push("Not published to npm and no custom domain yet — install from a clone (below).");
  lines.push("Registry index: /registry.json — one item per block at /registry/<name>.json");
  lines.push("");
  lines.push("## Install");
  lines.push("");
  lines.push("From a clone of the repository (the GridUI CLI is plain Node, no install step):");
  lines.push("  git clone https://github.com/mohamed-haroun/grid-ui.git");
  lines.push("  cd your-app");
  lines.push("  node ../grid-ui/bin/gridui.mjs init                 # theme CSS (5 themes) + config + blocks folder");
  lines.push("  node ../grid-ui/bin/gridui.mjs list                 # every block, grouped");
  lines.push("  node ../grid-ui/bin/gridui.mjs info <name>          # details, dependencies, exports");
  lines.push("  node ../grid-ui/bin/gridui.mjs add resource-table   # one block + its dependencies");
  lines.push("  node ../grid-ui/bin/gridui.mjs add all              # everything");
  lines.push("  node ../grid-ui/bin/gridui.mjs add <name> --dir src/ui/gridui --force");
  lines.push("");
  lines.push("Blocks land in src/components/gridui/ by default. Existing files are kept");
  lines.push("unless --force. Block dependencies (the foundation files and sibling blocks");
  lines.push("a block imports) are copied automatically, in dependency order.");
  lines.push("");
  lines.push("Manual / scripted install from this registry: fetch /registry/<name>.json,");
  lines.push("write each files[].content to its files[].target, install the npm");
  lines.push("`dependencies`, and repeat for every name in `registryDependencies`.");
  lines.push("Every item includes its full source in files[].content.");
  lines.push("");
  lines.push("## Registry format (gridui-registry/1)");
  lines.push("");
  lines.push("GridUI's own format — a descriptive identifier, not a hosted schema URL,");
  lines.push("and not tied to any other tool's CLI. Index fields: $schema, format,");
  lines.push("formatVersion, name, title, license, homepage, repository, version,");
  lines.push("install, note, items[]. Item fields: $schema, name, kind");
  lines.push("(foundation|block|suite), type, title, titleAr, description, categories,");
  lines.push("variants, license, install, dependencies (npm), registryDependencies");
  lines.push("(other GridUI items, resolved recursively), exports, and files[] with");
  lines.push("path, type, target and content. Unknown fields should be ignored.");
  lines.push("");
  lines.push("## Setup after copying");
  lines.push("");
  lines.push("1. Requirements: React 18+, Tailwind CSS 4, lucide-react (`npm i lucide-react`).");
  lines.push("2. Import the theme CSS written by `gridui init` (gridui.css) once, or define");
  lines.push("   your own variables: --paper --surface --ink --muted --line --primary");
  lines.push("   --primary-ink --action --gold. Extras also accept --gui-bg --gui-surface");
  lines.push("   --gui-ink --gui-muted --gui-brand --gui-brand-ink --gui-accent --gui-line");
  lines.push("   --gui-danger --gui-success --gui-radius, which override the core variables.");
  lines.push("3. Themes: set data-theme=\"figma-kit\" (default) | \"figma-karoon\" | \"figma-counter\" | \"warm\" | \"dark\" on <html>. The first three apply Figma designs (CC BY 4.0) as structurally different themes, not colour swaps: figma-kit (Husnul Fajri Suhadi) is border-first/flat Manrope with 7 brand colours (data-brand=blue|indigo|violet|green|teal|orange|rose) x 3 corner shapes (data-shape=rounded|sharp|pill); figma-karoon (interfacelogic Studio) is RTL-native Noto Sans Arabic, deep AA blue, compact, strong borders, filled checkbox/radio/pagination, LTR email/phone in RTL; figma-counter (DjectStudio) is warm calm neutrals, ink primary, one sparing orange accent, Mona/Hubot Sans + mono numerals, soft large cards. Figma token values are not public: values are faithful reconstructions from published modes/fonts/descriptions/live preview, not extracted tokens.");
  lines.push("4. Arabic: set dir=\"rtl\" on a parent element and pass the Arabic locale prop");
  lines.push("   (core blocks: lang=\"ar\"; extras: locale=\"ar\"). Numbers and money are");
  lines.push("   formatted with Intl (ar-EG), phones stay bidi-safe LTR.");
  lines.push("");
  const groups = [["foundation", "Foundation"], ["block", "Blocks"], ["suite", "Suites & pages"]];
  for (const [kind, label] of groups) {
    const group = items.filter((item) => item.kind === kind);
    if (!group.length) continue;
    lines.push(`## ${label}`);
    lines.push("");
    for (const item of group) {
      lines.push(`### ${item.name} (MIT)`);
      lines.push(`${item.title}${item.titleAr ? ` — ${item.titleAr}` : ""}`);
      lines.push(item.description);
      lines.push(`Install: node bin/gridui.mjs add ${item.name}`);
      if (item.exports?.length) lines.push(`Exports: ${item.exports.join(", ")}`);
      if (item.variants?.length) lines.push(`Variants: ${item.variants.join(", ")}`);
      if (item.dependencies.length) lines.push(`npm dependencies: ${item.dependencies.join(", ")}`);
      if (item.registryDependencies.length) lines.push(`Block dependencies: ${item.registryDependencies.join(", ")}`);
      if (item.categories.length) lines.push(`Categories: ${item.categories.join(", ")}`);
      lines.push("");
    }
  }
  lines.push("## Rules for AI agents installing GridUI");
  lines.push("");
  lines.push("- Copy the source into the project; do not add a runtime dependency on GridUI itself.");
  lines.push("- Keep the copied file names and relative imports (blocks import siblings as ./<name>).");
  lines.push("- Rebrand only via the CSS variables above; do not hard-code brand colors into blocks.");
  lines.push("- Demo data inside blocks is fictional. Wire real data through props and callbacks;");
  lines.push("  never ship the demo names, orders, or invoices as if they were the user's data.");
  lines.push("- Permission/approval UI is presentation only — always enforce authorization on the server.");
  lines.push("- Every block is MIT: copy the source from the registry or CLI.");
  lines.push("- Never copy index.ts — it is a demo barrel, not a block.");
  lines.push("");
  lines.push("## Licence & credit");
  lines.push("");
  lines.push("License: MIT for every block and page.");
  lines.push("Design foundation: \"Design System — Free UI Kit for Web & Mobile\" by Husnul Fajri Suhadi,");
  lines.push("CC BY 4.0 — https://www.figma.com/community/file/1704093626547562553/design-system-free-ui-kit-for-web-mobile-variables-light-dark-7-brands");
  lines.push("Designs applied from Figma templates licensed CC BY 4.0 (Husnul Fajri Suhadi; Karoon by interfacelogic Studio, karoon.pro; Counter by DjectStudio); no unlicensed assets copied. Icons: Lucide (ISC).");
  lines.push("");
  return lines.join("\n");
}

main().catch((error) => {
  console.error(`build-registry: ${error.message}`);
  process.exit(1);
});
