// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { Dark, Quasar } from "quasar";
import HeaderTitle from "../src/components/HeaderTitle.vue";

const STORAGE_KEY = "avatar-generator-theme";

function mountHeader() {
  return mount(HeaderTitle, {
    global: { plugins: [[Quasar, { plugins: { Dark } }]] },
  });
}

describe("HeaderTitle theme toggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Dark.set(false);
  });

  it("switches to dark mode and remembers it", async () => {
    const wrapper = mountHeader();
    const toggle = wrapper.find("button");
    expect(toggle.attributes("aria-label")).toBe("Switch to dark mode");

    await toggle.trigger("click");
    expect(Dark.isActive).toBe(true);
    expect(toggle.attributes("aria-label")).toBe("Switch to light mode");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("dark");
  });

  it("draws its icon as an inline SVG, not from the icon font", () => {
    const toggle = mountHeader().find("button");
    expect(toggle.find("svg").exists()).toBe(true);
  });

  it("uses the saved theme on load", () => {
    window.localStorage.setItem(STORAGE_KEY, "dark");
    mountHeader();
    expect(Dark.isActive).toBe(true);
  });

  it("ignores a saved value it does not know", () => {
    window.localStorage.setItem(STORAGE_KEY, "purple");
    mountHeader();
    expect(Dark.isActive).toBe(false);
  });
});
