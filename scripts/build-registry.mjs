#!/usr/bin/env node
/**
 * GridUI registry builder — every block is free and MIT-licensed.
 * Reads src/registry/gridui/*.tsx (including approval-queue,
 * permission-gate, import-wizard, settings-billing and pages) and
 * generates public/registry.json, public/registry/<name>.json and
 * public/llms.txt with full source for every block.
 * Run: node scripts/build-registry.mjs   (also runs on `npm pack`)
 */
import { access, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src/registry/gridui");
const publicDir = path.join(root, "public");
const itemDir = path.join(publicDir, "registry");

const SCHEMA_INDEX = "https://ui.shadcn.com/schema/registry.json";
const SCHEMA_ITEM = "https://ui.shadcn.com/schema/registry-item.json";
const HOMEPAGE = "https://gridui.example.com"; // placeholder until a domain is registered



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

  items.sort((a, b) => a.name.localeCompare(b.name));

  // Registry dependencies must point at real blocks.
  for (const item of items) {
    for (const dep of item.registryDependencies) {
      if (!seen.has(dep)) throw new Error(`${item.name} depends on unknown block "${dep}"`);
    }
  }

  // Generate everything in memory, then write.
  const index = { $schema: SCHEMA_INDEX, name: "gridui", homepage: HOMEPAGE, version, items };
  const outputs = new Map();
  outputs.set(path.join(publicDir, "registry.json"), JSON.stringify(index, null, 2) + "\n");
  for (const item of items) {
    outputs.set(path.join(itemDir, `${item.name}.json`), JSON.stringify(item, null, 2) + "\n");
  }
  outputs.set(path.join(publicDir, "llms.txt"), buildLlms(items, version));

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

  console.log(`registry: ${items.length} blocks (all free MIT with source) -> public/registry.json, public/registry/*.json, public/llms.txt`);
}

function buildLlms(items, version) {
  const lines = [];
  lines.push("# GridUI");
  lines.push("");
  lines.push("> Connected back-office blocks for React + Tailwind CSS, copy-in like shadcn/ui.");
  lines.push("> Arabic RTL and English are built into every block. You copy the source, you own it,");
  lines.push("> you rebrand it with CSS variables. Every block and page is free under MIT.");
  lines.push("> Advanced blocks and complete pages are included with full source.");
  lines.push("");
  lines.push(`Version: ${version}. Registry index: /registry.json — one item per block at /registry/<name>.json`);
  lines.push("");
  lines.push("## Install (pick one)");
  lines.push("");
  lines.push("GridUI CLI (copies FREE source into src/components/gridui/, resolves block dependencies):");
  lines.push("  npx gridui init                 # theme CSS (5 themes) + config + blocks folder");
  lines.push("  npx gridui list                 # every free block");
  lines.push("  npx gridui info <name>          # details for one block");
  lines.push("  npx gridui add <name>           # one free block, e.g. npx gridui add resource-table");
  lines.push("  npx gridui add all              # every block, all free MIT");
  lines.push("  npx gridui add <name> --dir src/ui/gridui --force");
  lines.push("");
  lines.push("shadcn CLI (same registry, hosted; free blocks only — Pro items have no files):");
  lines.push(`  npx shadcn@latest add ${HOMEPAGE}/registry/<name>.json`);
  lines.push("");
  lines.push("Manual (free blocks): fetch /registry/<name>.json, write files[].content to files[].target,");
  lines.push("install files' npm `dependencies`, and repeat for `registryDependencies`.");
  lines.push("Every item includes its full source in `files[].content`.");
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
    {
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
  lines.push("- Every block is free MIT: copy the source from the registry or CLI.");
  lines.push("- Never copy index.ts — it is a demo barrel, not a block.");
  lines.push("");
  lines.push("## Licence & credit");
  lines.push("");
  lines.push("License: MIT for every block and page.");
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
