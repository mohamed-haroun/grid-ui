import { describe, expect, it, vi, beforeEach } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import App from "../src/demo/App.vue";
import { COMPONENTS } from "../src/demo/catalog";

window.scrollTo = vi.fn() as typeof window.scrollTo;

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = "#/";
  document.body.style.overflow = "";
});

async function mountAt(hash: string) {
  window.location.hash = hash;
  const wrapper = mount(App, { attachTo: document.body });
  await nextTick();
  return wrapper;
}

describe("side navigation placement", () => {
  it("home page has NO side navigation — light topbar only", async () => {
    const wrapper = await mountAt("#/");
    expect(wrapper.find("aside.gui-sidebar").exists()).toBe(false);
    expect(wrapper.find('nav[aria-label="التنقل الجانبي"]').exists()).toBe(false);
    expect(wrapper.find("#sidebar-search").exists()).toBe(false);
    // the topbar still carries the main links
    const topbar = wrapper.find("header");
    for (const to of ["#/", "#/catalog", "#/themes", "#/docs", "#/license"]) {
      expect(topbar.find(`a[href="${to}"]`).exists(), to).toBe(true);
    }
    wrapper.unmount();
  });

  it("every internal page carries the detailed sidebar", async () => {
    for (const hash of ["#/catalog", "#/components/gui-button", "#/themes", "#/docs", "#/license"]) {
      const wrapper = await mountAt(hash);
      const sidebar = wrapper.find("aside.gui-sidebar");
      expect(sidebar.exists(), hash).toBe(true);
      // catalog elements only in the nav list (brand logo above it aside)
      const nav = sidebar.find('nav[aria-label="التنقل الجانبي"]');
      for (const to of ["#/", "#/docs", "#/themes", "#/license", "#/catalog"]) {
        expect(nav.find(`a[href="${to}"]`).exists(), `${hash} ${to}`).toBe(false);
      }
      // every component is linked once, grouped by category;
      // variants, variant links and variant counters never appear here
      expect(sidebar.findAll('a[href^="#/components/"]'), hash)
        .toHaveLength(COMPONENTS.length);
      expect(sidebar.findAll("[data-variant-link]"), hash).toHaveLength(0);
      expect(sidebar.find(".gui-side-count").exists(), hash).toBe(false);
      const text = sidebar.text();
      expect(text).toContain("الأساسيات");
      expect(text).toContain("البلوكات الأساسية");
      expect(text).toContain("إضافات");
      wrapper.unmount();
    }
  });

  it("navigating home -> internal mounts the sidebar, and back removes it", async () => {
    const wrapper = await mountAt("#/");
    expect(wrapper.find("aside.gui-sidebar").exists()).toBe(false);
    window.location.hash = "#/catalog";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    expect(wrapper.find("aside.gui-sidebar").exists()).toBe(true);
    window.location.hash = "#/";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    expect(wrapper.find("aside.gui-sidebar").exists()).toBe(false);
    wrapper.unmount();
  });
});

describe("sidebar groups, active state and filter", () => {
  it("marks the current component aria-current and opens its group", async () => {
    const wrapper = await mountAt("#/components/money-field");
    const sidebar = wrapper.find("aside.gui-sidebar");
    const active = sidebar.find('a[href="#/components/money-field"]');
    expect(active.attributes("aria-current")).toBe("true");
    expect(active.attributes("data-active")).toBe("true");
    // no variant sub-links or variant toggles in the sidebar
    expect(sidebar.find('a[href="#/components/money-field/full"]').exists()).toBe(false);
    expect(sidebar.find('button[aria-controls="side-variants-money-field"]').exists()).toBe(false);
    const coreToggle = sidebar.find('button[aria-controls="side-group-core"]');
    expect(coreToggle.attributes("aria-expanded")).toBe("true");
    // a group that does not hold the current page stays closed
    const extrasToggle = sidebar.find('button[aria-controls="side-group-extras"]');
    expect(extrasToggle.attributes("aria-expanded")).toBe("false");
    wrapper.unmount();
  });

  it("groups collapse and expand from their header buttons", async () => {
    const wrapper = await mountAt("#/catalog");
    const sidebar = wrapper.find("aside.gui-sidebar");
    const toggle = sidebar.find('button[aria-controls="side-group-primitives"]');
    const panel = sidebar.find("#side-group-primitives");
    const before = toggle.attributes("aria-expanded");
    await toggle.trigger("click");
    expect(toggle.attributes("aria-expanded")).toBe(before === "true" ? "false" : "true");
    expect((panel.element as HTMLElement).style.display)
      .toBe(before === "true" ? "none" : "");
    wrapper.unmount();
  });

  it("sidebar search filters items and reports matches", async () => {
    const wrapper = await mountAt("#/catalog");
    const sidebar = wrapper.find("aside.gui-sidebar");
    const input = sidebar.find("#sidebar-search");
    await input.setValue("كانبان");
    // component match: just the component link, no variant sub-links
    const links = sidebar.findAll('a[href^="#/components/"]');
    expect(links.map((link) => link.attributes("href"))).toEqual([
      "#/components/kanban",
    ]);
    expect(sidebar.text()).toContain("مطابق");
    // variant-name match: surfaces its component only
    await input.setValue("بطاقات");
    expect(sidebar.findAll("[data-variant-link]")).toHaveLength(0);
    expect(sidebar.find('a[href="#/components/resource-table"]').exists()).toBe(true);
    await input.setValue("zzz-no-match");
    expect(sidebar.findAll('a[href^="#/components/"]')).toHaveLength(0);
    expect(sidebar.text()).toContain("مفيش حاجة مطابقة");
    await input.setValue("");
    expect(sidebar.findAll('a[href^="#/components/"]'))
      .toHaveLength(COMPONENTS.length);
    wrapper.unmount();
  });

  it("breadcrumb shows the path on internal pages", async () => {
    const wrapper = await mountAt("#/components/money-field");
    const crumbs = wrapper.find('main nav[aria-label="مسار التنقل"]');
    expect(crumbs.exists()).toBe(true);
    expect(crumbs.text()).toContain("الرئيسية");
    expect(crumbs.text()).toContain("البلوكات الأساسية");
    expect(crumbs.text()).toContain("حقل الفلوس");
    expect(crumbs.find('[aria-current="page"]').text()).toContain("كامل بالمبلغ مكتوب");
    wrapper.unmount();
  });
});

describe("mobile drawer", () => {
  it("opens from the topbar, closes on backdrop, Escape and navigation", async () => {
    const wrapper = await mountAt("#/catalog");
    const menuButton = wrapper.find('header button[aria-label="افتح القائمة"]');
    expect(menuButton.exists()).toBe(true);
    expect(menuButton.attributes("aria-expanded")).toBe("false");
    const sidebar = () => wrapper.find("aside.gui-sidebar");
    expect(sidebar().attributes("data-open")).toBe("false");

    // open -> backdrop appears
    await menuButton.trigger("click");
    await nextTick();
    expect(sidebar().attributes("data-open")).toBe("true");
    expect(menuButton.attributes("aria-expanded")).toBe("true");
    const backdrop = wrapper.find("div.fixed.inset-x-0");
    expect(backdrop.exists()).toBe(true);

    // backdrop click closes
    await backdrop.trigger("click");
    await nextTick();
    expect(sidebar().attributes("data-open")).toBe("false");

    // Escape closes
    await menuButton.trigger("click");
    await nextTick();
    expect(sidebar().attributes("data-open")).toBe("true");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();
    expect(sidebar().attributes("data-open")).toBe("false");

    // choosing a catalog element closes the drawer
    await menuButton.trigger("click");
    await nextTick();
    await sidebar().find('a[href="#/components/gui-button"]').trigger("click");
    await nextTick();
    expect(sidebar().attributes("data-open")).toBe("false");
    wrapper.unmount();
  });
});
