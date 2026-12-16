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
import { ROUTES, canonicalHash, parseRoute } from "../src/demo/router";
import { itemVariants } from "../src/demo/types";
import {
  Alert, AlertTitle, AspectRatio, Badge, Breadcrumb, BreadcrumbItem,
  BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, Carousel, CarouselItem,
  Collapsible, CollapsibleContent, CollapsibleTrigger, Dialog, DialogClose,
  DialogContent, DialogTrigger, DropdownMenu, DropdownMenuItem, InputOTP,
  Label, PaginationBar, Popover, PopoverContent, PopoverTrigger, RadioGroup,
  RadioGroupItem, ScrollArea, Separator, Sheet, SheetClose, SheetContent,
  SheetTrigger, Slider, Table, TableBody, TableCell, TableHead, TableHeader,
  TableRow, Toggle, ToggleGroup, ToggleGroupItem, Tooltip, paginationRange,
} from "../src/registry/gridui/ui-primitives";
import { Button, GuiRoot, Input } from "../src/registry/gridui/primitives";
import { GRIDUI_BLOCKS } from "../src/registry/gridui/index";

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
    expect(index.$schema).toBe("gridui-registry/1");
    expect(index.format).toBe("gridui-registry");
    expect(index.name).toBe("gridui");
    expect(Array.isArray(index.items)).toBe(true);
    const names = index.items.map((i: { name: string }) => i.name);
    expect(names).toContain("extras");
    expect(new Set(names).size).toBe(names.length);
    for (const item of index.items) {
      expect(item.type).toMatch(/^registry:/);
      expect(item.title.length).toBeGreaterThan(1);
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
    expect(names).toEqual(expect.arrayContaining([...ADVANCED_NAMES, "ui-primitives"]));
    const core = index.items.filter((i: { name: string }) =>
      !["extras", "pages", "primitives"].includes(i.name));
    expect(core).toHaveLength(23);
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
        expect(llms).toContain(`node bin/gridui.mjs add ${item.name}`);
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
    expect(list).toContain("26 items, all MIT.");
    expect(list).not.toMatch(/^\s+index\s/m);
    const { stdout: info } = await runCli(["info", "pages"], cwd);
    expect(info).toContain("pages (MIT, suite)");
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
    expect(copied).toHaveLength(26);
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
    expect(catalog.counts).toEqual({ core: 23, extras: 14, pages: 6 });
    expect(catalog.items.find((i) => i.id === "skeleton")?.title.en).toContain("Skeleton");
    expect(catalog.items.find((i) => i.id === "empty-state")).toBeTruthy();
    expect(catalog.items.filter((i) => ["approval-queue","permission-gate","import-wizard","settings-billing"].includes(i.id) || i.id.startsWith("page-"))).toHaveLength(10);
    for (const id of ["table-orders", "table-employees", "table-products", "table-finance", "table-editable", "table-tree"]) {
      const item = catalog.items.find((i) => i.id === id)!;
      expect(item).not.toHaveProperty("tier");
      expect(item.installCommand).toBe("node ../grid-ui/bin/gridui.mjs add table-suite");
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
    expect(pkg.files).toEqual(expect.arrayContaining(["bin", "public/llms.txt", "public/registry.json", "src/registry/gridui"]));
    const gitignore = await readFile(path.join(root, ".gitignore"), "utf8");
    expect(gitignore).not.toMatch(/^src\//m);
  });

  it("shell shows catalog cards, no theme dots in the header, and Skeleton", () => {
    window.history.replaceState(null, "", "/?lang=ar#/");
    const { container } = render(<DemoShell catalog={{
      categories: [{ id: "x", label: { ar: "تصنيف", en: "Cat" } }],
      counts: { core: 22, extras: 15, pages: 6 },
      items: [
        { id: "first-one", categoryId: "x", title: { ar: "الأول", en: "First one" },
          description: { ar: "وصف", en: "Desc" }, installCommand: "node ../grid-ui/bin/gridui.mjs add extras",
          render: ({ locale }) => <Skeleton locale={locale} variant="card" /> },
        { id: "advanced-one", categoryId: "x", title: { ar: "متقدم", en: "Advanced one" },
          description: { ar: "وصف", en: "Desc" },
          render: () => <p>open advanced body</p> },
      ],
    }} />);
    // Home page: honest hero count; theme dots are gone from the
    // header (themes live on the themes page only).
    expect(screen.getAllByText(/٤٣|43/).length).toBeGreaterThan(0); // honest hero count 22+15+6
    expect(container.querySelector("#themes")).toBeNull();
    expect(container.querySelector("header")!.querySelectorAll("button[aria-pressed]")).toHaveLength(0);
    // Catalog page (#/catalog): cards + Skeleton, no tier filter,
    // and exactly one search (the sidebar's) — no catalog filter box.
    window.location.hash = "#/catalog";
    fireEvent(window, new Event("hashchange"));
    expect(screen.getByText("الأول")).toBeTruthy();
    expect(screen.queryByPlaceholderText("صفِّ بالاسم أو الوسم…")).toBeNull();
    expect(screen.getByPlaceholderText("صفِّ العناصر…")).toBeTruthy();
    expect(container.querySelector("header")!.querySelector('button[aria-label="ابحث عن مكوّن…"]')).toBeNull();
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
    window.history.replaceState(null, "", "/?theme=figma-kit#/themes");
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
    // «الأبيض النقي» (pure) is the React default identity: :root
    // carries it; warm and the Figma designs are opt-in themes.
    expect(reactCss).toContain(':root,\nhtml[data-theme="pure"]');
    expect(reactCss).not.toContain(':root,\nhtml[data-theme="warm"]');
    expect(reactCss).not.toContain(':root,\n[data-theme="figma-kit"]');
    for (const token of ["#FFFFFF", "#16161D", "#6E6E7E", "#5B4BDB", "#D64BA0", "#E9E9F0", "#F6F6FA", "#ECE9FF"]) {
      expect(reactCss).toContain(token);
    }
    expect(reactCss).toContain("linear-gradient(90deg,#5B4BDB,#D64BA0)");
    expect(primitives).toContain('[data-theme="pure"]');
    // warm stays available as an opt-in theme, tokens intact.
    for (const token of ["#FAF7F0", "#FFFDF8", "#1C2A24", "#0B6B4F", "#E86A17", "#E7DDCC"]) {
      expect(reactCss).toContain(token);
    }
    expect(vueCss).toContain("#FAF7F0"); // same unified identity in Vue
    for (const css of [vueCss]) {
      // Arabic typography layer: tall line boxes, no letter-spacing
      expect(css).toContain('[dir="rtl"] .gui-root{line-height:1.78}');
      expect(css).toContain('html[lang="ar"] .gui-hero-title{line-height:1.34');
    }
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
      name: "component", id: "resource-table", variant: undefined,
    });
    expect(parseRoute("#/components/button?variant=soft")).toEqual({
      name: "component", id: "button", variant: "soft",
    });
    expect(ROUTES.component("button", "soft")).toBe("#/components/button?variant=soft");
    expect(canonicalHash(parseRoute("#/components/button?variant=soft"))).toBe(
      "#/components/button?variant=soft",
    );
    expect(parseRoute("#/pages")).toEqual({ name: "pages" });
    expect(parseRoute("#/themes")).toEqual({ name: "themes" });
    expect(parseRoute("#/docs")).toEqual({ name: "docs" });
    expect(parseRoute("#/license")).toEqual({ name: "license" });
    expect(parseRoute("#/nope").name).toBe("not-found");
    // Legacy single-page hashes land on the new pages.
    expect(parseRoute("#docs/resource-table")).toEqual({
      name: "component", id: "resource-table", variant: undefined,
    });
    expect(parseRoute("#catalog-resource-table")).toEqual({
      name: "component", id: "resource-table", variant: undefined,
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
    // Internal pages: the mobile menu opens the detailed drawer nav.
    fireEvent.click(screen.getByRole("button", { name: "افتح القائمة" }));
    const drawer = screen.getByRole("dialog", { name: "القائمة" });
    // Drawer = catalog elements only; site links live in the footer.
    expect(drawer.querySelector('a[href="#/themes"]')).toBeNull();
    const pagesHeader = Array.from(drawer.querySelectorAll("button[aria-expanded]")).find(
      (b) => b.textContent?.includes("صفحات كاملة"),
    )!;
    fireEvent.click(pagesHeader);
    expect(drawer.querySelector('a[href="#/components/page-dashboard"]')).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "القائمة" })).toBeNull();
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
    expect(await screen.findByText("رجوع للكتالوج", undefined, { timeout: 8000 })).toBeTruthy();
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

describe("side navigation (internal pages only)", () => {
  const smallCatalog = {
    categories: catalog.categories,
    items: catalog.categories.flatMap((c) =>
      catalog.items.filter((i) => i.categoryId === c.id).slice(0, c.id === "pages" ? 99 : 2),
    ),
  };
  // resource-table must be present for the search/active tests
  if (!smallCatalog.items.some((i) => i.id === "resource-table")) {
    smallCatalog.items.push(smallCatalog.items.find((i) => i.id === "resource-table")!);
  }
  it("home has no sidebar — light topbar links + plain mobile menu", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/");
    const { container } = render(<DemoShell catalog={smallCatalog} />);
    expect(screen.queryByLabelText("التنقل الرئيسي")).toBeNull();
    // No 300px rail (component previews may render their own <aside>).
    expect(container.querySelector('aside[class*="w-[300px]"]')).toBeNull();
    for (const href of ["#/", "#/catalog", "#/pages", "#/themes", "#/docs", "#/license"]) {
      expect(container.querySelector(`header a[href="${href}"]`), `topbar ${href}`).toBeTruthy();
    }
    fireEvent.click(screen.getByRole("button", { name: "افتح القائمة" }));
    const mobileNav = container.querySelector("#mobile-nav");
    expect(mobileNav).toBeTruthy();
    expect(mobileNav!.querySelectorAll("a")).toHaveLength(6);
    expect(screen.queryByRole("dialog", { name: "القائمة" })).toBeNull();
    window.history.replaceState(null, "", "/");
  });

  it("catalog sidebar: catalog elements only — categories with counts, item + page links, collapse works", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/catalog");
    const { container } = render(<DemoShell catalog={smallCatalog} />);
    const nav = screen.getByLabelText("التنقل الرئيسي");
    const groupHeader = (label: string) =>
      Array.from(nav.querySelectorAll<HTMLButtonElement>("button[aria-expanded]")).find(
        (b) => b.textContent?.includes(label),
      )!;
    // Catalog elements only: no site links in the sidebar.
    for (const href of ["#/", "#/docs", "#/themes", "#/license", "#/catalog", "#/pages"]) {
      expect(nav.querySelector(`a[href="${href}"]`), `sidebar ${href}`).toBeNull();
    }
    expect(nav.textContent).toContain("عناصر الكتالوج");
    // Every category (pages included) is a collapsible group carrying its count.
    for (const category of smallCatalog.categories) {
      const header = groupHeader(category.label.ar);
      expect(header, category.id).toBeTruthy();
      const count = smallCatalog.items.filter((i) => i.categoryId === category.id).length;
      expect(header.textContent).toContain(String(count));
    }
    // Primitives start open; collapsing hides its item links.
    const primitives = groupHeader("العناصر الأساسية");
    expect(primitives.getAttribute("aria-expanded")).toBe("true");
    const primItem = smallCatalog.items.find((i) => i.categoryId === "primitives")!;
    expect(nav.querySelector(`a[href="#/components/${primItem.id}"]`)).toBeTruthy();
    fireEvent.click(primitives);
    expect(primitives.getAttribute("aria-expanded")).toBe("false");
    expect(nav.querySelector(`a[href="#/components/${primItem.id}"]`)).toBeNull();
    // Full-pages category lists every page item once opened.
    fireEvent.click(groupHeader("صفحات كاملة"));
    expect(nav.querySelector('a[href="#/pages"]')).toBeNull();
    for (const item of smallCatalog.items.filter((i) => i.categoryId === "pages")) {
      expect(nav.querySelector(`a[href="#/components/${item.id}"]`), item.id).toBeTruthy();
    }
    expect(container.querySelector("aside")!.className).toContain("w-[300px]");
    window.history.replaceState(null, "", "/");
  });

  it("sidebar search filters catalog items, with an empty state", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/catalog");
    const { container } = render(<DemoShell catalog={smallCatalog} />);
    const aside = container.querySelector("aside")!;
    const nav = screen.getByLabelText("التنقل الرئيسي");
    const input = aside.querySelector("input")!;
    fireEvent.change(input, { target: { value: "resource-table" } });
    expect(nav.querySelector('a[href="#/components/resource-table"]')).toBeTruthy();
    expect(nav.querySelector('a[href="#/components/button"]')).toBeNull();
    expect(nav.querySelector('a[href="#/themes"]')).toBeNull();
    fireEvent.change(input, { target: { value: "zzz-no-match" } });
    expect(nav.textContent).toContain("لا عناصر مطابقة في التنقل.");
    // The same single search filters the catalog cards too.
    expect(screen.getByText("لا نتائج مطابقة")).toBeTruthy();
    fireEvent.click(aside.querySelector('button[aria-label="امسح بحث التنقل"]')!);
    expect(nav.querySelector('a[href="#/components/button"]')).toBeTruthy();
    expect(nav.querySelector('a[href="#/themes"]')).toBeNull();
    window.history.replaceState(null, "", "/");
  });

  it("component page: active link marked, its group auto-open, breadcrumb shown", async () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/components/resource-table");
    render(<DemoShell catalog={smallCatalog} />);
    const nav = screen.getByLabelText("التنقل الرئيسي");
    const active = nav.querySelector('a[href="#/components/resource-table"]');
    expect(active).toBeTruthy();
    expect(active!.getAttribute("aria-current")).toBe("page");
    const item = smallCatalog.items.find((i) => i.id === "resource-table")!;
    const category = smallCatalog.categories.find((c) => c.id === item.categoryId)!;
    const header = within(nav).getByRole("button", { name: new RegExp(category.label.ar) });
    expect(header.getAttribute("aria-expanded")).toBe("true");
    const crumb = screen.getByLabelText("مسار التنقل");
    expect(crumb.textContent).toContain("الكتالوج");
    expect(crumb.textContent).toContain(item.title.ar);
    expect(await screen.findByText("رجوع للكتالوج", undefined, { timeout: 8000 })).toBeTruthy();
    // Element page: hero preview first, no on-this-page TOC, little talk.
    const main = document.querySelector("main")!;
    expect(main.innerHTML.indexOf("docs-preview-panel"))
      .toBeLessThan(main.innerHTML.indexOf("docs-install"));
    expect(screen.queryByLabelText("في هذه الصفحة")).toBeNull();
    expect(main.textContent).not.toContain("إشعار حقوق النشر");
    window.history.replaceState(null, "", "/");
  });

  it("mobile drawer closes on navigation and on backdrop click", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/docs");
    render(<DemoShell catalog={smallCatalog} />);
    fireEvent.click(screen.getByRole("button", { name: "افتح القائمة" }));
    const drawer = screen.getByRole("dialog", { name: "القائمة" });
    // Drawer carries catalog elements only — pick the first element link.
    expect(within(drawer).queryByRole("link", { name: /الثيمات/ })).toBeNull();
    const itemLink = drawer.querySelector<HTMLAnchorElement>('a[href^="#/components/"]')!;
    expect(itemLink).toBeTruthy();
    fireEvent.click(itemLink);
    expect(screen.queryByRole("dialog", { name: "القائمة" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "افتح القائمة" }));
    const reopened = screen.getByRole("dialog", { name: "القائمة" });
    fireEvent.click(within(reopened).getByRole("button", { name: "اقفل القائمة" }));
    expect(screen.queryByRole("dialog", { name: "القائمة" })).toBeNull();
    window.history.replaceState(null, "", "/");
  });

  it("sidebar present on pages/themes/docs/license, absent on not-found", () => {
    window.localStorage.clear();
    for (const hash of ["#/pages", "#/themes", "#/docs", "#/license"]) {
      window.history.replaceState(null, "", `/?lang=en${hash}`);
      const { unmount } = render(<DemoShell catalog={smallCatalog} />);
      expect(screen.getByLabelText("Main navigation"), hash).toBeTruthy();
      unmount();
    }
    window.history.replaceState(null, "", "/?lang=en#/nope");
    render(<DemoShell catalog={smallCatalog} />);
    expect(screen.queryByLabelText("Main navigation")).toBeNull();
    window.history.replaceState(null, "", "/");
  });
});


describe("ungrouped catalog + real variants", () => {
  const GROUPED_IDS = [
    "prim-actions", "prim-forms", "prim-overlays", "prim-feedback",
    "prim-navigation", "prim-data", "prim-calendar-command",
    "tabs-accordion", "progress-stepper", "empty-skeleton",
  ];

  it("no grouped cards: unique ids, every element its own page, variants >= 2", () => {
    const ids = catalog.items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const grouped of GROUPED_IDS) {
      expect(ids, grouped).not.toContain(grouped);
    }
    // Split extras exist as their own elements.
    for (const id of ["tabs", "accordion", "progress-ring", "stepper",
      "avatar-stack", "empty-state", "skeleton", "calendar", "command-palette"]) {
      expect(ids, id).toContain(id);
    }
    for (const item of catalog.items) {
      const variants = itemVariants(item);
      expect(variants.length, `${item.id} variants`).toBeGreaterThanOrEqual(2);
      expect(new Set(variants.map((v) => v.name)).size, item.id).toBe(variants.length);
      expect(ROUTES.component(item.id)).toBe(`#/components/${item.id}`);
      for (const variant of variants) {
        expect(ROUTES.component(item.id, variant.name)).toBe(
          `#/components/${item.id}?variant=${variant.name}`,
        );
      }
    }
    const byCategory = (id: string) =>
      catalog.items.filter((i) => i.categoryId === id).length;
    expect(byCategory("primitives")).toBe(32);
    expect(byCategory("extras")).toBe(14);
    expect(catalog.items.length).toBe(87);
  });

  it("every item's first two variants render visibly different previews", () => {
    // Strip per-render generated ids so only real variant differences count.
    const normalize = (html: string) =>
      html.replace(/\s(id|for|name|aria-controls|aria-labelledby|aria-describedby)="[^"]*"/g, "");
    for (const item of catalog.items) {
      const [first, second] = itemVariants(item);
      const renderVariant = (variant: string) => {
        const view = render(
          <div>{item.render({ locale: "en", dir: "ltr", theme: "figma-kit", variant })}</div>,
        );
        const html = normalize(view.container.innerHTML);
        view.unmount();
        return html;
      };
      const a = renderVariant(first.name);
      const b = renderVariant(second.name);
      expect(a.length, `${item.id}:${first.name} renders`).toBeGreaterThan(10);
      expect(b, `${item.id} ${first.name} vs ${second.name}`).not.toBe(a);
    }
  }, 120000);

  it("sidenav: catalog elements only, no variant links; search finds elements", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/catalog");
    const smallCatalog = {
      categories: catalog.categories,
      items: catalog.categories.flatMap((c) =>
        catalog.items.filter((i) => i.categoryId === c.id).slice(0, c.id === "pages" ? 99 : 2),
      ),
    };
    const { container } = render(<DemoShell catalog={smallCatalog} />);
    const nav = screen.getByLabelText("التنقل الرئيسي");
    // One link per element; variants never appear in the sidenav.
    expect(nav.querySelector('a[href="#/components/button"]')).toBeTruthy();
    expect(nav.querySelector('a[href*="?variant="]')).toBeNull();
    expect(within(nav).queryByRole("button", { name: /نسخ/ })).toBeNull();
    // Searching a variant name still surfaces its element (only).
    const input = container.querySelector("aside input")!;
    fireEvent.change(input, { target: { value: "بطاقات" } });
    expect(nav.querySelector('a[href="#/components/resource-table"]')).toBeTruthy();
    expect(nav.querySelector('a[href*="?variant="]')).toBeNull();
    expect(nav.querySelector('a[href="#/components/button"]')).toBeNull();
    window.history.replaceState(null, "", "/");
  });

  it("component page opens on the URL variant; tabs change preview + URL", async () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/components/button?variant=loading");
    const smallCatalog = {
      categories: catalog.categories,
      items: catalog.items.filter((i) => i.categoryId === "primitives").slice(0, 3),
    };
    render(<DemoShell catalog={smallCatalog} />);
    // Docs chunk loads; preview shows the loading variant from the URL.
    expect(await screen.findByText("بيحفظ…", undefined, { timeout: 8000 })).toBeTruthy();
    const loadingTab = screen.getByRole("tab", { name: "تحميل" });
    expect(loadingTab.getAttribute("aria-selected")).toBe("true");
    // Sidenav marks the active element; variants stay on the page.
    const nav = screen.getByLabelText("التنقل الرئيسي");
    const elementLink = nav.querySelector('a[href="#/components/button"]');
    expect(elementLink).toBeTruthy();
    expect(elementLink!.getAttribute("aria-current")).toBe("page");
    expect(nav.querySelector('a[href*="?variant="]')).toBeNull();
    // Picking another variant changes the preview and the URL.
    fireEvent.click(screen.getByRole("tab", { name: "ناعم" }));
    expect(await screen.findByText("تصدير", undefined, { timeout: 8000 })).toBeTruthy();
    expect(window.location.hash).toBe("#/components/button?variant=soft");
    expect(screen.getByRole("tab", { name: "ناعم" }).getAttribute("aria-selected")).toBe("true");
    window.history.replaceState(null, "", "/");
  });
});

describe("ui primitives", () => {
  it("badge tones and a dismissible alert", () => {
    function Demo() {
      const [show, setShow] = React.useState(true);
      return (
        <GuiRoot lang="en">
          <Badge variant="success" dot>Paid</Badge>
          <Badge variant="outline">Draft</Badge>
          {show && (
            <Alert variant="warning" lang="en" onClose={() => setShow(false)}>
              <AlertTitle>Stock is running low</AlertTitle>
            </Alert>
          )}
        </GuiRoot>
      );
    }
    render(<Demo />);
    expect(screen.getByText("Paid")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Stock is running low");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Stock is running low")).toBeNull();
  });

  it("label, separator and table primitives compose", () => {
    const { container } = render(
      <GuiRoot lang="en">
        <Label htmlFor="email" required>Email</Label>
        <Input id="email" type="email" />
        <Separator label="or" />
        <Table caption="Latest orders">
          <TableHeader>
            <TableRow><TableHead>Customer</TableHead><TableHead numeric>Total</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            <TableRow selected><TableCell>Mona Adel</TableCell><TableCell numeric>1,240</TableCell></TableRow>
          </TableBody>
        </Table>
        <AspectRatio ratio={16 / 9}><span>media</span></AspectRatio>
        <ScrollArea lang="en" label="Cities"><p>Cairo</p></ScrollArea>
      </GuiRoot>,
    );
    expect(screen.getByLabelText(/Email/)).toBeTruthy();
    expect(screen.getByText("Latest orders")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Total" })).toBeTruthy();
    expect(container.querySelector("tr[data-selected='true']")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Cities" })).toBeTruthy();
  });

  it("radio group selects by click and arrow keys, RTL aware", () => {
    const picked: string[] = [];
    render(
      <GuiRoot lang="ar">
        <RadioGroup label="طريقة التوصيل" defaultValue="courier"
          onValueChange={(v) => picked.push(v)}>
          <RadioGroupItem value="courier" label="مندوب" />
          <RadioGroupItem value="pickup" label="استلام من الفرع" />
          <RadioGroupItem value="express" label="سريع" />
        </RadioGroup>
      </GuiRoot>,
    );
    const courier = screen.getByRole("radio", { name: /مندوب/ });
    expect(courier.getAttribute("aria-checked")).toBe("true");
    courier.focus();
    fireEvent.keyDown(courier, { key: "ArrowDown" });
    expect(picked).toEqual(["pickup"]);
    expect(screen.getByRole("radio", { name: /استلام/ }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("radio", { name: /سريع/ }));
    expect(picked).toEqual(["pickup", "express"]);
  });

  it("slider is a real slider: keyboard, range thumbs, aria values", () => {
    const seen: number[][] = [];
    render(
      <GuiRoot lang="en">
        <Slider lang="en" label="Max price" defaultValue={100} min={0} max={200} step={10}
          showValue onValueChange={(v) => seen.push(v)} />
        <Slider lang="en" label="Price range" defaultValue={[20, 80]} min={0} max={100} step={5} />
      </GuiRoot>,
    );
    const thumb = screen.getByRole("slider", { name: "Max price" });
    expect(thumb.getAttribute("aria-valuenow")).toBe("100");
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(seen.at(-1)).toEqual([110]);
    fireEvent.keyDown(thumb, { key: "End" });
    expect(seen.at(-1)).toEqual([200]);
    const rangeThumbs = screen.getAllByRole("slider", { name: /Price range/ });
    expect(rangeThumbs).toHaveLength(2);
    fireEvent.keyDown(rangeThumbs[0], { key: "ArrowRight" });
    expect(rangeThumbs[0].getAttribute("aria-valuenow")).toBe("25");
  });

  it("toggle and toggle group report pressed state", () => {
    const groups: Array<string | string[]> = [];
    render(
      <GuiRoot lang="en">
        <Toggle>Bold</Toggle>
        <ToggleGroup type="multiple" label="Formatting" defaultValue={["italic"]}
          onValueChange={(v) => groups.push(v)}>
          <ToggleGroupItem value="bold">B</ToggleGroupItem>
          <ToggleGroupItem value="italic">I</ToggleGroupItem>
        </ToggleGroup>
      </GuiRoot>,
    );
    const bold = screen.getByRole("button", { name: "Bold" });
    expect(bold.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(bold);
    expect(bold.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(groups.at(-1)).toEqual(["italic", "bold"]);
  });

  it("breadcrumb and pagination bar navigate with smart gaps", () => {
    expect(paginationRange(4, 12)).toEqual([1, "ellipsis", 3, 4, 5, "ellipsis", 12]);
    expect(paginationRange(1, 3)).toEqual([1, 2, 3]);
    const pages: number[] = [];
    render(
      <GuiRoot lang="en">
        <Breadcrumb lang="en">
          <BreadcrumbItem><BreadcrumbLink href="#/">Home</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator lang="en" />
          <BreadcrumbItem><BreadcrumbPage>Order #1042</BreadcrumbPage></BreadcrumbItem>
        </Breadcrumb>
        <PaginationBar lang="en" page={4} totalPages={12}
          onPageChange={(p) => pages.push(p)} />
      </GuiRoot>,
    );
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();
    expect(screen.getByText("Order #1042").getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "Page 4" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Page 5" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(pages).toEqual([5, 5]);
  });

  it("tooltip shows on focus and hides on Escape; popover traps its flow", () => {
    render(
      <GuiRoot lang="en">
        <Tooltip content="Exports CSV with clean Arabic headers">
          <Button>Export</Button>
        </Tooltip>
        <Popover>
          <PopoverTrigger><Button>Quick filter</Button></PopoverTrigger>
          <PopoverContent label="Quick filter">
            <p>Paid orders only</p>
            <Button>Apply</Button>
          </PopoverContent>
        </Popover>
      </GuiRoot>,
    );
    const exportBtn = screen.getByRole("button", { name: "Export" });
    fireEvent.focus(exportBtn);
    expect(screen.getByRole("tooltip").textContent).toContain("Exports CSV");
    fireEvent.keyDown(exportBtn, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();

    const trigger = screen.getByRole("button", { name: "Quick filter" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Quick filter" })).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(screen.getByRole("button", { name: "Apply" }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Quick filter" })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("collapsible expands with aria wiring", () => {
    render(
      <GuiRoot lang="en">
        <Collapsible>
          <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
          <CollapsibleContent><p>Same-day in Cairo</p></CollapsibleContent>
        </Collapsible>
      </GuiRoot>,
    );
    const trigger = screen.getByRole("button", { name: /Shipping details/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("region", { name: /Shipping details/ })).toBeTruthy();
  });

  it("input OTP types, pastes, backspaces and completes", () => {
    const completed: string[] = [];
    render(
      <GuiRoot lang="en">
        <InputOTP lang="en" length={6} onComplete={(c) => completed.push(c)} />
      </GuiRoot>,
    );
    const slots = screen.getAllByLabelText(/Digit \d of 6/) as HTMLInputElement[];
    expect(slots).toHaveLength(6);
    fireEvent.change(slots[0], { target: { value: "1" } });
    fireEvent.change(slots[1], { target: { value: "2" } });
    expect(slots[0].value).toBe("1");
    fireEvent.paste(slots[2], { clipboardData: { getData: () => "3456" } });
    expect(completed).toEqual(["123456"]);
    fireEvent.keyDown(slots[5], { key: "Backspace" });
    expect(slots[5].value).toBe("6"); // first backspace clears via change path
  });

  it("carousel moves by arrows, dots and keyboard, in Arabic too", () => {
    render(
      <GuiRoot lang="ar">
        <Carousel lang="ar" loop label="عروض المتجر">
          <CarouselItem><p>خصم نهاية الأسبوع</p></CarouselItem>
          <CarouselItem><p>منتجات جديدة</p></CarouselItem>
          <CarouselItem><p>شحن سريع</p></CarouselItem>
        </Carousel>
      </GuiRoot>,
    );
    expect(screen.getByRole("region", { name: "عروض المتجر" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "الشريحة التالية" }));
    expect(screen.getByText(/شريحة 2 من 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "شريحة 3" }));
    expect(screen.getByText(/شريحة 3 من 3/)).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("region", { name: "عروض المتجر" }), { key: "ArrowRight" });
    // RTL: ArrowRight goes back.
    expect(screen.getByText(/شريحة 2 من 3/)).toBeTruthy();
  });

  it("Dialog, Sheet and DropdownMenu familiar names work over GridUI overlays", () => {
    render(
      <GuiRoot lang="en">
        <Dialog>
          <DialogTrigger><Button>Delete product</Button></DialogTrigger>
          <DialogContent lang="en" title="Delete this product?">
            <DialogClose>Yes, delete</DialogClose>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger><Button>Order details</Button></SheetTrigger>
          <SheetContent lang="en" title="Order #1042">
            <SheetClose>Mark delivered</SheetClose>
          </SheetContent>
        </Sheet>
        <DropdownMenu label="Actions" trigger={<Button>Actions menu</Button>}>
          {(close) => <DropdownMenuItem onClick={close}>Print invoice</DropdownMenuItem>}
        </DropdownMenu>
      </GuiRoot>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete product" }));
    expect(screen.getByRole("dialog", { name: /Delete this product/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Yes, delete" }));
    expect(screen.queryByRole("dialog", { name: /Delete this product/ })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Order details" }));
    expect(screen.getByRole("dialog", { name: /Order #1042/ })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: /Order #1042/ })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Actions menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Print invoice" }));
    expect(screen.queryByRole("menuitem", { name: "Print invoice" })).toBeNull();
  });
});

describe("catalog primitives + content", () => {
  it("primitives are the first catalog section, one item per element", () => {
    expect(catalog.categories[0].id).toBe("primitives");
    const prim = catalog.items.filter((i) => i.categoryId === "primitives");
    expect(prim.map((i) => i.id)).toEqual([
      "button", "icon-button", "badge", "avatar", "toggle", "toggle-group",
      "label", "input", "select", "textarea", "checkbox", "switch",
      "radio-group", "slider", "input-otp", "dialog", "sheet",
      "dropdown-menu", "popover", "tooltip", "alert", "progress-bar",
      "toast", "breadcrumb", "pagination", "collapsible", "table-primitives",
      "aspect-ratio", "scroll-area", "carousel", "separator", "card",
    ]);
    // Primitives come before every connected block in the catalog order.
    expect(catalog.items.slice(0, prim.length).every((i) => i.categoryId === "primitives")).toBe(true);
    for (const item of prim) {
      expect(item.installCommand).toBe("node ../grid-ui/bin/gridui.mjs add ui-primitives");
      expect(item.usage).toContain("components/gridui/");
      expect(item.props?.length).toBeGreaterThan(1);
      expect(itemVariants(item).length).toBeGreaterThanOrEqual(2);
      const view = render(<div>{item.render({ locale: "en", dir: "ltr", theme: "figma-kit" })}</div>);
      expect(view.container.innerHTML.length, item.id).toBeGreaterThan(50);
      view.unmount();
    }
    // Honest dynamic counts: core is the registry metadata length.
    expect(catalog.counts?.core).toBe(GRIDUI_BLOCKS.length);
    expect(GRIDUI_BLOCKS[0].name).toBe("ui-primitives");
    expect(GRIDUI_BLOCKS[0].category).toBe("Primitives");
  });

  it("home tells the three-layer story with recipes, no comparison talk", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=ar#/");
    const { container } = render(<DemoShell catalog={catalog} />);
    expect(container.textContent).toContain("في نظام واحد متكامل");
    expect(container.textContent).toContain("ثلاث طبقات، نظام واحد");
    expect(container.textContent).not.toContain("shadcn");
    expect(container.textContent).toContain("لوحة طلبات متجر");
    expect(container.textContent).toContain("ابدأ من العناصر الأساسية");
    window.history.replaceState(null, "", "/");
  });

  it("docs carry install steps and the name index in English", () => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/?lang=en#/docs");
    const { container } = render(<DemoShell catalog={catalog} />);
    expect(container.textContent).toContain("Component names and where they live");
    expect(container.textContent).not.toContain("shadcn");
    expect(container.textContent).toContain("node ../grid-ui/bin/gridui.mjs add ui-primitives");
    expect(container.textContent).toContain("DropdownMenu with GridUI menu rules");
    window.history.replaceState(null, "", "/");
  });

  it("no banned marketing words in the touched surfaces", async () => {
    const files = [
      "PLAN.md", "src/demo/shell.tsx", "src/demo/catalog.tsx", "src/demo/docs.tsx",
      "src/registry/gridui/ui-primitives.tsx", "src/registry/gridui/index.ts",
    ];
    for (const file of files) {
      let text = await readFile(path.join(root, file), "utf8");
      // Allowed exceptions: the Figma template's name, and Pricing as an
      // example of the user's own app plans.
      text = text.replaceAll("Design System Free UI Kit", "");
      text = text.replace(/\b[Pp]ricing\b/g, "");
      expect(text, file).not.toMatch(/\bfree\b/i);
      expect(text, file).not.toMatch(/مجان/);
      expect(text, file).not.toMatch(/\b[Pp]ro\b/);
      expect(text, file).not.toMatch(/\btier\b/i);
    }
  });
});
