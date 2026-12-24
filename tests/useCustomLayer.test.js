import { describe, expect, it } from "vitest";
import { effectScope } from "vue";
import { useCustomLayer } from "../src/composables/useCustomLayer.js";

function withLayer(options) {
  const scope = effectScope();
  const layer = scope.run(() => useCustomLayer(options));
  return { layer, scope };
}

const png = (bytes = 10, name = "me.png") =>
  new File([new Uint8Array(bytes)], name, { type: "image/png" });

describe("useCustomLayer", () => {
  it("accepts an image that loads", async () => {
    const { layer } = withLayer({ load: async () => {} });
    await layer.set(png());
    expect(layer.url.value).toMatch(/^blob:/);
    expect(layer.name.value).toBe("me.png");
    expect(layer.error.value).toBe("");
  });

  it("rejects other file types", async () => {
    const { layer } = withLayer({ load: async () => {} });
    await layer.set(new File(["x"], "notes.txt", { type: "text/plain" }));
    expect(layer.url.value).toBeNull();
    expect(layer.error.value).toMatch(/PNG, JPEG, WebP or GIF/);
  });

  it("rejects files over 5 MB", async () => {
    const { layer } = withLayer({ load: async () => {} });
    await layer.set(png(5 * 1024 * 1024 + 1));
    expect(layer.url.value).toBeNull();
    expect(layer.error.value).toMatch(/under 5 MB/);
  });

  it("keeps the previous image when the new one cannot be read", async () => {
    let fail = false;
    const { layer } = withLayer({
      load: async () => {
        if (fail) throw new Error("broken");
      },
    });
    await layer.set(png(10, "good.png"));
    fail = true;
    await layer.set(png(10, "broken.png"));
    expect(layer.name.value).toBe("good.png");
    expect(layer.error.value).toMatch(/Could not read/);
  });

  it("clear removes the image", async () => {
    const { layer } = withLayer({ load: async () => {} });
    await layer.set(png());
    layer.clear();
    expect(layer.url.value).toBeNull();
    expect(layer.name.value).toBe("");
  });

  it("removes the image when its scope ends", async () => {
    const { layer, scope } = withLayer({ load: async () => {} });
    await layer.set(png());
    scope.stop();
    expect(layer.url.value).toBeNull();
  });
});
