// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { Quasar } from "quasar";
import AlpacaBuilder from "../src/components/AlpacaBuilder.vue";
import { mergeLayers, saveBlob } from "../src/alpaca/merge.js";

vi.mock("../src/alpaca/merge.js", () => ({
  loadImage: vi.fn(async () => {}),
  mergeLayers: vi.fn(),
  saveBlob: vi.fn(),
}));

function mountBuilder() {
  return mount(AlpacaBuilder, { global: { plugins: [Quasar] } });
}

function button(wrapper, label) {
  return wrapper.findAll("button").find((b) => b.text().includes(label));
}

async function chooseFile(wrapper, file) {
  const input = wrapper.find('input[type="file"]');
  Object.defineProperty(input.element, "files", { value: [file], configurable: true });
  await input.trigger("change");
  await flushPromises();
}

describe("AlpacaBuilder", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.mocked(mergeLayers).mockReset();
    vi.mocked(saveBlob).mockReset();
  });

  it("saves the merged image on download", async () => {
    const blob = new Blob(["png"]);
    vi.mocked(mergeLayers).mockResolvedValue(blob);
    const wrapper = mountBuilder();
    await button(wrapper, "Download").trigger("click");
    await flushPromises();
    expect(saveBlob).toHaveBeenCalledWith(blob, "alpaca.png");
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  it("shows an error when the download fails", async () => {
    vi.mocked(mergeLayers).mockRejectedValue(new Error("canvas"));
    const wrapper = mountBuilder();
    await button(wrapper, "Download").trigger("click");
    await flushPromises();
    expect(saveBlob).not.toHaveBeenCalled();
    expect(wrapper.find('[role="alert"]').text()).toMatch(/Could not create the image/);
  });

  it("puts the user's image on top and removes it again", async () => {
    const wrapper = mountBuilder();
    const layerCount = wrapper.findAll(".main-preview img").length;

    await chooseFile(wrapper, new File(["x"], "me.png", { type: "image/png" }));
    const images = wrapper.findAll(".main-preview img");
    expect(images).toHaveLength(layerCount + 1);
    expect(images.at(-1).attributes("src")).toMatch(/^blob:/);
    expect(wrapper.text()).toContain("Using me.png");
    expect(wrapper.find(".main-preview").attributes("aria-label")).toMatch(/plus your image$/);

    await button(wrapper, "Remove image").trigger("click");
    expect(wrapper.findAll(".main-preview img")).toHaveLength(layerCount);
    expect(wrapper.text()).not.toContain("Using me.png");
  });

  it("shows an error for a file type it does not accept", async () => {
    const wrapper = mountBuilder();
    await chooseFile(wrapper, new File(["x"], "notes.txt", { type: "text/plain" }));
    expect(wrapper.find('[role="alert"]').text()).toMatch(/PNG, JPEG, WebP or GIF/);
  });

  it("writes the chosen style to the page URL", async () => {
    const wrapper = mountBuilder();
    await button(wrapper, "Hair").trigger("click");
    await button(wrapper, "Curls").trigger("click");
    await flushPromises();
    expect(window.location.search).toBe("?hair=curls");
  });

  it("copies the page link and says so", async () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(window.navigator, "clipboard", { value: { writeText }, configurable: true });
    const wrapper = mountBuilder();
    await button(wrapper, "Hair").trigger("click");
    await button(wrapper, "Curls").trigger("click");
    await button(wrapper, "Copy link").trigger("click");
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/\?hair=curls$/));
    expect(wrapper.find('[role="status"]').text()).toBe("Link copied.");
  });

  it("offers Undo after Reset and brings the design back", async () => {
    window.history.replaceState(null, "", "/?hair=curls");
    const wrapper = mountBuilder();
    expect(button(wrapper, "Undo")).toBeUndefined();

    await button(wrapper, "Reset").trigger("click");
    await flushPromises();
    expect(window.location.search).toBe("");
    expect(wrapper.find(".undo-line").text()).toContain("Reset to default.");

    await button(wrapper, "Undo").trigger("click");
    await flushPromises();
    expect(window.location.search).toBe("?hair=curls");
    expect(button(wrapper, "Undo")).toBeUndefined();
  });

  it("names the download after the chosen styles", async () => {
    vi.mocked(mergeLayers).mockResolvedValue(new Blob(["png"]));
    const wrapper = mountBuilder();
    await button(wrapper, "Hair").trigger("click");
    await button(wrapper, "Curls").trigger("click");
    await button(wrapper, "Download").trigger("click");
    await flushPromises();
    expect(saveBlob).toHaveBeenCalledWith(expect.any(Blob), "alpaca-curls.png");
  });

  describe("element picker", () => {
    const desktopWidth = window.innerWidth;

    // Quasar's Screen plugin updates on a resize event, after a 16 ms debounce.
    async function setWidth(width) {
      window.innerWidth = width;
      window.dispatchEvent(new Event("resize"));
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    afterEach(async () => {
      await setWidth(desktopWidth);
    });

    it("sits in the right column on wide screens", async () => {
      await setWidth(1280);
      const wrapper = mountBuilder();
      expect(wrapper.find(".preview-col [aria-label='Select element']").exists()).toBe(false);
      expect(wrapper.findAll("[aria-label='Select element']")).toHaveLength(1);
    });

    it("stays with the sticky preview on phones", async () => {
      await setWidth(412);
      const wrapper = mountBuilder();
      expect(wrapper.find(".preview-col [aria-label='Select element']").exists()).toBe(true);
      expect(wrapper.findAll("[aria-label='Select element']")).toHaveLength(1);
    });
  });
});
