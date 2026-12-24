import { describe, expect, it } from "vitest";
import { DEFAULT_STYLES, LAYER_ORDER, PICKER_ORDER, STYLES, buildLayers, layerUrl } from "../src/alpaca/layers.js";

describe("buildLayers", () => {
  it("groups files by layer and sorts styles", () => {
    const { urls, styles } = buildLayers({
      "../assets/alpaca/hair/short.png": "/short.png",
      "../assets/alpaca/hair/bang.png": "/bang.png",
      "../assets/alpaca/eyes/star.png": "/star.png",
      "../assets/alpaca/readme.txt": "/ignored",
    });
    expect(styles.hair).toEqual(["bang", "short"]);
    expect(styles.eyes).toEqual(["star"]);
    expect(styles.ears).toEqual([]);
    expect(urls.hair.bang).toBe("/bang.png");
  });
});

describe("real layer files", () => {
  it("has at least one style for every layer", () => {
    for (const layer of LAYER_ORDER) {
      expect(STYLES[layer].length, layer).toBeGreaterThan(0);
    }
  });

  it("has an image for every default style", () => {
    for (const layer of LAYER_ORDER) {
      expect(layerUrl(layer, DEFAULT_STYLES[layer]), layer).toBeTruthy();
    }
  });

  it("shows every layer in the picker", () => {
    expect([...PICKER_ORDER].sort()).toEqual([...LAYER_ORDER].sort());
  });
});
