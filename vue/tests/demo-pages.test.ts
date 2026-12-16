import { describe, expect, it, vi, beforeEach } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import App from "../src/demo/App.vue";
import { COMPONENTS, TOTAL_VARIANTS, byCategory, searchComponents } from "../src/demo/catalog";
import { href, parseRoute } from "../src/demo/router";

window.scrollTo = vi.fn() as typeof window.scrollTo;

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = "#/";
});

async function mountAt(hash: string) {
  window.location.hash = hash;
  const wrapper = mount(App, { attachTo: document.body });
  await nextTick();
  return wrapper;
}

describe("hash router", () => {
  it("parses every page route", () => {
    expect(parseRoute("")).toEqual({ name: "home" });
    expect(parseRoute("#/")).toEqual({ name: "home" });
    expect(parseRoute("#/catalog")).toEqual({ name: "catalog", cat: "all", q: "" });
    expect(parseRoute("#/catalog?cat=core&q=%D8%AC%D8%AF%D9%88%D9%84"))
      .toEqual({ name: "catalog", cat: "core", q: "جدول" });
    expect(parseRoute("#/components/resource-table"))
      .toEqual({ name: "component", id: "resource-table" });
    expect(parseRoute("#/components/resource-table/cards"))
      .toEqual({ name: "component", id: "resource-table", variant: "cards" });
    expect(href.component("resource-table", "cards"))
      .toBe("#/components/resource-table/cards");
    expect(parseRoute("#/themes")).toEqual({ name: "themes" });
    expect(parseRoute("#/docs")).toEqual({ name: "docs" });
    expect(parseRoute("#/license")).toEqual({ name: "license" });
    expect(parseRoute("#/pricing")).toEqual({ name: "not-found", path: "#/pricing" });
    expect(href.license).toBe("#/license");
    expect(parseRoute("#/components")).toEqual({ name: "catalog", cat: "all", q: "" });
  });

  it("keeps legacy section hashes and reports unknown paths", () => {
    expect(parseRoute("#primitives")).toEqual({ name: "catalog", cat: "primitives", q: "" });
    expect(parseRoute("#data")).toEqual({ name: "catalog", cat: "core", q: "" });
    expect(parseRoute("#extras")).toEqual({ name: "catalog", cat: "extras", q: "" });
    expect(parseRoute("#/nope")).toEqual({ name: "not-found", path: "#/nope" });
    expect(href.catalog("core", "جدول")).toContain("#/catalog?");
    expect(href.component("kanban")).toBe("#/components/kanban");
  });
});

describe("catalog data", () => {
  it("has one unique page per component", () => {
    expect(COMPONENTS).toHaveLength(89);
    expect(new Set(COMPONENTS.map((item) => item.id)).size).toBe(COMPONENTS.length);
    expect(byCategory("primitives")).toHaveLength(43);
    expect(byCategory("core")).toHaveLength(31); // 17 blocks, table-suite has six pages
    expect(byCategory("extras")).toHaveLength(15);
    for (const item of COMPONENTS) {
      expect(item.ar.length).toBeGreaterThan(0);
      expect(item.en.length).toBeGreaterThan(0);
      expect(item.descAr.length).toBeGreaterThan(0);
      expect(item.descEn.length).toBeGreaterThan(0);
    }
  });

  it("searches in Arabic and English, with category filter", () => {
    expect(searchComponents("جدول").map((i) => i.id)).toContain("resource-table");
    expect(searchComponents("موبايل").map((i) => i.id)).toContain("phone-field");
    expect(searchComponents("kanban").map((i) => i.id)).toEqual(["kanban"]);
    expect(searchComponents("kanban", "core")).toHaveLength(0);
    expect(searchComponents("")).toHaveLength(COMPONENTS.length);
  });
});

describe("demo pages render + navigate", () => {
  it("home links to catalog, docs, themes and license", async () => {
    const wrapper = await mountAt("#/");
    const text = wrapper.text();
    expect(text).toContain("كل اللي تحتاجه لبناء شاشات شغل");
    expect(text).toContain("ليه GridUI؟");
    expect(text).not.toContain("shadcn");
    for (const to of ["#/catalog", "#/themes", "#/docs", "#/license"]) {
      expect(wrapper.find(`a[href="${to}"]`).exists()).toBe(true);
    }
    expect(wrapper.find('a[href="#/components/resource-table"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it("catalog lists every component and filters by search", async () => {
    const wrapper = await mountAt("#/catalog");
    expect(wrapper.findAll("main [data-component-card]")).toHaveLength(COMPONENTS.length);
    expect(wrapper.findAll("main [data-variant-link]")).toHaveLength(TOTAL_VARIANTS);
    const input = wrapper.find('main input[type="search"]');
    await input.setValue("كانبان");
    expect(wrapper.findAll("main [data-component-card]")).toHaveLength(1);
    expect(wrapper.find('main a[href="#/components/kanban"]').exists()).toBe(true);
    expect(wrapper.find('main a[href="#/components/kanban/tasks"]').exists()).toBe(true);
    await input.setValue("بطاقات");
    expect(wrapper.find('main a[href="#/components/resource-table/cards"]').exists()).toBe(true);
    await input.setValue("zzz-no-match");
    expect(wrapper.text()).toContain("لا مكوّن مطابق");
    wrapper.unmount();
  });

  it("component page shows live preview, usage and prev/next", async () => {
    const wrapper = await mountAt("#/components/money-field");
    expect(wrapper.text()).toContain("حقل الفلوس");
    expect(wrapper.find(".gui-preview-frame").exists()).toBe(true);
    expect(wrapper.text()).toContain('import { MoneyField } from "@gridui/vue"');
    expect(wrapper.find('a[href="#/components/date-range"]').exists()).toBe(true);
    expect(wrapper.find('a[href="#/components/phone-field"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it("six table pages render live previews", async () => {
    for (const id of ["table-orders", "table-employees", "table-products", "table-finance", "table-editable", "table-tree"]) {
      const wrapper = await mountAt(`#/components/${id}`);
      expect(wrapper.find("input[type='search']").exists(), id).toBe(true);
      expect(wrapper.text()).toContain("TableSuite");
      wrapper.unmount();
    }
  });

  it("unknown component and unknown page show a way back", async () => {
    const missing = await mountAt("#/components/nope");
    expect(missing.text()).toContain("المكوّن مش موجود");
    missing.unmount();
    const lost = await mountAt("#/nowhere");
    expect(lost.text()).toContain("الصفحة مش موجودة");
    lost.unmount();
  });

  it("hash navigation switches pages without reload", async () => {
    const wrapper = await mountAt("#/");
    window.location.hash = "#/license";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    expect(wrapper.text()).toContain("الترخيص");
    expect(wrapper.text()).toContain("MIT");
    window.location.hash = "#/docs";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    expect(wrapper.text()).toContain("التوثيق");
    wrapper.unmount();
  });

  it("license page says advanced/pages are MIT in React, with no plan wording", async () => {
    const wrapper = await mountAt("#/license");
    const text = wrapper.text();
    expect(text).toContain("approval-queue");
    expect(text).toContain("الترخيص");
    expect(text).toContain("كود المتقدم والصفحات مرخّص MIT");
    expect(text).not.toMatch(/مجاني|\bFree\b|\bPro\b|\btier\b/);
    wrapper.unmount();
  });

  it("themes page applies a theme to the document", async () => {
    const wrapper = await mountAt("#/themes");
    const dark = wrapper.findAll("button").find((b) => b.text().includes("داكن"));
    expect(dark).toBeTruthy();
    await dark!.trigger("click");
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe("dark");
    wrapper.unmount();
  });

  it("language toggle flips direction to English LTR", async () => {
    const wrapper = await mountAt("#/catalog");
    const english = wrapper.findAll("button").find((b) => b.text() === "English");
    await english!.trigger("click");
    await nextTick();
    expect(document.documentElement.dir).toBe("ltr");
    expect(wrapper.text()).toContain("Component catalog");
    wrapper.unmount();
  });
});
