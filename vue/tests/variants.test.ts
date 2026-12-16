import { describe, expect, it, vi, beforeEach } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import App from "../src/demo/App.vue";
import ComponentPreview from "../src/demo/ComponentPreview.vue";
import {
  COMPONENTS, TOTAL_VARIANTS, byCategory, searchComponents, searchVariants,
} from "../src/demo/catalog";
import { href, parseRoute } from "../src/demo/router";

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

describe("variant catalog data", () => {
  it("every component has at least two real, uniquely named variants", () => {
    expect(COMPONENTS.length).toBe(89);
    let sum = 0;
    for (const item of COMPONENTS) {
      expect(item.variants.length, item.id).toBeGreaterThanOrEqual(2);
      expect(new Set(item.variants.map((entry) => entry.id)).size, item.id)
        .toBe(item.variants.length);
      for (const entry of item.variants) {
        expect(entry.id, item.id).toMatch(/^[a-z0-9-]+$/);
        expect(entry.ar.length, `${item.id}/${entry.id}`).toBeGreaterThan(0);
        expect(entry.en.length, `${item.id}/${entry.id}`).toBeGreaterThan(0);
      }
      sum += item.variants.length;
    }
    expect(TOTAL_VARIANTS).toBe(sum);
    expect(TOTAL_VARIANTS).toBeGreaterThan(COMPONENTS.length * 2);
  });

  it("search finds variants by Arabic and English names", () => {
    expect(searchVariants("بطاقات").map((m) => `${m.item.id}/${m.variant.id}`))
      .toContain("resource-table/cards");
    expect(searchVariants("cards").map((m) => `${m.item.id}/${m.variant.id}`))
      .toContain("resource-table/cards");
    expect(searchVariants("دونات").map((m) => `${m.item.id}/${m.variant.id}`))
      .toContain("chart/donut");
    expect(searchVariants("جدول بطاقات").map((m) => `${m.item.id}/${m.variant.id}`))
      .toContain("resource-table/cards");
    // component search matches through variant names too
    expect(searchComponents("بطاقات").map((i) => i.id)).toContain("resource-table");
    expect(searchComponents("donut").map((i) => i.id)).toContain("chart");
    expect(searchVariants("")).toEqual([]);
  });

  it("variant routes parse and build", () => {
    expect(parseRoute("#/components/gui-button/accent"))
      .toEqual({ name: "component", id: "gui-button", variant: "accent" });
    expect(parseRoute("#/components/gui-button"))
      .toEqual({ name: "component", id: "gui-button" });
    expect(href.component("gui-button", "accent")).toBe("#/components/gui-button/accent");
    expect(href.component("gui-button")).toBe("#/components/gui-button");
  });
});

/**
 * The core promise: switching variant changes the preview itself (prop,
 * state, layout or data), not only its label. For every component we
 * render variant 1, switch to variant 2 in place, and compare the DOM
 * with variant names/ids stripped out — the markup must still differ.
 */
describe("every variant changes the live preview", () => {
  const strip = (html: string, labels: string[]) => {
    /* Remove the variant marker and its visible name/code text, but keep
       class names etc. — a variant that only renamed itself must fail. */
    let out = html.replace(/(data-component="[^"]*") data-variant="[^"]*"/, "$1");
    for (const label of labels) {
      out = out.split(`<code>variant="${label}"</code>`).join("");
      if (/[^a-z0-9-]/.test(label)) out = out.split(label).join("");
    }
    return out;
  };

  for (const category of ["primitives", "core", "extras"] as const) {
    it(`${category}: first two variants render differently`, async () => {
      for (const item of byCategory(category)) {
        const [first, second] = item.variants;
        const wrapper = mount(ComponentPreview, {
          props: { id: item.id, lang: "ar" as const, variant: first.id },
          attachTo: document.body,
        });
        await nextTick();
        const root = wrapper.find("[data-variant]");
        expect(root.exists(), item.id).toBe(true);
        expect(root.attributes("data-variant"), item.id).toBe(first.id);
        const labels = [first.ar, first.en, first.id, second.ar, second.en, second.id];
        const before = strip(wrapper.html(), labels);

        await wrapper.setProps({ variant: second.id });
        await nextTick();
        expect(wrapper.find("[data-variant]").attributes("data-variant"), item.id)
          .toBe(second.id);
        const after = strip(wrapper.html(), labels);
        expect(after, `${item.id}: ${first.id} -> ${second.id}`).not.toBe(before);
        wrapper.unmount();
      }
    }, 120_000);
  }
});

describe("component page variants", () => {
  it("opens on the linked variant with chips, sidebar and breadcrumb in sync", async () => {
    const wrapper = await mountAt("#/components/gui-button/accent");
    const preview = wrapper.find("main [data-variant]");
    expect(preview.attributes("data-variant")).toBe("accent");
    expect(wrapper.find("main .gui-preview-frame").exists()).toBe(true);
    expect(wrapper.text()).toContain("مميّز");

    const chips = wrapper.findAll('main nav[aria-label="نسخ الأزرار"] [data-variant-link]');
    const button = COMPONENTS.find((item) => item.id === "gui-button")!;
    expect(chips).toHaveLength(button.variants.length);
    const activeChip = wrapper.find('main a[href="#/components/gui-button/accent"]');
    expect(activeChip.attributes("aria-current")).toBe("page");
    expect(activeChip.attributes("data-active")).toBe("true");

    const sidebarVariant = wrapper.find(
      'aside a[href="#/components/gui-button/accent"]');
    expect(sidebarVariant.attributes("aria-current")).toBe("page");
    const crumbs = wrapper.find('header nav[aria-label="مسار التنقل"]');
    expect(crumbs.find('[aria-current="page"]').text()).toContain("مميّز");
    expect(document.title).toContain("مميّز");
    wrapper.unmount();
  });

  it("no variant in the URL opens the first variant", async () => {
    const wrapper = await mountAt("#/components/chart");
    expect(wrapper.find("main [data-variant]").attributes("data-variant")).toBe("bar");
    wrapper.unmount();
  });

  it("an unknown variant falls back to the first and says so", async () => {
    const wrapper = await mountAt("#/components/chart/nope");
    expect(wrapper.find("main [data-variant]").attributes("data-variant")).toBe("bar");
    expect(wrapper.text()).toContain("مش موجودة");
    wrapper.unmount();
  });

  it("switching variant by hash updates the preview without a reload", async () => {
    const wrapper = await mountAt("#/components/chart/bar");
    expect(wrapper.find("main [data-variant]").attributes("data-variant")).toBe("bar");
    window.location.hash = "#/components/chart/donut";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await nextTick();
    expect(wrapper.find("main [data-variant]").attributes("data-variant")).toBe("donut");
    expect(wrapper.text()).toContain("دونات");
    wrapper.unmount();
  });

  it("English LTR: variant labels and direction flip", async () => {
    window.localStorage.setItem("gridui-locale", "en");
    const wrapper = await mountAt("#/components/gui-button/accent");
    expect(document.documentElement.dir).toBe("ltr");
    expect(wrapper.find("main .gui-preview-frame").exists()).toBe(true);
    expect(wrapper.text()).toContain("Accent");
    const sidebarVariant = wrapper.find(
      'aside a[href="#/components/gui-button/accent"]');
    expect(sidebarVariant.text()).toContain("Accent");
    wrapper.unmount();
  });
});

describe("sidebar variant tree", () => {
  it("item toggles expand/collapse their variant sub-links (ARIA)", async () => {
    const wrapper = await mountAt("#/catalog");
    const sidebar = wrapper.find("aside.gui-sidebar");
    const toggle = sidebar.find('button[aria-controls="side-variants-gui-button"]');
    const panel = sidebar.find("#side-variants-gui-button");
    expect(toggle.attributes("aria-expanded")).toBe("false");
    expect((panel.element as HTMLElement).style.display).toBe("none");

    await toggle.trigger("click");
    expect(toggle.attributes("aria-expanded")).toBe("true");
    expect((panel.element as HTMLElement).style.display).toBe("");
    const variantLinks = panel.findAll("a[data-variant-link]");
    const button = COMPONENTS.find((item) => item.id === "gui-button")!;
    expect(variantLinks).toHaveLength(button.variants.length);
    expect(variantLinks[1].attributes("href")).toBe("#/components/gui-button/accent");

    await toggle.trigger("click");
    expect(toggle.attributes("aria-expanded")).toBe("false");
    wrapper.unmount();
  });

  it("expand-all opens every variant list", async () => {
    const wrapper = await mountAt("#/catalog");
    const sidebar = wrapper.find("aside.gui-sidebar");
    const expandAll = sidebar.findAll("button")
      .find((button) => button.text().includes("افتح النسخ"));
    expect(expandAll).toBeTruthy();
    await expandAll!.trigger("click");
    for (const item of COMPONENTS.slice(0, 5)) {
      const toggle = sidebar.find(`button[aria-controls="side-variants-${item.id}"]`);
      expect(toggle.attributes("aria-expanded"), item.id).toBe("true");
    }
    wrapper.unmount();
  });

  it("sidebar search finds a variant and Enter opens it (no header search)", async () => {
    const wrapper = await mountAt("#/catalog");
    expect(wrapper.find("header input[type='search']").exists()).toBe(false);
    const input = wrapper.find("#sidebar-search");
    await input.setValue("بطاقات");
    await nextTick();
    const sidebar = wrapper.find("aside.gui-sidebar");
    expect(sidebar.text()).toContain("جدول الموارد");
    expect(sidebar.find('a[href="#/components/resource-table/cards"]').exists()).toBe(true);
    await input.trigger("keydown", { key: "Enter" });
    await nextTick();
    expect(window.location.hash).toBe("#/components/resource-table/cards");
    wrapper.unmount();
  });

  it("mobile drawer: choosing a variant closes the drawer", async () => {
    const wrapper = await mountAt("#/catalog");
    const menuButton = wrapper.find('header button[aria-label="افتح القائمة"]');
    await menuButton.trigger("click");
    await nextTick();
    const sidebar = wrapper.find("aside.gui-sidebar");
    expect(sidebar.attributes("data-open")).toBe("true");
    await sidebar.find('button[aria-controls="side-variants-chart"]').trigger("click");
    await sidebar.find('a[href="#/components/chart/donut"]').trigger("click");
    await nextTick();
    expect(wrapper.find("aside.gui-sidebar").attributes("data-open")).toBe("false");
    wrapper.unmount();
  });

  it("home page has no sidenav and no variant tree", async () => {
    const wrapper = await mountAt("#/");
    expect(wrapper.find("aside.gui-sidebar").exists()).toBe(false);
    expect(wrapper.find('nav[aria-label="التنقل الجانبي"]').exists()).toBe(false);
    expect(wrapper.find("#sidebar-search").exists()).toBe(false);
    wrapper.unmount();
  });
});
