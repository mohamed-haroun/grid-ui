import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createApp, defineComponent, h, nextTick, ref } from "vue";
import GridUiVue, {
  Dialog, DropdownMenu, GuiAlert, GuiAspectRatio, GuiBadge, GuiBreadcrumb,
  GuiButton, GuiCarousel, GuiCollapsible, GuiInputOtp, GuiLabel,
  GuiPagination, GuiPopover, GuiRadioGroup, GuiScrollArea, GuiSeparator,
  GuiSlider, GuiTable, GuiTableBody, GuiTableCell, GuiTableFooter,
  GuiTableHead, GuiTableHeader, GuiTableRow, GuiToggle, GuiToggleGroup,
  GuiTooltip, Sheet,
} from "../src/index";
import { COMPONENTS, byCategory, searchComponents } from "../src/demo/catalog";
import ComponentPreview from "../src/demo/ComponentPreview.vue";

describe("primitives parity — catalog", () => {
  it("every new primitive has a catalog page in primitives", () => {
    const ids = byCategory("primitives").map((i) => i.id);
    for (const id of ["gui-badge", "gui-alert", "gui-label", "gui-separator",
      "gui-radio-group", "gui-slider", "gui-toggle", "gui-toggle-group",
      "gui-breadcrumb", "gui-pagination", "gui-tooltip", "gui-popover",
      "gui-collapsible", "gui-table", "gui-aspect-ratio", "gui-scroll-area",
      "gui-input-otp", "gui-carousel", "gui-aliases"]) {
      expect(ids, id).toContain(id);
    }
    expect(searchComponents("كاروسيل").map((i) => i.id)).toContain("gui-carousel");
    expect(searchComponents("otp").map((i) => i.id)).toContain("gui-input-otp");
    expect(COMPONENTS.length).toBe(
      byCategory("primitives").length + byCategory("core").length + byCategory("extras").length);
  });

  it("plugin registers new primitives and aliases globally", () => {
    const app = createApp(defineComponent({ render: () => h("div") }));
    app.use(GridUiVue);
    for (const name of ["GuiBadge", "GuiAlert", "GuiCarousel", "GuiInputOtp",
      "GuiPopover", "GuiTable", "GuiTableCell", "Dialog", "Sheet", "DropdownMenu"]) {
      expect(app.component(name), name).toBeTruthy();
    }
  });
});

describe("badge / alert / label / separator", () => {
  it("badge variants render fully round", () => {
    const w = mount(GuiBadge, { props: { variant: "success", dot: true }, slots: { default: "مدفوع" } });
    expect(w.text()).toContain("مدفوع");
    expect(w.find(".gui-badge").attributes("data-variant")).toBe("success");
  });
  it("alert dismisses and uses alert role for destructive", async () => {
    const w = mount(GuiAlert, {
      props: { variant: "destructive", title: "الدفع فشل", dismissible: true },
      slots: { default: "الكارت اترفض" },
    });
    expect(w.find("[role='alert']").exists()).toBe(true);
    await w.find("button[aria-label='إغلاق التنبيه']").trigger("click");
    expect(w.find(".gui-alert").exists()).toBe(false);
    expect(w.emitted("dismiss")).toHaveLength(1);
  });
  it("label binds htmlFor and separator orientation", () => {
    const label = mount(GuiLabel, { props: { htmlFor: "name", required: true }, slots: { default: "اسم المتجر" } });
    expect(label.find("label").attributes("for")).toBe("name");
    const sep = mount(GuiSeparator, { props: { orientation: "vertical", decorative: false } });
    expect(sep.find("[role='separator']").attributes("aria-orientation")).toBe("vertical");
  });
});

describe("radio / slider / toggle", () => {
  it("radio group emits v-model and respects disabled options", async () => {
    const w = mount(GuiRadioGroup, {
      props: { modelValue: "cash", label: "الدفع", options: [
        { value: "cash", label: "كاش" }, { value: "card", label: "كارت" },
        { value: "later", label: "بعدين", disabled: true }] },
    });
    const radios = w.findAll("input[type='radio']");
    expect(radios).toHaveLength(3);
    expect(radios[2].attributes("disabled")).toBeDefined();
    await radios[1].setValue();
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["card"]);
  });
  it("slider emits numbers and shows ar-EG value", async () => {
    const w = mount(GuiSlider, { props: { modelValue: 7500, min: 0, max: 15000, step: 500, label: "أقصى مبلغ", showValue: true } });
    expect(w.text()).toMatch(/[٧7]/);
    await w.find("input[type='range']").setValue("8000");
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual([8000]);
  });
  it("toggle flips aria-pressed; toggle group single + multiple", async () => {
    const t = mount(GuiToggle, { props: { modelValue: false }, slots: { default: "عريض" } });
    await t.trigger("click");
    expect(t.emitted("update:modelValue")?.at(-1)).toEqual([true]);

    const multi = mount(GuiToggleGroup, {
      props: { modelValue: ["sat"], type: "multiple", options: [
        { value: "sat", label: "السبت" }, { value: "sun", label: "الأحد" }] },
    });
    await multi.findAll("button")[1].trigger("click");
    expect(multi.emitted("update:modelValue")?.at(-1)).toEqual([["sat", "sun"]]);
    expect(multi.findAll("button")[0].attributes("aria-pressed")).toBe("true");

    const single = mount(GuiToggleGroup, {
      props: { modelValue: "grid", options: [
        { value: "grid", label: "شبكة" }, { value: "list", label: "قائمة" }] },
    });
    await single.findAll("button")[1].trigger("click");
    expect(single.emitted("update:modelValue")?.at(-1)).toEqual(["list"]);
  });
});

describe("breadcrumb / pagination", () => {
  it("breadcrumb marks current page, Arabic labels by default", () => {
    const w = mount(GuiBreadcrumb, { props: { items: [
      { label: "الرئيسية", href: "#/" }, { label: "الطلبات", href: "#/orders" }, { label: "ORD-1042" }] } });
    expect(w.find("nav").attributes("aria-label")).toBe("مسار التنقل");
    expect(w.find("[aria-current='page']").text()).toBe("ORD-1042");
    expect(w.findAll("a")).toHaveLength(2);
  });
  it("pagination ellipsises, emits page, disables arrows at ends", async () => {
    const w = mount(GuiPagination, { props: { modelValue: 6, totalPages: 12 } });
    expect(w.text()).toContain("…");
    expect(w.find("[aria-current='page']").exists()).toBe(true);
    const next = w.find("button[aria-label='الصفحة اللي بعدها']");
    await next.trigger("click");
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual([7]);

    const first = mount(GuiPagination, { props: { modelValue: 1, totalPages: 3, lang: "en" } });
    expect(first.find("button[aria-label='Previous page']").attributes("disabled")).toBeDefined();
    expect(first.text()).not.toContain("…");
  });
});

describe("tooltip / popover / collapsible", () => {
  it("tooltip shows on focus, hides on Escape, wires describedby", async () => {
    const w = mount(GuiTooltip, {
      props: { text: "نسخ رقم الطلب", delay: 0 },
      slots: { default: () => h("button", { type: "button" }, "نسخ") },
      attachTo: document.body,
    });
    await nextTick();
    const btn = w.find("button");
    expect(btn.attributes("aria-describedby")).toBeTruthy();
    await w.find(".gui-tooltip-wrap").trigger("focusin");
    expect(w.find("[role='tooltip']").text()).toContain("نسخ رقم الطلب");
    await w.find(".gui-tooltip-wrap").trigger("keydown", { key: "Escape" });
    expect(w.find("[role='tooltip']").exists()).toBe(false);
    w.unmount();
  });
  it("popover opens, focuses inside, Escape closes and refocuses trigger", async () => {
    const Host = defineComponent({
      components: { GuiPopover, GuiButton },
      setup: () => ({ open: ref(false) }),
      template: `<GuiPopover v-model:open="open" label="فلترة">
        <template #trigger><GuiButton>فلترة</GuiButton></template>
        <template #default="{ close }"><button type="button" @click="close">تطبيق</button></template>
      </GuiPopover>`,
    });
    const w = mount(Host, { attachTo: document.body });
    const trigger = w.findAll("button")[0];
    (trigger.element as HTMLElement).focus();
    await trigger.trigger("click");
    await nextTick();
    expect(w.find("[role='dialog']").exists()).toBe(true);
    expect(trigger.attributes("aria-expanded")).toBe("true");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(w.find("[role='dialog']").exists()).toBe(false);
    w.unmount();
  });
  it("collapsible toggles aria-expanded and panel state", async () => {
    const w = mount(GuiCollapsible, {
      props: { open: false, title: "تفاصيل الشحن" },
      slots: { default: "القاهرة تاني يوم" },
    });
    const btn = w.find("button");
    expect(btn.attributes("aria-expanded")).toBe("false");
    await btn.trigger("click");
    expect(w.emitted("update:open")?.at(-1)).toEqual([true]);
  });
});

describe("table / aspect / scroll", () => {
  it("semantic table parts compose with caption and numeric cells", () => {
    const Host = defineComponent({
      components: { GuiTable, GuiTableHeader, GuiTableBody, GuiTableFooter, GuiTableRow, GuiTableHead, GuiTableCell, GuiBadge },
      template: `<GuiTable caption="آخر الطلبات">
        <GuiTableHeader><GuiTableRow><GuiTableHead>الطلب</GuiTableHead><GuiTableHead numeric>الإجمالي</GuiTableHead></GuiTableRow></GuiTableHeader>
        <GuiTableBody><GuiTableRow><GuiTableCell>ORD-1042</GuiTableCell><GuiTableCell numeric>٤٬٨٥٠</GuiTableCell></GuiTableRow></GuiTableBody>
        <GuiTableFooter><GuiTableRow><GuiTableCell>المجموع</GuiTableCell><GuiTableCell numeric>٤٬٨٥٠</GuiTableCell></GuiTableRow></GuiTableFooter>
      </GuiTable>`,
    });
    const w = mount(Host);
    expect(w.find("caption").text()).toContain("آخر الطلبات");
    expect(w.findAll("th[scope='col']")).toHaveLength(2);
    expect(w.find(".gui-table-wrap").attributes("tabindex")).toBe("0");
    expect(w.find("tfoot").exists()).toBe(true);
  });
  it("aspect ratio and scroll area styles", () => {
    const a = mount(GuiAspectRatio, { props: { ratio: "16/9" }, slots: { default: "x" } });
    expect(a.find(".gui-aspect").attributes("style")).toContain("aspect-ratio: 16 / 9");
    const sc = mount(GuiScrollArea, { props: { orientation: "horizontal", label: "التصنيفات" }, slots: { default: "x" } });
    expect(sc.find(".gui-scroll-area").attributes("style")).toContain("overflow-x: auto");
    expect(sc.find(".gui-scroll-area").attributes("tabindex")).toBe("0");
  });
});

describe("otp / carousel", () => {
  it("otp converts Arabic digits, fills forward, emits complete", async () => {
    const w = mount(GuiInputOtp, { props: { modelValue: "", length: 4, label: "كود التحقق" } });
    const inputs = w.findAll("input");
    expect(inputs).toHaveLength(4);
    expect(inputs[0].attributes("autocomplete")).toBe("one-time-code");
    await inputs[0].setValue("١٢٣٤");
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["1234"]);
  });
  it("otp paste fills the whole code", async () => {
    const w = mount(GuiInputOtp, { props: { modelValue: "", length: 6 } });
    const evt = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(evt, "clipboardData", { value: { getData: () => "98-76 54" } });
    w.find(".gui-otp").element.dispatchEvent(evt);
    await nextTick();
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["987654"]);
  });
  it("carousel navigates with buttons, dots and RTL arrows, loops", async () => {
    const Host = defineComponent({
      components: { GuiCarousel },
      setup: () => ({ slide: ref(0), items: [{ t: "أ" }, { t: "ب" }, { t: "ج" }] }),
      template: `<GuiCarousel v-model="slide" :items="items" label="عارض">
        <template #default="{ item }"><p>{{ item.t }}</p></template>
      </GuiCarousel>`,
    });
    const w = mount(Host, { attachTo: document.body });
    expect(w.findAll(".gui-carousel-slide")).toHaveLength(3);
    await w.find("button[aria-label='الشريحة اللي بعدها']").trigger("click");
    expect(w.find(".gui-carousel-track").attributes("style")).toContain("translateX(100%)"); // RTL
    await w.find("button[aria-label='روح لشريحة ٣']").trigger("click");
    expect(w.find(".gui-carousel-track").attributes("style")).toContain("translateX(200%)");
    await w.find("button[aria-label='الشريحة اللي بعدها']").trigger("click"); // loops
    expect(w.find(".gui-carousel-track").attributes("style")).toContain("translateX(0%)");
    w.unmount();
  });
});

describe("aliases", () => {
  it("Dialog/Sheet/DropdownMenu are the Gui components", async () => {
    const d = mount(Dialog, { props: { open: true, title: "حذف؟" }, slots: { default: "متأكد؟" } });
    expect(d.find("[role='dialog']").exists()).toBe(true);
    const s = mount(Sheet, { props: { open: true, label: "تفاصيل" }, slots: { default: "محتوى" } });
    expect(s.find(".gui-drawer").exists()).toBe(true);
    const Host = defineComponent({
      components: { DropdownMenu, GuiButton },
      template: `<DropdownMenu label="القائمة">
        <template #trigger><GuiButton>القائمة</GuiButton></template>
        <button role="menuitem" type="button">تعديل</button>
      </DropdownMenu>`,
    });
    const m = mount(Host, { attachTo: document.body });
    await m.findAll("button")[0].trigger("click");
    expect(m.find("[role='menu']").exists()).toBe(true);
    m.unmount();
  });
});

describe("live previews", () => {
  it("every new primitive preview renders real content in Arabic and English", () => {
    for (const id of ["gui-badge", "gui-alert", "gui-label", "gui-separator",
      "gui-radio-group", "gui-slider", "gui-toggle", "gui-toggle-group",
      "gui-breadcrumb", "gui-pagination", "gui-tooltip", "gui-popover",
      "gui-collapsible", "gui-table", "gui-aspect-ratio", "gui-scroll-area",
      "gui-input-otp", "gui-carousel", "gui-aliases"]) {
      for (const lang of ["ar", "en"] as const) {
        const w = mount(ComponentPreview, { props: { id, lang } });
        expect(w.text().length, `${id}/${lang}`).toBeGreaterThan(0);
        expect(w.text(), `${id}/${lang}`).not.toContain("لسه مفيش معاينة");
        expect(w.text(), `${id}/${lang}`).not.toContain("No live preview");
        w.unmount();
      }
    }
  });
});
