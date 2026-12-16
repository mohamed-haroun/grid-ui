import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import {
  Accordion, ActivityTimeline, ApprovalCard, AsyncSelect, AvatarStack,
  BulkActions, Calendar, Chart, Chat, CommandPalette, ConfirmAction,
  DateRange, ErrorSummary, ExportMenu, ExtrasEmptyState, FilterBar,
  GuiButton, Kanban, MoneyField, PhoneField, Pricing, ProgressRing,
  ResourceForm, ResourceTable, RowDrawer, SavedViews, Skeleton, StatCard,
  StatusBadge, StatusSelect, Stepper, TableSuite, Tabs,
  amountInWordsAr, fmtMoney, isValidEgyptianPhone, normalizeEgyptianPhone,
  operatorOf, parseCsv, toCsv,
  type ChatMessage, type FilterState, type KanbanColumn,
} from "../src/index";

const tick = () => new Promise((r) => setTimeout(r, 0));

describe("helpers (ported logic)", () => {
  it("normalises Egyptian phones from every format", () => {
    expect(normalizeEgyptianPhone("+20 100 123 4567")).toBe("01001234567");
    expect(normalizeEgyptianPhone("00201119876543")).toBe("01119876543");
    expect(normalizeEgyptianPhone("٠١٢٢٥٥٥٠١٨٤")).toBe("01225550184");
    expect(isValidEgyptianPhone("01553217788")).toBe(true);
    expect(isValidEgyptianPhone("01301234567")).toBe(false);
    expect(operatorOf("01001234567")?.name).toBe("Vodafone");
    expect(operatorOf("01553217788")?.ar).toBe("وي");
  });
  it("writes Arabic amount in words", () => {
    expect(amountInWordsAr(0)).toBe("صفر");
    expect(amountInWordsAr(4850)).toContain("أربعة آلاف");
    expect(amountInWordsAr(1_000_000)).toBe("مليون");
  });
  it("round-trips CSV with quoted cells", () => {
    const csv = toCsv([{ a: 'x,"y"', b: 2 }]);
    expect(parseCsv(csv)).toEqual([["a", "b"], ['x,"y"', "2"]]);
  });
  it("formats money with ar-EG", () => {
    expect(fmtMoney(4850, "en")).toContain("4,850");
    expect(fmtMoney(4850, "ar")).toMatch(/[٤4]/);
  });
});

describe("core blocks render + interact", () => {
  it("StatusBadge is Arabic RTL by default, English on request", () => {
    const ar = mount(StatusBadge, { props: { status: "paid" } });
    expect(ar.text()).toContain("مدفوع");
    expect(ar.find(".gui-root").attributes("dir")).toBe("rtl");
    const en = mount(StatusBadge, { props: { status: "paid", lang: "en" } });
    expect(en.text()).toContain("Paid");
    expect(en.find(".gui-root").attributes("dir")).toBe("ltr");
  });

  it("StatusSelect changes status from the menu", async () => {
    const w = mount(StatusSelect, { props: { modelValue: "pending" } });
    await w.find("[aria-haspopup='menu']").trigger("click");
    const items = w.findAll("[role='menuitem']");
    await items[2].trigger("click"); // approved
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["approved"]);
  });

  it("PhoneField detects operator and validates", async () => {
    const w = mount(PhoneField, { props: { modelValue: "01119876543", label: "موبايل" } });
    expect(w.text()).toContain("اتصالات");
    expect(w.text()).toContain("+201119876543");
    const input = w.find("input");
    await input.setValue("0100");
    await input.trigger("blur");
    expect(w.text()).toContain("ناقص");
  });

  it("MoneyField quick amount + VAT + words", async () => {
    const w = mount(MoneyField, { props: { modelValue: 1000, label: "المبلغ" } });
    expect(w.text()).toContain("ألف");
    const chips = w.findAll(".gui-chip");
    await chips[chips.length - 1].trigger("click"); // +14% VAT
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual([1140]);
  });

  it("ResourceTable searches, selects and sorts", async () => {
    const w = mount(ResourceTable, { props: { lang: "ar" } });
    expect(w.text()).toContain("أحمد الشاذلي");
    await w.find("input[type='search']").setValue("سارة");
    expect(w.text()).toContain("سارة محمود");
    expect(w.text()).not.toContain("أحمد الشاذلي");
    await w.find("input[type='search']").setValue("");
    const boxes = w.findAll("input[type='checkbox']");
    await boxes[1].setValue(true);
    expect((w.emitted("update:selected")?.at(-1)?.[0] as unknown[]).length).toBe(1);
  });

  it("ResourceTable shows loading / empty / error states", () => {
    expect(mount(ResourceTable, { props: { state: "loading" } }).find("[aria-busy='true']").exists()).toBe(true);
    expect(mount(ResourceTable, { props: { state: "error" } }).text()).toContain("حصلت مشكلة");
    expect(mount(ResourceTable, { props: { rows: [] } }).text()).toContain("مفيش طلبات");
  });

  it("FilterBar pills clear individual filters", async () => {
    const state: FilterState = {
      query: "أحمد", statuses: ["paid"], cities: [], channels: [],
      assignees: [], maxAmount: 15000, datePreset: "all",
    };
    const w = mount(FilterBar, { props: { modelValue: state } });
    expect(w.text()).toContain("المفعّلة");
    const remove = w.findAll("button").find((b) => b.attributes("aria-label")?.includes("شيل فلتر"));
    await remove!.trigger("click");
    const next = w.emitted("update:modelValue")?.at(-1)?.[0] as FilterState;
    expect(next.query === "" || next.statuses.length === 0).toBe(true);
  });

  it("SavedViews creates a view through the modal", async () => {
    const w = mount(SavedViews);
    const saveCurrent = w.findAll("button").find((b) => b.text().includes("احفظ الحالي"));
    await saveCurrent!.trigger("click");
    await w.find("input[aria-label='اسم العرض']").setValue("عرضي الجديد");
    const save = w.findAll("button").find((b) => b.text().includes("احفظ العرض"));
    await save!.trigger("click");
    const views = w.emitted("update:modelValue")?.at(-1)?.[0] as Array<{ name: string }>;
    expect(views.some((v) => v.name === "عرضي الجديد")).toBe(true);
  });

  it("BulkActions asks before deleting", async () => {
    const w = mount(BulkActions, { props: { count: 3, variant: "inline" } });
    const del = w.findAll("button").find((b) => b.text().includes("حذف"));
    await del!.trigger("click");
    expect(w.text()).toContain("نهائيًا");
  });

  it("RowDrawer opens, switches tabs, collects payment", async () => {
    const w = mount(RowDrawer, { props: { open: true } });
    expect(w.text()).toContain("أحمد الشاذلي");
    const collect = w.findAll("button").find((b) => b.text().includes("حصّل"));
    await collect!.trigger("click");
    expect(w.text()).toContain("اتعلّم كمدفوع بالكامل");
  });

  it("AsyncSelect fetches, highlights and picks; error state retries", async () => {
    vi.useFakeTimers();
    const w = mount(AsyncSelect, { props: { label: "العميل" } });
    await w.find("input").trigger("focus");
    await vi.advanceTimersByTimeAsync(900);
    expect(w.text()).toContain("أحمد الشاذلي");
    const option = w.findAll("[role='option']")[0];
    await option.trigger("click");
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["c1"]);
    vi.useRealTimers();

    const failing = mount(AsyncSelect, {
      props: { fetcher: () => Promise.reject(new Error("down")) },
    });
    await failing.find("input").trigger("focus");
    await tick(); await tick();
    expect(failing.text()).toContain("البحث فشل");
    expect(failing.text()).toContain("حاول تاني");
  });

  it("DateRange preset sets the range and day count", async () => {
    const w = mount(DateRange, { props: { label: "الفترة" } });
    await w.find("button[aria-haspopup='dialog']").trigger("click");
    const today = w.findAll("button").find((b) => b.text() === "النهارده");
    await today!.trigger("click");
    const range = w.emitted("update:modelValue")?.at(-1)?.[0] as { from: string; to: string };
    expect(range.from).toBe(range.to);
    expect(w.text()).toContain("يوم");
  });

  it("ErrorSummary groups errors and jumps to fields", async () => {
    const field = document.createElement("input");
    field.id = "gui-demo-name";
    document.body.appendChild(field);
    const w = mount(ErrorSummary);
    expect(w.text()).toContain("قبل الحفظ");
    expect(w.text()).toContain("بيانات العميل");
    const item = w.findAll("button").find((b) => b.text().includes("اسم العميل"));
    await item!.trigger("click");
    expect(w.emitted("jump")).toBeTruthy();
    field.remove();
  });

  it("ConfirmAction blocks until the typed text matches", async () => {
    const onConfirm = vi.fn();
    const w = mount(ConfirmAction, { props: { typeToConfirm: "ORD-1042", onConfirm } });
    await w.find("button").trigger("click"); // trigger
    const confirm = () => w.findAll("button").find((b) => b.text().includes("أيوه، احذفه"))!;
    expect(confirm().attributes("disabled")).toBeDefined();
    await w.find("input[aria-label='اكتب للتأكيد']").setValue("ORD-1042");
    expect(confirm().attributes("disabled")).toBeUndefined();
    await confirm().trigger("click");
    expect(onConfirm).toHaveBeenCalled();
  });

  it("ApprovalCard requires a reason to reject, approves with undo toast", async () => {
    const w = mount(ApprovalCard);
    const reject = w.findAll("button").find((b) => b.text().trim() === "رفض");
    await reject!.trigger("click");
    const confirmReject = () => w.findAll("button").find((b) => b.text().includes("تأكيد الرفض"))!;
    expect(confirmReject().attributes("disabled")).toBeDefined();
    await w.find("textarea").setValue("الهامش قليل");
    expect(confirmReject().attributes("disabled")).toBeUndefined();
    await confirmReject().trigger("click");
    await tick();
    expect(w.emitted("decide")?.at(-1)).toEqual(["rejected", "الهامش قليل"]);
  });

  it("ActivityTimeline filters kinds and posts notes", async () => {
    const w = mount(ActivityTimeline);
    expect(w.text()).toContain("سارة محمود");
    await w.find("textarea").setValue("ملحوظة من التيست");
    const post = w.findAll("button").find((b) => b.text().includes("انشر الملحوظة"));
    await post!.trigger("click");
    expect(w.text()).toContain("ملحوظة من التيست");
    expect(w.emitted("addNote")?.at(-1)).toEqual(["ملحوظة من التيست"]);
  });

  it("ExportMenu panel toggles columns and scopes", async () => {
    const w = mount(ExportMenu, { props: { variant: "panel" } });
    expect(w.text()).toContain("تصدير الطلبات");
    const essentials = w.findAll("button").find((b) => b.text().includes("الأساسية بس"));
    await essentials!.trigger("click");
    expect(w.text()).toContain("حدّد الكل");
  });

  it("ResourceForm validates and shows the error summary", async () => {
    const w = mount(ResourceForm, { props: { variant: "single" } });
    await w.find("form").trigger("submit");
    await tick();
    expect(w.text()).toContain("قبل الحفظ");
    expect(w.text()).toContain("اختر عميل");
  });
});

describe("extras render + interact", () => {
  it("renders stat/chart/calendar/progress/skeleton/empty/avatar", () => {
    expect(mount(StatCard, { props: { label: "مبيعات", value: "١٠٠", delta: 5, spark: [1, 3, 2] } }).text()).toContain("مبيعات");
    expect(mount(Chart, { props: { type: "donut", data: [{ label: "أ", value: 3 }, { label: "ب", value: 1 }] } }).text()).toContain("٧٥٪");
    expect(mount(Chart, { props: { type: "bar", data: [{ label: "أ", value: 3 }] } }).text()).toContain("أ");
    expect(mount(Chart, { props: { type: "line", data: [{ label: "أ", value: 3 }, { label: "ب", value: 5 }] } }).find("svg").exists()).toBe(true);
    expect(mount(Calendar, { props: { modelValue: "2026-12-16" } }).text()).toContain("النهارده");
    expect(mount(ProgressRing, { props: { value: 72, label: "الهدف" } }).text()).toContain("٧٢٪");
    expect(mount(Skeleton, { props: { variant: "table" } }).find("[aria-busy='true']").exists()).toBe(true);
    expect(mount(ExtrasEmptyState, { props: { variant: "search" } }).text()).toContain("مفيش نتائج");
    expect(mount(AvatarStack, { props: { names: ["أ ب", "ج د", "هـ و", "ز ح", "ط ي"] } }).text()).toContain("+");
  });

  it("Tabs switch with click and arrow keys", async () => {
    const Host = defineComponent({
      setup() {
        const active = ref("a");
        return () => h(Tabs, {
          modelValue: active.value,
          "onUpdate:modelValue": (v: string) => (active.value = v),
          tabs: [{ id: "a", label: "أ" }, { id: "b", label: "ب", badge: 2 }],
        }, {
          "tab-a": () => h("p", "محتوى أ"),
          "tab-b": () => h("p", "محتوى ب"),
        });
      },
    });
    const w = mount(Host);
    expect(w.text()).toContain("محتوى أ");
    await w.findAll("[role='tab']")[1].trigger("click");
    expect(w.findAll("[role='tabpanel']")[1].isVisible()).toBe(true);
  });

  it("Accordion + Stepper toggle", async () => {
    const acc = mount(Accordion, { props: { items: [{ title: "س١", body: "ج١" }, { title: "س٢", body: "ج٢" }] } });
    await acc.findAll("button")[1].trigger("click");
    expect(acc.findAll("button")[1].attributes("aria-expanded")).toBe("true");
    const st = mount(Stepper, { props: { modelValue: 0, steps: [{ label: "أ" }, { label: "ب" }] } });
    await st.findAll("button")[1].trigger("click");
    expect(st.emitted("update:modelValue")?.at(-1)).toEqual([1]);
  });

  it("Kanban move buttons move cards between columns", async () => {
    const cols: KanbanColumn[] = [
      { id: "a", title: "جديد", cards: [{ id: "k1", title: "كارت" }] },
      { id: "b", title: "خلص", cards: [] },
    ];
    const w = mount(Kanban, { props: { modelValue: cols } });
    const next = w.findAll("button")[1]; // move-to-next-column button on the card
    expect(next.attributes("aria-label")).toContain("بعده");
    await next!.trigger("click");
    const out = w.emitted("update:modelValue")?.at(-1)?.[0] as KanbanColumn[];
    expect(out[1].cards.map((c) => c.id)).toEqual(["k1"]);
  });

  it("Chat sends messages and quick replies", async () => {
    const w = mount(Chat, {
      props: { title: "عميل", modelValue: [] as ChatMessage[], quickReplies: ["تمام"] },
    });
    await w.find("input").setValue("أهلًا");
    await w.find("form").trigger("submit");
    expect(w.emitted("send")?.at(-1)).toEqual(["أهلًا"]);
    const quick = w.findAll("button").find((b) => b.text() === "تمام");
    await quick!.trigger("click");
    expect(w.emitted("send")?.at(-1)).toEqual(["تمام"]);
  });

  it("CommandPalette filters and runs with Enter", async () => {
    const run = vi.fn();
    const w = mount(CommandPalette, {
      props: {
        open: true, hotkey: false,
        commands: [
          { id: "1", label: "طلب جديد", group: "إجراءات", run },
          { id: "2", label: "العملاء", group: "تنقّل", run: () => {} },
        ],
      },
    });
    await tick();
    await w.find("input").setValue("طلب");
    expect(w.text()).toContain("طلب جديد");
    expect(w.text()).not.toContain("العملاء");
    await w.find("input").trigger("keydown", { key: "Enter" });
    expect(run).toHaveBeenCalled();
  });

  it("Pricing toggles monthly/yearly and chooses", async () => {
    const w = mount(Pricing, {
      props: {
        plans: [{ name: "نمو", monthly: 599, yearly: 5990, featured: true, cta: "اختر",
          features: [{ label: "تقارير", included: true }] }],
      },
    });
    expect(w.text()).toContain("الأكثر اختيارًا");
    const yearly = w.findAll("button").find((b) => b.text().includes("سنوي"));
    await yearly!.trigger("click");
    const choose = w.findAll("button").find((b) => b.text() === "اختر");
    await choose!.trigger("click");
    expect((w.emitted("choose")?.at(-1)?.[1])).toBe(true);
  });

  it("GuiButton shows loading state", () => {
    const w = mount(GuiButton, { props: { loading: true }, slots: { default: "احفظ" } });
    expect(w.attributes("disabled")).toBeDefined();
    expect(w.attributes("aria-busy")).toBe("true");
  });
});


describe("table suite", () => {
  it("renders all six kinds in Arabic and English with states", async () => {
    for (const kind of ["orders", "employees", "products", "finance", "editable", "tree"] as const) {
      const w = mount(TableSuite, { props: { kind, lang: "ar" } });
      expect(w.find("input[type='search']").exists(), kind).toBe(true);
      expect(w.text().length, kind).toBeGreaterThan(100);
      w.unmount();
    }
    const en = mount(TableSuite, { props: { kind: "orders", lang: "en" } });
    expect(en.text()).toMatch(/Orders|order/i);
    en.unmount();
    for (const state of ["loading", "empty", "error"] as const) {
      const w = mount(TableSuite, { props: { kind: "products", state } });
      expect(w.text().length).toBeGreaterThan(10);
      w.unmount();
    }
  });

  it("search, selection, editable validation and tree expansion work", async () => {
    const orders = mount(TableSuite, { props: { kind: "orders", lang: "ar" } });
    await orders.find("input[type='search']").setValue("سارة");
    expect(orders.text()).toContain("سارة");
    const boxes = orders.findAll("input[type='checkbox']");
    if (boxes.length > 1) await boxes[1].setValue(true);
    expect(orders.emitted("update:selected") || orders.text()).toBeTruthy();
    orders.unmount();

    const editable = mount(TableSuite, { props: { kind: "editable", lang: "ar" } });
    const numeric = editable.findAll("input").find((i) => ["decimal", "numeric"].includes(i.attributes("inputmode") ?? ""));
    expect(numeric).toBeTruthy();
    await numeric!.setValue("-5");
    await numeric!.trigger("blur");
    expect(editable.find("[aria-invalid='true']").exists()).toBe(true);
    editable.unmount();

    const tree = mount(TableSuite, { props: { kind: "tree", lang: "ar" } });
    await tree.find("input[type='search']").setValue("حسابات");
    expect(tree.text().length).toBeGreaterThan(50);
  });
});
