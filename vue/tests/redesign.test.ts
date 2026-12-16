import { describe, expect, it, vi, beforeEach } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import App from "../src/demo/App.vue";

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

describe("pure-white shell (2026-12-16, direction 3)", () => {
  it("defaults to the pure-white identity", async () => {
    const wrapper = await mountAt("#/");
    expect(document.documentElement.dataset.theme).toBe("pure");
    wrapper.unmount();
  });

  it("header carries no search, theme picker or badges", async () => {
    for (const hash of ["#/", "#/catalog", "#/components/gui-button", "#/docs"]) {
      const wrapper = await mountAt(hash);
      const header = wrapper.find("header");
      expect(header.find('input[type="search"]').exists(), hash).toBe(false);
      expect(header.find("select").exists(), hash).toBe(false);
      expect(header.find(".gui-tag").exists(), hash).toBe(false);
      expect(header.find(".gui-chip").exists(), hash).toBe(false);
      wrapper.unmount();
    }
  });

  it("exactly one search per scope: sidebar inside, catalog field on catalog", async () => {
    const home = await mountAt("#/");
    expect(home.findAll('input[type="search"]')).toHaveLength(0);
    home.unmount();

    const catalog = await mountAt("#/catalog");
    expect(catalog.find("#sidebar-search").exists()).toBe(true);
    expect(catalog.find("#catalog-search").exists()).toBe(true);
    catalog.unmount();

    const component = await mountAt("#/components/gui-button");
    expect(component.findAll('aside input[type="search"]')).toHaveLength(1);
    expect(component.find("header input").exists()).toBe(false);
    component.unmount();
  });

  it("home hero has one gradient action, a soft nav capsule and no sidenav", async () => {
    const wrapper = await mountAt("#/");
    expect(wrapper.find("aside.gui-sidebar").exists()).toBe(false);
    const actions = wrapper.findAll("main a.gui-btn-accent");
    expect(actions).toHaveLength(1);
    expect(actions[0].attributes("href")).toBe("#/catalog");
    expect(wrapper.find("header .gui-nav-capsule").exists()).toBe(true);
    expect(wrapper.find("main .gui-kicker").exists()).toBe(true);
    expect(wrapper.find("main .gui-hero-accent").exists()).toBe(true);
    expect(wrapper.find("main .gui-install").exists()).toBe(true);
    wrapper.unmount();
  });

  it("catalog cards share the controlled preview structure", async () => {
    const wrapper = await mountAt("#/catalog");
    const cards = wrapper.findAll("main [data-component-card]");
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards.slice(0, 12)) {
      expect(card.find(".gui-card-preview").exists()).toBe(true);
      expect(card.find(".gui-card-variants").exists()).toBe(true);
      expect(card.find(".gui-tag").exists()).toBe(false);
    }
    wrapper.unmount();
  });

  it("component page: hero preview first, variants in frame, install + usage, little talk", async () => {
    const wrapper = await mountAt("#/components/money-field");
    const text = wrapper.text();
    expect(text).toContain("التثبيت");
    expect(text).toContain("الاستخدام");
    // No properties/facts aside repeating the header any more.
    expect(wrapper.find(".gui-facts").exists()).toBe(false);
    const frame = wrapper.find(".gui-preview-frame");
    expect(frame.exists()).toBe(true);
    expect(frame.find(".gui-preview-body--hero").exists()).toBe(true);
    expect(frame.findAll("[data-variant-link]").length).toBeGreaterThan(1);
    expect(wrapper.findAll("[data-codeblock]").length).toBeGreaterThanOrEqual(2);
    // Preview comes before install in the page flow.
    const main = wrapper.find("main").html();
    expect(main.indexOf("gui-preview-frame")).toBeLessThan(main.indexOf("التثبيت"));
    wrapper.unmount();
  });
});
