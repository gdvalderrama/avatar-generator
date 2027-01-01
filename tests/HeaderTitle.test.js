// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { Dark, Quasar } from "quasar";
import HeaderTitle from "../src/components/HeaderTitle.vue";
import { darkSetting, STORAGE_KEY } from "../src/composables/useThemePreference.js";

let wrapper;

function mountHeader() {
  wrapper = mount(HeaderTitle, {
    attachTo: document.body,
    global: { plugins: [[Quasar, { plugins: { Dark } }]] },
  });
  return wrapper;
}

// The menu renders in a portal on <body>, outside the wrapper.
async function choose(label) {
  await wrapper.find("button").trigger("click");
  await flushPromises();
  const item = [...document.querySelectorAll(".q-menu .q-item")].find((el) =>
    el.textContent.includes(label)
  );
  item.click();
  await flushPromises();
}

describe("HeaderTitle theme menu", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Dark.set(false);
  });

  afterEach(() => {
    wrapper?.unmount();
  });

  it("follows the system when nothing is saved", () => {
    const toggle = mountHeader().find("button");
    expect(toggle.attributes("aria-label")).toBe("Theme: Match system. Change theme");
    expect(Dark.mode).toBe("auto");
  });

  it("switches to dark mode and remembers it", async () => {
    mountHeader();
    await choose("Dark");
    expect(Dark.isActive).toBe(true);
    expect(wrapper.find("button").attributes("aria-label")).toBe("Theme: Dark. Change theme");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("dark");
  });

  it("goes back to the system setting and forgets the saved theme", async () => {
    window.localStorage.setItem(STORAGE_KEY, "dark");
    mountHeader();
    await choose("Match system");
    expect(Dark.mode).toBe("auto");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("marks the current theme in the menu", async () => {
    window.localStorage.setItem(STORAGE_KEY, "light");
    mountHeader();
    await wrapper.find("button").trigger("click");
    await flushPromises();
    const pressed = [...document.querySelectorAll(".q-menu .q-item")]
      .filter((el) => el.getAttribute("aria-pressed") === "true")
      .map((el) => el.textContent.trim());
    expect(pressed).toEqual(["Light"]);
  });

  it("draws its icon as an inline SVG, not from the icon font", () => {
    expect(mountHeader().find("button svg").exists()).toBe(true);
  });

  it("uses the saved theme on load", () => {
    window.localStorage.setItem(STORAGE_KEY, "dark");
    mountHeader();
    expect(Dark.isActive).toBe(true);
  });

  it("treats a saved value it does not know as the system setting", () => {
    window.localStorage.setItem(STORAGE_KEY, "purple");
    mountHeader();
    expect(Dark.mode).toBe("auto");
  });
});

describe("darkSetting", () => {
  it("maps a theme to the Quasar Dark value", () => {
    expect(darkSetting("system")).toBe("auto");
    expect(darkSetting("dark")).toBe(true);
    expect(darkSetting("light")).toBe(false);
  });
});
