/**
 * GridUI tests — extras, registry metadata, the CLI, and Pro protection.
 * Pro source is NOT in the free package (private pro-src/), so there are
 * deliberately no Pro component tests here: instead these tests prove no
 * Pro code leaks into the registry, llms.txt, CLI, catalog, or bundle.
 * Run with vitest + jsdom + @testing-library/react:
 *   npm i -D vitest jsdom @testing-library/react
 *   npx vitest run tests/gridui.test.tsx
 * (vite.config.ts needs test: { environment: "jsdom" } — or pass --environment jsdom.)
 */
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, readdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import React from "react"; // classic JSX transform safety if vitest runs without the React plugin
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup); // explicit: auto-cleanup needs vitest globals, which we don't assume
import {
  Accordion, AvatarStack, Calendar, Chart, Chat, CommandPalette, EmptyState, Kanban, Pricing,
  ProgressRing, Skeleton, StatCard, Stepper, Tabs, useToast,
} from "../src/registry/gridui/extras";
import { catalog, localProTestMode } from "../src/demo/catalog";
import { EditableTable, EmployeesTable, FinanceTable, OrdersTable, ProductsTable, TreeTable } from "../src/registry/gridui/table-suite";
import { DemoShell } from "../src/demo/shell";
import { canonicalHash, parseRoute } from "../src/demo/router";

const exec = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const runCli = (args: string[], cwd: string) =>
  exec(process.execPath, [path.join(root, "bin/gridui.mjs"), ...args], { cwd });

describe("extras", () => {
  it("stat card renders all three variants with delta", () => {
    render(
      <div>
        <StatCard label="Revenue" value="EGP 27,600" delta={18.4} spark={[1, 3, 2, 5]} />
        <StatCard variant="gradient" label="Orders" value="148" delta={-2} />
        <StatCard variant="compact" label="Conversion" value="3.8%" delta={0.6} />
      </div>,
    );
    expect(screen.getByText("Revenue")).toBeTruthy();
    expect(screen.getByText("Orders")).toBeTruthy();
    expect(screen.getByText("Conversion")).toBeTruthy();
    expect(screen.getByText(/18\.4%/)).toBeTruthy();
  });

  it("chart renders bar, line and donut with accessible labels", () => {
    const data = [{ label: "Sat", value: 10 }, { label: "Sun", value: 20 }];
    const { rerender } = render(<Chart type="bar" data={data} />);
    expect(screen.getByRole("img", { name: /Sat: 10/ })).toBeTruthy();
    rerender(<Chart type="line" data={data} />);
    expect(screen.getByRole("img", { name: /Sun: 20/ })).toBeTruthy();
    rerender(<Chart type="donut" data={data} />);
    expect(screen.getByText("Total")).toBeTruthy();
    expect(screen.getByText("67%")).toBeTruthy();
  });

  it("tabs switch panels and accordion opens one item at a time", () => {
    render(
      <div>
        <Tabs tabs={[
          { id: "a", label: "First", content: <p>Panel A</p> },
          { id: "b", label: "Second", badge: 3, content: <p>Panel B</p> },
        ]} />
        <Accordion items={[{ title: "Q1", body: "Answer 1" }, { title: "Q2", body: "Answer 2" }]} />
      </div>,
    );
    expect(screen.getByText("Panel A")).toBeTruthy();
    fireEvent.click(screen.getByRole("tab", { name: /Second/ }));
    expect(screen.getByText("Panel B")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Q2/ }));
    expect(screen.getByRole("button", { name: /Q2/ }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: /Q1/ }).getAttribute("aria-expanded")).toBe("false");
  });

  it("calendar navigates months and selects a day", () => {
    const picked: Date[] = [];
    render(<Calendar value={new Date(2026, 11, 14)} onChange={(d) => picked.push(d)} events={{ "2026-12-20": 2 }} />);
    expect(screen.getByText(/December 2026/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText(/January 2027/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Jump to today" }));
    expect(picked.length).toBe(1);
  });

  it("kanban moves a card with buttons and adds a new card", () => {
    render(
      <Kanban initial={[
        { id: "todo", title: "To do", cards: [{ id: "c1", title: "Pack order #1" }] },
        { id: "done", title: "Done", cards: [] },
      ]} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Move next/ }));
    const done = screen.getByRole("region", { name: "Done" });
    expect(within(done).getByText("Pack order #1")).toBeTruthy();
    const input = screen.getByLabelText("Add card to To do");
    fireEvent.change(input, { target: { value: "Call the courier" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByText("Call the courier")).toBeTruthy();
  });

  it("chat sends a message and quick replies work", () => {
    const sent: string[] = [];
    render(<Chat title="Support" initial={[{ id: "1", from: "them", text: "Hello!" }]}
      quickReplies={["Where is my order?"]} onSend={(text) => sent.push(text)} />);
    fireEvent.click(screen.getByRole("button", { name: "Where is my order?" }));
    expect(sent).toEqual(["Where is my order?"]);
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Thanks" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(sent).toEqual(["Where is my order?", "Thanks"]);
    expect(screen.getByText("Thanks")).toBeTruthy();
  });

  it("command palette filters and runs with Enter", () => {
    const ran: string[] = [];
    render(<CommandPalette open commands={[
      { id: "orders", label: "Go to orders", group: "Navigate", run: () => ran.push("orders") },
      { id: "invoice", label: "New invoice", group: "Create", run: () => ran.push("invoice") },
    ]} />);
    const input = screen.getByLabelText("Search commands");
    fireEvent.change(input, { target: { value: "invoice" } });
    expect(screen.queryByText("Go to orders")).toBeNull();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(ran).toEqual(["invoice"]);
  });

  it("pricing toggles monthly/yearly and reports the chosen plan", () => {
    const chosen: string[] = [];
    render(<Pricing onChoose={(plan, yearly) => chosen.push(`${plan.name}:${yearly}`)} plans={[
      { name: "Starter", monthly: 199, yearly: 1990, cta: "Start free", features: [{ label: "100 orders", included: true }, { label: "API", included: false }] },
      { name: "Growth", monthly: 499, yearly: 4990, featured: true, cta: "Choose Growth", features: [{ label: "Unlimited orders", included: true }] },
    ]} />);
    expect(screen.getByText(/499/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Yearly" }));
    expect(screen.getByText(/4,990/)).toBeTruthy();
    expect(screen.getByText("2 months free")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Choose Growth" }));
    expect(chosen).toEqual(["Growth:true"]);
  });

  it("toast hook pushes and dismisses", () => {
    function Demo() {
      const toast = useToast("en", 60_000);
      return (
        <div>
          <button onClick={() => toast.push("success", "Saved", { body: "All good" })}>Push</button>
          {toast.viewport}
        </div>
      );
    }
    render(<Demo />);
    fireEvent.click(screen.getByRole("button", { name: "Push" }));
    expect(screen.getByText("Saved")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("avatar stack, progress ring, stepper, empty state and skeleton render in Arabic", () => {
    render(
      <div dir="rtl">
        <AvatarStack locale="ar" names={["سلمى عادل", "عمر فتحي", "هنا مصطفى", "كريم نبيل", "دينا سمير", "يوسف عادل"]} max={4} />
        <ProgressRing locale="ar" value={74} label="هدف الشهر" />
        <Stepper current={1} steps={[{ label: "البيانات" }, { label: "الشحن" }, { label: "الدفع" }]} />
        <EmptyState locale="ar" variant="search" />
        <Skeleton locale="ar" variant="table" rows={3} />
      </div>,
    );
    expect(screen.getByText("هدف الشهر")).toBeTruthy();
    expect(screen.getByText("الشحن")).toBeTruthy();
    expect(screen.getByText("ملقيناش نتائج")).toBeTruthy();
    expect(screen.getByRole("status", { name: "جاري التحميل" })).toBeTruthy();
  });
});

const PRO_NAMES = ["approval-queue", "permission-gate", "import-wizard", "settings-billing", "pages"];
/** Distinctive Pro code fingerprints — must never appear in free artifacts. */
const PRO_FINGERPRINTS = [
  "DEMO_QUEUE", "ROLE_LABELS", "SAMPLE_CSV", "BILLING_PLANS", "IMPORT_FIELDS",
  "AppShell", "ApprovalQueue", "PermissionGate", "PermissionMatrix",
  "ImportWizard", "SettingsBilling", "DashboardPage", "OrdersPage",
  "InvoicePage", "LoginPage", "SettingsPage", "ApprovalsPage", "APR-220",
];
const expectNoProFingerprints = (label: string, text: string) => {
  for (const fp of PRO_FINGERPRINTS) {
    expect(text.includes(fp), `${label} must not contain Pro fingerprint ${fp}`).toBe(false);
  }
};

describe("registry + metadata", () => {
  it("registry.json embeds FREE source byte-for-byte; Pro entries are metadata-only locked", async () => {
    const index = JSON.parse(await readFile(path.join(root, "public/registry.json"), "utf8"));
    expect(index.$schema).toContain("registry.json");
    expect(index.name).toBe("gridui");
    expect(Array.isArray(index.items)).toBe(true);
    const names = index.items.map((i: { name: string }) => i.name);
    expect(names).toContain("extras");
    expect(new Set(names).size).toBe(names.length);
    for (const item of index.items) {
      expect(item.type).toMatch(/^registry:/);
      expect(item.title.length).toBeGreaterThan(2);
      expect(item.description.length).toBeGreaterThan(10);
      expect(["free", "pro"]).toContain(item.tier);
      if (item.tier === "pro") {
        // Locked preview: metadata only, absolutely no source.
        expect(item.locked).toBe(true);
        expect(item.files).toEqual([]);
        expect(item.exports).toBeUndefined();
        expect(JSON.stringify(item)).not.toContain("content");
      } else {
        expect(item.files[0].content.length).toBeGreaterThan(200);
        expect(item.files[0].target).toContain("src/components/gridui/");
        const onDisk = await readFile(path.join(root, "src/registry/gridui", path.basename(item.files[0].path)), "utf8");
        expect(item.files[0].content).toBe(onDisk);
      }
    }
  });

  it("tier split: extras free, 17 free core + 4 pro core + pages pro, no index item", async () => {
    const index = JSON.parse(await readFile(path.join(root, "public/registry.json"), "utf8"));
    const extras = index.items.find((i: { name: string }) => i.name === "extras");
    const pages = index.items.find((i: { name: string }) => i.name === "pages");
    expect(extras.tier).toBe("free");
    expect(pages.tier).toBe("pro");
    expect(pages.locked).toBe(true);
    expect(index.items.map((i: { name: string }) => i.name)).not.toContain("index");
    expect(index.items.filter((i: { tier: string }) => i.tier === "pro").map((i: { name: string }) => i.name).sort())
      .toEqual([...PRO_NAMES].sort());
    const core = index.items.filter((i: { name: string }) =>
      !["extras", "pages", "primitives"].includes(i.name));
    expect(core).toHaveLength(22);
    expect(core.filter((i: { tier: string }) => i.tier === "free")).toHaveLength(18);
    expect(extras.titleAr).toContain("إضافات");
    expect(extras.dependencies).toContain("lucide-react");
    expect(extras.exports).toEqual(expect.arrayContaining(["StatCard", "Chart", "Kanban", "Chat", "CommandPalette", "Pricing"]));
    expect(pages.registryDependencies).toContain("extras"); // metadata only
  });

  it("per-item registry files + llms.txt cover every block with no Pro code", async () => {
    const index = JSON.parse(await readFile(path.join(root, "public/registry.json"), "utf8"));
    const llms = await readFile(path.join(root, "public/llms.txt"), "utf8");
    expect(llms).toContain("Husnul Fajri Suhadi");
    expect(llms).toContain("CC BY 4.0");
    expect(llms).toContain("locked preview");
    expect(llms).not.toContain("--pro"); // no flag distributes Pro any more
    expectNoProFingerprints("public/llms.txt", llms);
    for (const item of index.items) {
      const itemText = await readFile(path.join(root, "public/registry", `${item.name}.json`), "utf8");
      expectNoProFingerprints(`public/registry/${item.name}.json`, itemText);
      expect(llms).toContain(`### ${item.name} (`);
      if (item.tier === "free") {
        expect((await stat(path.join(root, "public/registry", `${item.name}.json`))).size).toBeGreaterThan(200);
        expect(llms).toContain(`npx gridui add ${item.name}`);
      } else {
        expect(llms).toContain(`### ${item.name} (Pro — locked preview)`);
        expect(llms).not.toContain(`npx gridui add ${item.name}`);
      }
    }
    expectNoProFingerprints("public/registry.json",
      await readFile(path.join(root, "public/registry.json"), "utf8"));
  });
});

describe("cli", () => {
  it("list shows Pro as locked preview; info <pro> has no install command", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "gridui-"));
    const { stdout: list } = await runCli(["list"], cwd);
    expect(list).toContain("extras");
    expect(list).toContain("[Pro locked ] pages");
    expect(list).toContain("20 free (MIT) · 5 Pro locked preview");
    expect(list).not.toMatch(/\[Free\s+\] index\s/);
    const { stdout: info } = await runCli(["info", "pages"], cwd);
    expect(info).toContain("Pro — locked preview");
    expect(info).toContain("not included in the free GridUI package");
    expect(info).not.toContain("Install:");
    const { stdout: freeInfo } = await runCli(["info", "extras"], cwd);
    expect(freeInfo).toContain("Install: gridui add extras");
    const { stdout: json } = await runCli(["list", "--json"], cwd);
    expectNoProFingerprints("gridui list --json", json);
    const parsed = JSON.parse(json);
    for (const item of parsed.filter((i: { tier: string }) => i.tier === "pro")) {
      expect(item.locked).toBe(true);
      expect(item.content).toBeUndefined();
      expect(item.files).toBeUndefined();
    }
  });

  it("add copies a free block plus dependencies, byte for byte; --dir works", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "gridui-"));
    const { stdout } = await runCli(["add", "approval-card"], cwd);
    expect(stdout).toContain("3 file(s) copied"); // approval-card + primitives + status-badge
    const copied = await readdir(path.join(cwd, "src/components/gridui"));
    expect(copied.sort()).toEqual(["approval-card.tsx", "primitives.tsx", "status-badge.tsx"]);
    const source = await readFile(path.join(root, "src/registry/gridui/approval-card.tsx"), "utf8");
    const target = await readFile(path.join(cwd, "src/components/gridui/approval-card.tsx"), "utf8");
    expect(target).toBe(source);
    const { stdout: again } = await runCli(["add", "approval-card"], cwd);
    expect(again).toContain("0 file(s) copied, 3 kept");
    const { stdout: forced } = await runCli(["add", "approval-card", "--force"], cwd);
    expect(forced).toContain("3 file(s) copied");
    await runCli(["add", "extras", "--dir", "src/ui"], cwd);
    expect(await readdir(path.join(cwd, "src/ui"))).toEqual(["extras.tsx"]);
    await expect(runCli(["add", "does-not-exist"], cwd)).rejects.toThrow(/Unknown block/);
  });

  it("init writes theme CSS + config and is idempotent without --force", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "gridui-"));
    const { stdout } = await runCli(["init"], cwd);
    expect(stdout).toContain("GridUI initialised");
    const css = await readFile(path.join(cwd, "src/components/gridui/gridui.css"), "utf8");
    for (const theme of ["figma-kit", "figma-karoon", "figma-counter", "warm", "dark"]) {
      expect(css).toContain(`data-theme="${theme}"`);
    }
    expect(css).toContain("--gui-brand");
    const config = JSON.parse(await readFile(path.join(cwd, "src/components/gridui/gridui.config.json"), "utf8"));
    expect(config.themes).toHaveLength(5);
    const { stdout: again } = await runCli(["init"], cwd);
    expect(again).toContain("0 file(s) written, 2 kept");
  });

  it("Pro gate: add <pro> refused even with --pro; add all / add all --pro copy free only", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "gridui-"));
    for (const pro of PRO_NAMES) {
      await expect(runCli(["add", pro], cwd)).rejects.toThrow(/locked preview/);
      await expect(runCli(["add", pro, "--pro"], cwd)).rejects.toThrow(/not included in the free GridUI package/);
    }
    await expect(runCli(["add", "index"], cwd)).rejects.toThrow(/not a block/);
    // Refusals copied nothing.
    expect(existsSync(path.join(cwd, "src/components/gridui"))).toBe(false);

    const { stdout } = await runCli(["add", "all"], cwd);
    expect(stdout).toContain("Skipped 5 Pro locked preview block(s)");
    const copied = await readdir(path.join(cwd, "src/components/gridui"));
    for (const pro of [...PRO_NAMES.map((n) => `${n}.tsx`), "index.ts"]) {
      expect(copied).not.toContain(pro);
    }
    expect(copied).toContain("extras.tsx");
    expect(copied).toContain("resource-table.tsx");
    expect(copied).toHaveLength(20); // every free block, nothing else
    expect(copied).toContain("table-suite.tsx");

    const cwd2 = await mkdtemp(path.join(tmpdir(), "gridui-"));
    const { stdout: allPro } = await runCli(["add", "all", "--pro"], cwd2);
    expect(allPro).toContain("--pro does not unlock Pro");
    const copied2 = await readdir(path.join(cwd2, "src/components/gridui"));
    expect(copied2).toHaveLength(20);
    for (const pro of PRO_NAMES.map((n) => `${n}.tsx`)) expect(copied2).not.toContain(pro);
  });
});

describe("table suite", () => {
  it("renders six distinct tables in Arabic and English with states", () => {
    const tables = [
      <OrdersTable key="o" />, <EmployeesTable key="e" />, <ProductsTable key="p" />,
      <FinanceTable key="f" />, <EditableTable key="d" />, <TreeTable key="t" />,
    ];
    for (const table of tables) {
      const view = render(table);
      expect(view.container.querySelector("input[type='search']")).toBeTruthy();
      expect(view.container.textContent!.length).toBeGreaterThan(200);
      view.unmount();
    }
    const en = render(<OrdersTable lang="en" />);
    expect(screen.getByLabelText("Search orders")).toBeTruthy();
    en.unmount();
    for (const state of ["loading", "empty", "error"] as const) {
      const view = render(<ProductsTable state={state} />);
      expect(view.container.textContent!.length).toBeGreaterThan(20);
      view.unmount();
    }
  });

  it("orders search is Arabic-tolerant and selection exposes bulk actions", () => {
    const { container } = render(<OrdersTable />);
    fireEvent.change(screen.getByLabelText("ابحث في الطلبات"), { target: { value: "ريم اشرف" } });
    expect(container.textContent).toContain("ريم أشرف");
    const boxes = container.querySelectorAll("input[type='checkbox']");
    expect(boxes.length).toBeGreaterThan(1);
    fireEvent.click(boxes[1]);
    expect(container.textContent).toMatch(/محدد|تحديد/);
  });

  it("editable validation and tree ancestor search work", () => {
    const editable = render(<EditableTable />);
    const inputs = editable.container.querySelectorAll("input[inputmode='decimal'], input[inputmode='numeric']");
    expect(inputs.length).toBeGreaterThan(0);
    fireEvent.change(inputs[0], { target: { value: "-5" } });
    fireEvent.blur(inputs[0]);
    expect(editable.container.querySelector("[aria-invalid='true']")).toBeTruthy();
    editable.unmount();
    const tree = render(<TreeTable />);
    fireEvent.change(screen.getByLabelText("ابحث في الشجرة"), { target: { value: "جرابات" } });
    expect(tree.container.textContent).toContain("جرابات وحماية");
    expect(tree.container.textContent).toContain("الإلكترونيات");
  });
});

describe("catalog + pro protection", () => {
  it("every catalog card has a tier; Pro cards have no install command; hero count is blocks not cards", () => {
    for (const item of catalog.items) {
      expect(["free", "pro", "test"]).toContain(item.tier);
      if (item.tier !== "free") expect(item.installCommand).toBeUndefined();
      else expect(item.installCommand ?? "").not.toContain("--pro");
    }
    expect(catalog.counts).toEqual({ core: 22, extras: 15, pages: 6 });
    expect(catalog.items.find((i) => i.id === "empty-skeleton")?.title.en).toContain("skeleton");
    expect(catalog.items.filter((i) => i.tier === (localProTestMode ? "test" : "pro"))).toHaveLength(10); // 4 core + 6 pages
    for (const id of ["table-orders", "table-employees", "table-products", "table-finance", "table-editable", "table-tree"]) {
      const item = catalog.items.find((i) => i.id === id)!;
      expect(item.tier).toBe("free");
      expect(item.installCommand).toBe("npx gridui add table-suite");
    }
  });

  it("Pro catalog cards are locked publicly and open only in local test mode", () => {
    const queue = catalog.items.find((i) => i.id === "approval-queue")!;
    const { container, unmount } = render(<div>{queue.render({ locale: "en", dir: "ltr", theme: "warm" })}</div>);
    if (localProTestMode) {
      expect(queue.tier).toBe("test");
      expect(container.textContent).not.toContain("Locked preview");
      expect(container.textContent!.length).toBeGreaterThan(100);
    } else {
      expect(screen.getByText(/Locked preview/)).toBeTruthy();
      expect(screen.getByText(/not included in the free package/)).toBeTruthy();
      expect(screen.getByText(/Bulk approve/)).toBeTruthy();
    }
    unmount();
    const dashboard = catalog.items.find((i) => i.id === "page-dashboard")!;
    const view = render(<div dir="rtl">{dashboard.render({ locale: "ar", dir: "rtl", theme: "warm" })}</div>);
    if (localProTestMode) expect(view.container.textContent).not.toContain("معاينة مقفولة");
    else expect(screen.getByText(/معاينة مقفولة/)).toBeTruthy();
  });

  it("free sources, catalog, barrel and CLI contain no Pro code or Pro imports", async () => {
    for (const rel of ["src/demo/catalog.tsx", "src/registry/gridui/index.ts", "bin/gridui.mjs"]) {
      const text = await readFile(path.join(root, rel), "utf8");
      expectNoProFingerprints(rel, text);
      for (const pro of PRO_NAMES) {
        expect(new RegExp(`from\\s+["'][^"']*${pro}["']`).test(text), `${rel} must not import ${pro}`).toBe(false);
        expect(text.includes(`export * from "./${pro}"`), `${rel} must not re-export ${pro}`).toBe(false);
      }
    }
    const freeFiles = (await readdir(path.join(root, "src/registry/gridui"))).filter((f) => /\.tsx?$/.test(f));
    for (const pro of PRO_NAMES) expect(freeFiles).not.toContain(`${pro}.tsx`);
    for (const file of freeFiles) {
      expectNoProFingerprints(`src/registry/gridui/${file}`,
        await readFile(path.join(root, "src/registry/gridui", file), "utf8"));
    }
  });

  it("package.json files whitelist and .gitignore keep pro-src out of npm/free repo", async () => {
    const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
    expect(Array.isArray(pkg.files)).toBe(true);
    expect(pkg.files.join(" ")).not.toContain("pro-src");
    expect(pkg.files).toEqual(expect.arrayContaining(["bin", "public", "src/registry/gridui"]));
    const gitignore = await readFile(path.join(root, ".gitignore"), "utf8");
    expect(gitignore).toMatch(/^pro-src\/$/m);
    expect(gitignore).toMatch(/^src\/local-pro\/$/m);
  });

  it("shell shows Free/Pro badges, theme switcher (not hidden on mobile) and Skeleton", () => {
    window.history.replaceState(null, "", "/?lang=ar#/");
    const { container } = render(<DemoShell catalog={{
      categories: [{ id: "x", label: { ar: "تصنيف", en: "Cat" } }],
      counts: { core: 22, extras: 15, pages: 6 },
      items: [
        { id: "free-one", categoryId: "x", tier: "free", title: { ar: "مجاني", en: "Free one" },
          description: { ar: "وصف", en: "Desc" }, installCommand: "npx gridui add extras",
          render: ({ locale }) => <Skeleton locale={locale} variant="card" /> },
        { id: "pro-one", categoryId: "x", tier: "pro", title: { ar: "برو", en: "Pro one" },
          description: { ar: "وصف", en: "Desc" },
          render: () => <p>locked preview body</p> },
      ],
    }} />);
    // Home page: honest hero count + theme switcher visible on mobile too.
    expect(screen.getAllByText(/٤٣|43/).length).toBeGreaterThan(0); // honest hero count 22+15+6
    const themes = container.querySelector("#themes");
    expect(themes).toBeTruthy();
    expect(themes!.className).not.toContain("hidden");
    expect(themes!.querySelectorAll("button")).toHaveLength(5);
    // Catalog page (#/catalog): badges + Skeleton card.
    window.location.hash = "#/catalog";
    fireEvent(window, new Event("hashchange"));
    expect(screen.getByText("مجاني · MIT")).toBeTruthy();
    expect(screen.getByText("Pro · معاينة")).toBeTruthy();
    expect(screen.getByRole("status", { name: "جاري التحميل" })).toBeTruthy(); // Skeleton rendered
    window.history.replaceState(null, "", "/");
  });

  it("figma-kit exposes its 7 brands x 3 shapes as a working, persisted switcher", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?theme=figma-kit");
    render(<DemoShell catalog={null} />);
    const bar = screen.getByRole("group", { name: "أوضاع Figma Kit" });
    const brands = within(bar).getAllByRole("button", { name: /لون البراند:/ });
    expect(brands).toHaveLength(7);
    for (const shape of ["مدوّر", "حاد", "كبسولة"]) {
      expect(within(bar).getByRole("button", { name: shape })).toBeTruthy();
    }
    fireEvent.click(within(bar).getByRole("button", { name: "لون البراند: بنفسجي" }));
    fireEvent.click(within(bar).getByRole("button", { name: "كبسولة" }));
    expect(document.documentElement.dataset.theme).toBe("figma-kit");
    expect(document.documentElement.dataset.brand).toBe("violet");
    expect(document.documentElement.dataset.shape).toBe("pill");
    expect(window.localStorage.getItem("gridui-kit-brand")).toBe("violet");
    expect(window.localStorage.getItem("gridui-kit-shape")).toBe("pill");
    window.history.replaceState(null, "", "/");
  });

  it("the three Figma themes are structurally different in CSS, React and Vue", async () => {
    const reactCss = await readFile(path.join(root, "src/styles.css"), "utf8");
    const vueCss = await readFile(path.join(root, "vue/src/styles.css"), "utf8");
    const primitives = await readFile(
      path.join(root, "src/registry/gridui/primitives.tsx"), "utf8");
    for (const css of [reactCss, vueCss, primitives]) {
      // kit signature modes + karoon filled controls + counter mono/ink
      for (const brand of ["indigo", "violet", "green", "teal", "orange", "rose"]) {
        expect(css).toContain(`[data-brand="${brand}"]`);
      }
      expect(css).toContain('[data-shape="sharp"]');
      expect(css).toContain('[data-shape="pill"]');
      expect(css).toContain('[data-theme="figma-karoon"] .gui-check');
      expect(css).toContain('[data-theme="figma-counter"] .gui-num');
      expect(css).toContain("Noto Sans Arabic");
      expect(css).toContain("Manrope");
    }
    // kit and karoon must not share the old identical blue/slate tokens
    const primaryOf = (css: string, theme: string) =>
      css.match(new RegExp(`\\[data-theme="${theme}"\\] \\{[^}]*--primary:(#[0-9a-f]+)`))?.[1];
    expect(primaryOf(reactCss, "figma-kit")).toBe("#2563eb");
    // figma-kit is the default: :root carries it in React + Vue, warm is opt-in
    expect(reactCss).toContain(':root,\n[data-theme="figma-kit"]');
    expect(vueCss).toContain("Defaults = figma-kit values");
    for (const css of [reactCss, vueCss]) {
      expect(css).not.toContain(':root,\n[data-theme="warm"]');
      // Arabic typography layer: tall line boxes, no letter-spacing
      expect(css).toContain('[dir="rtl"] .gui-root{line-height:1.78}');
      expect(css).toContain('html[lang="ar"] .gui-hero-title{line-height:1.34');
    }
    expect(primitives).toContain("figma-kit is the default");
    expect(primitives).toContain('[dir="rtl"] .gui-btn{line-height:1.55');
    expect(primaryOf(reactCss, "figma-karoon")).toBe("#1e40af");
    expect(primaryOf(reactCss, "figma-counter")).toBe("#1c1917");
    expect(reactCss).toContain("not claimed as extracted tokens");
  });

  // Runs for a PUBLIC production build (no local Pro overlay). A local
  // test build intentionally contains Pro for the owner's testing and is
  // never published; public verification rebuilds without the overlay.
  it.skipIf(!existsSync(path.join(root, "dist")) || localProTestMode)("public dist bundle contains no Pro code fingerprints", async () => {
    const walk = async (dir: string): Promise<string[]> => {
      const out: string[] = [];
      for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...await walk(full));
        else out.push(full);
      }
      return out;
    };
    for (const file of await walk(path.join(root, "dist"))) {
      if (!/\.(js|css|html|json|txt)$/.test(file)) continue;
      expectNoProFingerprints(path.relative(root, file), await readFile(file, "utf8"));
    }
  });
});

describe("hash routing (multi-page demo)", () => {
  it("parses every page route and canonicalises legacy hashes", () => {
    expect(parseRoute("")).toEqual({ name: "home" });
    expect(parseRoute("#/")).toEqual({ name: "home" });
    expect(parseRoute("#/catalog")).toEqual({ name: "catalog" });
    expect(parseRoute("#/catalog/")).toEqual({ name: "catalog" });
    expect(parseRoute("#/components/resource-table")).toEqual({
      name: "component", id: "resource-table",
    });
    expect(parseRoute("#/pages")).toEqual({ name: "pages" });
    expect(parseRoute("#/themes")).toEqual({ name: "themes" });
    expect(parseRoute("#/docs")).toEqual({ name: "docs" });
    expect(parseRoute("#/pricing")).toEqual({ name: "pricing" });
    expect(parseRoute("#/nope").name).toBe("not-found");
    // Legacy single-page hashes land on the new pages.
    expect(parseRoute("#docs/resource-table")).toEqual({
      name: "component", id: "resource-table",
    });
    expect(parseRoute("#catalog-resource-table")).toEqual({
      name: "component", id: "resource-table",
    });
    expect(parseRoute("#catalog")).toEqual({ name: "catalog" });
    expect(parseRoute("#theme-gallery")).toEqual({ name: "themes" });
    expect(parseRoute("#setup")).toEqual({ name: "docs" });
    expect(parseRoute("#top")).toEqual({ name: "home" });
    expect(canonicalHash(parseRoute("#docs/resource-table"))).toBe(
      "#/components/resource-table",
    );
    expect(canonicalHash(parseRoute("#/nope"))).toBeNull();
  });

  it("header + mobile menu link every page; pricing invents no Pro price", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/pricing");
    const { container } = render(<DemoShell catalog={catalog} />);
    for (const href of ["#/", "#/catalog", "#/pages", "#/themes", "#/docs", "#/pricing"]) {
      expect(container.querySelector(`a[href="${href}"]`), `nav link ${href}`).toBeTruthy();
    }
    // Mobile menu opens and carries the same page links.
    fireEvent.click(screen.getByRole("button", { name: "افتح القائمة" }));
    const mobileNav = container.querySelector("#mobile-nav");
    expect(mobileNav).toBeTruthy();
    expect(mobileNav!.querySelectorAll("a")).toHaveLength(6);
    // Honest pricing: free MIT + Pro with no announced price, no sale.
    if (localProTestMode) {
      expect(screen.getAllByText(/مجاني للاختبار/).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/مش منشور على GitHub العام/).length).toBeGreaterThan(0);
    } else {
      expect(screen.getByText("السعر لسه ما اتعلنش")).toBeTruthy();
      expect(screen.getByText(/مفيش شراء ولا اشتراك متاح/)).toBeTruthy();
    }
    expect(container.textContent).not.toMatch(/\$\s?149|149\s?ج/);
    // Pro items are listed as locked previews linking to their pages.
    expect(container.querySelector('a[href="#/components/page-dashboard"]')).toBeTruthy();
    window.history.replaceState(null, "", "/");
  });

  it("search (⌘K palette) navigates to the component page", async () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/");
    render(<DemoShell catalog={catalog} />);
    fireEvent.click(screen.getByRole("button", { name: "ابحث عن مكوّن…" }));
    const input = within(screen.getByRole("dialog")).getByLabelText("ابحث وانتقل إلى مكوّن…");
    fireEvent.change(input, { target: { value: "resource-table" } });
    const result = screen
      .getAllByRole("button")
      .find((b) => b.textContent?.includes("جدول بيانات متصل"));
    expect(result).toBeTruthy();
    fireEvent.click(result!);
    expect(window.location.hash).toBe("#/components/resource-table");
    // The component page (lazy docs chunk) renders with a back link.
    expect(await screen.findByText("رجوع للكتالوج")).toBeTruthy();
    window.history.replaceState(null, "", "/");
  });

  it("unknown component id shows a not-found page, not a blank screen", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=en#/components/does-not-exist");
    render(<DemoShell catalog={catalog} />);
    expect(screen.getByText("This page does not exist")).toBeTruthy();
    expect(screen.getByText(/No component with that name/)).toBeTruthy();
    window.history.replaceState(null, "", "/");
  });
});
