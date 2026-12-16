/**
 * GridUI tests — extras, registry metadata, the CLI, and the MIT
 * release: every block/page (including advanced blocks and pages) is
 * MIT-licensed, open in the catalog, embedded in the registry and
 * copyable.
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
import { catalog } from "../src/demo/catalog";
import { EditableTable, EmployeesTable, FinanceTable, OrdersTable, ProductsTable, TreeTable } from "../src/registry/gridui/table-suite";
import { DemoShell } from "../src/demo/shell";
import { BILLING_PLANS, SettingsBilling } from "../src/registry/gridui/settings-billing";
import { MultiStepForm } from "../src/registry/gridui/app-suite";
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
      { name: "Starter", monthly: 199, yearly: 1990, cta: "Start", features: [{ label: "100 orders", included: true }, { label: "API", included: false }] },
      { name: "Growth", monthly: 499, yearly: 4990, featured: true, cta: "Choose Growth", features: [{ label: "2,000 orders", included: true }] },
      { name: "Scale", monthly: 1199, yearly: 11990, cta: "Contact us", features: [{ label: "Unlimited orders", included: true }] },
    ]} />);
    expect(screen.getByText("Starter")).toBeTruthy();
    expect(screen.getByText("Scale")).toBeTruthy();
    expect(screen.getByText(/499/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Yearly" }));
    expect(screen.getByText(/4,990/)).toBeTruthy();
    expect(screen.getByText("2 months included")).toBeTruthy();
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

const ADVANCED_NAMES = ["approval-queue", "permission-gate", "import-wizard", "settings-billing", "pages"];

describe("registry + metadata", () => {
  it("registry.json embeds every source byte-for-byte; all entries MIT", async () => {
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
      expect(item).not.toHaveProperty("tier");
      expect(item.locked).toBeUndefined();
        expect(item.files[0].content.length).toBeGreaterThan(200);
        expect(item.files[0].target).toContain("src/components/gridui/");
        const onDisk = await readFile(path.join(root, "src/registry/gridui", path.basename(item.files[0].path)), "utf8");
        expect(item.files[0].content).toBe(onDisk);
    }
  });

  it("extras, advanced blocks and pages included, no index item, no tier field", async () => {
    const index = JSON.parse(await readFile(path.join(root, "public/registry.json"), "utf8"));
    const names = index.items.map((i: { name: string }) => i.name);
    const extras = index.items.find((i: { name: string }) => i.name === "extras");
    const pages = index.items.find((i: { name: string }) => i.name === "pages");
    expect(extras).not.toHaveProperty("tier");
    expect(pages).not.toHaveProperty("tier");
    expect(pages.locked).toBeUndefined();
    expect(pages.files[0].content).toContain("DashboardPage");
    expect(index.items.map((i: { name: string }) => i.name)).not.toContain("index");
    expect(index.items.every((i: object) => !("tier" in i))).toBe(true);
    expect(names).toEqual(expect.arrayContaining(ADVANCED_NAMES));
    const core = index.items.filter((i: { name: string }) =>
      !["extras", "pages", "primitives"].includes(i.name));
    expect(core).toHaveLength(22);
    expect(core.every((i: object) => !("tier" in i))).toBe(true);
    expect(extras.titleAr).toContain("إضافات");
    expect(extras.dependencies).toContain("lucide-react");
    expect(extras.exports).toEqual(expect.arrayContaining(["StatCard", "Chart", "Kanban", "Chat", "CommandPalette", "Pricing"]));
    expect(pages.registryDependencies).toContain("extras");
  });

  it("per-item registry files + llms.txt cover every block with full source", async () => {
    const index = JSON.parse(await readFile(path.join(root, "public/registry.json"), "utf8"));
    const llms = await readFile(path.join(root, "public/llms.txt"), "utf8");
    expect(llms).toContain("Husnul Fajri Suhadi");
    expect(llms).toContain("CC BY 4.0");
    expect(llms).toContain("Every block and page is under MIT");
    expect(llms).not.toContain("locked preview");
    for (const item of index.items) {
      const itemText = await readFile(path.join(root, "public/registry", `${item.name}.json`), "utf8");
      expect(itemText).toContain("content");
      expect(llms).toContain(`### ${item.name} (`);
        expect((await stat(path.join(root, "public/registry", `${item.name}.json`))).size).toBeGreaterThan(200);
        expect(llms).toContain(`npx gridui add ${item.name}`);
    }
    expect(await readFile(path.join(root, "public/registry.json"), "utf8")).toContain("ApprovalQueue");
  });
});

describe("cli", () => {
  it("list shows every block; info pages has an install command", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "gridui-"));
    const { stdout: list } = await runCli(["list"], cwd);
    expect(list).toContain("extras");
    expect(list).toMatch(/^\s+pages\s/m);
    expect(list).toContain("25 blocks (MIT).");
    expect(list).not.toMatch(/^\s+index\s/m);
    const { stdout: info } = await runCli(["info", "pages"], cwd);
    expect(info).toContain("pages (MIT)");
    expect(info).toContain("Install: gridui add pages");
    const { stdout: extrasInfo } = await runCli(["info", "extras"], cwd);
    expect(extrasInfo).toContain("Install: gridui add extras");
    const { stdout: json } = await runCli(["list", "--json"], cwd);
    expect(json).toContain("approval-queue");
    const parsed = JSON.parse(json);
    expect(parsed.every((i: object) => !("tier" in i))).toBe(true);
  });

  it("add copies a block plus dependencies, byte for byte; --dir works", async () => {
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

  it("advanced blocks and pages copy in full; add all copies everything", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "gridui-"));
    await runCli(["add", "pages"], cwd);
    expect(await readdir(path.join(cwd, "src/components/gridui"))).toContain("pages.tsx");
    await expect(runCli(["add", "index"], cwd)).rejects.toThrow(/not a block/);
    const cwd2 = await mkdtemp(path.join(tmpdir(), "gridui-"));
    const { stdout } = await runCli(["add", "all"], cwd2);
    expect(stdout).not.toContain("Skipped");
    const copied = await readdir(path.join(cwd2, "src/components/gridui"));
    for (const name of ADVANCED_NAMES) expect(copied).toContain(`${name}.tsx`);
    expect(copied).not.toContain("index.ts");
    expect(copied).toHaveLength(25);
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

describe("catalog + MIT release", () => {
  it("every catalog card has an install command and no tier field; hero count is blocks not cards", () => {
    for (const item of catalog.items) {
      expect(item).not.toHaveProperty("tier");
      expect(item.installCommand).toBeTruthy();
    }
    expect(catalog.counts).toEqual({ core: 22, extras: 15, pages: 6 });
    expect(catalog.items.find((i) => i.id === "empty-skeleton")?.title.en).toContain("skeleton");
    expect(catalog.items.filter((i) => ["approval-queue","permission-gate","import-wizard","settings-billing"].includes(i.id) || i.id.startsWith("page-"))).toHaveLength(10);
    for (const id of ["table-orders", "table-employees", "table-products", "table-finance", "table-editable", "table-tree"]) {
      const item = catalog.items.find((i) => i.id === id)!;
      expect(item).not.toHaveProperty("tier");
      expect(item.installCommand).toBe("npx gridui add table-suite");
    }
  });

  it("advanced and page catalog cards render open, not locked", () => {
    const queue = catalog.items.find((i) => i.id === "approval-queue")!;
    const { container, unmount } = render(<div>{queue.render({ locale: "en", dir: "ltr", theme: "warm" })}</div>);
    expect(container.textContent).not.toContain("Locked preview");
    expect(container.textContent!.length).toBeGreaterThan(100);
    unmount();
    const dashboard = catalog.items.find((i) => i.id === "page-dashboard")!;
    const view = render(<div dir="rtl">{dashboard.render({ locale: "ar", dir: "rtl", theme: "warm" })}</div>);
    expect(view.container.textContent).not.toContain("معاينة مقفولة");
    expect(view.container.textContent!.length).toBeGreaterThan(100);
  });

  it("advanced source is public in registry, catalog and barrel", async () => {
    const catalogText = await readFile(path.join(root, "src/demo/catalog.tsx"), "utf8");
    expect(catalogText).toContain("ApprovalQueue");
    const barrel = await readFile(path.join(root, "src/registry/gridui/index.ts"), "utf8");
    for (const name of ADVANCED_NAMES.slice(0, 4)) expect(barrel).toContain(`export * from "./${name}"`);
    expect(barrel).toContain("DashboardPage");
    const files = (await readdir(path.join(root, "src/registry/gridui"))).filter((f) => /\.tsx?$/.test(f));
    for (const name of ADVANCED_NAMES) expect(files).toContain(`${name}.tsx`);
  });

  it("package.json is MIT and .gitignore does not hide advanced source", async () => {
    const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
    expect(pkg.license).toBe("MIT");
    expect(pkg.files).toEqual(expect.arrayContaining(["bin", "public", "src/registry/gridui"]));
    const gitignore = await readFile(path.join(root, ".gitignore"), "utf8");
    expect(gitignore).not.toMatch(/^src\//m);
  });

  it("shell shows catalog cards, theme switcher (not hidden on mobile) and Skeleton", () => {
    window.history.replaceState(null, "", "/?lang=ar#/");
    const { container } = render(<DemoShell catalog={{
      categories: [{ id: "x", label: { ar: "تصنيف", en: "Cat" } }],
      counts: { core: 22, extras: 15, pages: 6 },
      items: [
        { id: "first-one", categoryId: "x", title: { ar: "الأول", en: "First one" },
          description: { ar: "وصف", en: "Desc" }, installCommand: "npx gridui add extras",
          render: ({ locale }) => <Skeleton locale={locale} variant="card" /> },
        { id: "advanced-one", categoryId: "x", title: { ar: "متقدم", en: "Advanced one" },
          description: { ar: "وصف", en: "Desc" },
          render: () => <p>open advanced body</p> },
      ],
    }} />);
    // Home page: honest hero count + theme switcher visible on mobile too.
    expect(screen.getAllByText(/٤٣|43/).length).toBeGreaterThan(0); // honest hero count 22+15+6
    const themes = container.querySelector("#themes");
    expect(themes).toBeTruthy();
    expect(themes!.className).not.toContain("hidden");
    expect(themes!.querySelectorAll("button")).toHaveLength(5);
    // Catalog page (#/catalog): cards + Skeleton, no tier filter.
    window.location.hash = "#/catalog";
    fireEvent(window, new Event("hashchange"));
    expect(screen.getByText("الأول")).toBeTruthy();
    expect(screen.queryByRole("group", { name: "النوع" })).toBeNull();
    expect(screen.getByRole("status", { name: "جاري التحميل" })).toBeTruthy(); // Skeleton rendered
    window.history.replaceState(null, "", "/");
  });

  it("catalog Pricing example and billing plans use Starter/Growth/Scale", () => {
    const pricing = catalog.items.find((i) => i.id === "pricing")!;
    const view = render(<div>{pricing.render({ locale: "en", dir: "ltr", theme: "warm" })}</div>);
    for (const name of ["Starter", "Growth", "Scale"]) {
      expect(within(view.container).getByText(name)).toBeTruthy();
    }
    fireEvent.click(within(view.container).getByRole("button", { name: "Yearly" }));
    expect(within(view.container).getByText("2 months included")).toBeTruthy();
    view.unmount();
    expect(BILLING_PLANS.map((plan) => plan.key)).toEqual(["starter", "growth", "scale"]);
    const billing = render(<SettingsBilling lang="en" />);
    expect(within(billing.container).getByText("Scale")).toBeTruthy();
    billing.unmount();
    const form = render(<MultiStepForm lang="en" initialStep={2} />);
    expect(within(form.container).getByText("Scale")).toBeTruthy();
    form.unmount();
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
      // pill geometry is for buttons/badges only: surfaces stay moderate
      const pill = css.match(/\[data-shape="pill"\]\{([^}]*)\}/)?.[1] ?? "";
      expect(pill).toContain("--btn-radius:999px");
      expect(pill).not.toMatch(/--radius-(sm|md|lg|xl):999px/);
      expect(css).toContain("--gui-radius-menu:min(var(--radius-lg,1rem),1rem)");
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

  it.skipIf(!existsSync(path.join(root, "dist")))("dist bundle contains the open advanced/pages code", async () => {
    const walk = async (dir: string): Promise<string[]> => {
      const out: string[] = [];
      for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...await walk(full));
        else out.push(full);
      }
      return out;
    };
    let bundle = "";
    for (const file of await walk(path.join(root, "dist"))) {
      if (/\.(js|html)$/.test(file)) bundle += await readFile(file, "utf8");
    }
    expect(bundle).toContain("APR-220");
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
    expect(parseRoute("#/license")).toEqual({ name: "license" });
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

  it("header + mobile menu link every page; license page states MIT terms", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/license");
    const { container } = render(<DemoShell catalog={catalog} />);
    for (const href of ["#/", "#/catalog", "#/pages", "#/themes", "#/docs", "#/license"]) {
      expect(container.querySelector(`a[href="${href}"]`), `nav link ${href}`).toBeTruthy();
    }
    // Mobile menu opens and carries the same page links.
    fireEvent.click(screen.getByRole("button", { name: "افتح القائمة" }));
    const mobileNav = container.querySelector("#mobile-nav");
    expect(mobileNav).toBeTruthy();
    expect(mobileNav!.querySelectorAll("a")).toHaveLength(6);
    expect(screen.getAllByText(/ترخيص MIT/).length).toBeGreaterThan(0);
    expect(container.textContent).toContain("إشعار حقوق النشر");
    expect(container.textContent).toContain("«كما هو»");
    expect(container.textContent).not.toMatch(/\$\s?149|149\s?ج/);
    // Advanced/page items are listed open, linking to their pages.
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
