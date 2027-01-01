// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mergeLayers, saveBlob } from "../src/alpaca/merge.js";

// happy-dom does not load images or draw on a canvas, so both are fakes.
// An image whose src contains "broken" fails to load; the others load
// with the size given in the src ("a.png?360x180" is 360 x 180).
class FakeImage {
  set src(value) {
    this._src = value;
    const [width, height] = (value.split("?")[1] ?? "720x720").split("x").map(Number);
    this.naturalWidth = width;
    this.naturalHeight = height;
    queueMicrotask(() => (value.includes("broken") ? this.onerror() : this.onload()));
  }

  get src() {
    return this._src;
  }
}

function fakeCanvas({ blob = new Blob(["png"], { type: "image/png" }) } = {}) {
  const context = { drawImage: vi.fn() };
  const canvas = {
    getContext: vi.fn(() => context),
    toBlob: vi.fn((callback, type) => callback(type === "image/png" ? blob : null)),
  };
  return { canvas, context };
}

describe("mergeLayers", () => {
  let canvas;
  let context;

  beforeEach(() => {
    vi.stubGlobal("Image", FakeImage);
    ({ canvas, context } = fakeCanvas());
    const createElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag) =>
      tag === "canvas" ? canvas : createElement(tag)
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("draws the images bottom to top and returns a PNG blob", async () => {
    const blob = await mergeLayers(["background.png", "hair.png"]);

    expect(canvas.width).toBe(720);
    expect(canvas.height).toBe(720);
    const drawn = context.drawImage.mock.calls.map(([image]) => image.src);
    expect(drawn).toEqual(["background.png", "hair.png"]);
    expect(blob.type).toBe("image/png");
  });

  it("fits an image of another size into the square", async () => {
    await mergeLayers(["wide.png?360x180"], 720);
    const [, ...rect] = context.drawImage.mock.calls[0];
    expect(rect).toEqual([0, 180, 720, 360]);
  });

  it("fails when an image does not load", async () => {
    await expect(mergeLayers(["ok.png", "broken.png"])).rejects.toThrow(
      "Could not load image: broken.png"
    );
    expect(context.drawImage).not.toHaveBeenCalled();
  });

  it("fails when the canvas cannot be exported", async () => {
    canvas.toBlob.mockImplementation((callback) => callback(null));
    await expect(mergeLayers(["ok.png"])).rejects.toThrow("Could not export the canvas");
  });
});

describe("saveBlob", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    URL.createObjectURL = vi.fn(() => "blob:fake");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("clicks a download link for the blob and then frees its URL", () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
      expect(this.href).toBe("blob:fake");
      expect(this.download).toBe("alpaca.png");
    });
    const blob = new Blob(["png"]);

    saveBlob(blob, "alpaca.png");

    expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
    expect(click).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:fake");
  });
});
