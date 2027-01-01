import { describe, expect, it } from "vitest";
import { DEFAULT_STYLES, LAYER_ORDER, STYLES } from "../src/alpaca/layers.js";
import { useAlpaca } from "../src/composables/useAlpaca.js";

describe("useAlpaca", () => {
  it("starts with the default styles", () => {
    const { alpaca } = useAlpaca();
    expect({ ...alpaca }).toEqual(DEFAULT_STYLES);
  });

  it("sets the style of the selected layer", () => {
    const { alpaca, selectLayer, setStyle } = useAlpaca();
    selectLayer("hair");
    setStyle("curls");
    expect(alpaca.hair).toBe("curls");
  });

  it("randomize picks from each layer's styles", () => {
    const { alpaca, randomize } = useAlpaca({ random: () => 0.999 });
    randomize();
    for (const layer of LAYER_ORDER) {
      expect(alpaca[layer]).toBe(STYLES[layer].at(-1));
    }
  });

  it("returns layer URLs in draw order", () => {
    const { layerUrls } = useAlpaca();
    expect(layerUrls.value).toHaveLength(LAYER_ORDER.length);
    expect(layerUrls.value.every(Boolean)).toBe(true);
  });

  it("describes only the layers that are not default", () => {
    const { description, selectLayer, setStyle } = useAlpaca();
    selectLayer("eyes");
    setStyle("star");
    expect(description.value).toBe("Alpaca with eyes: star");
  });

  it("describes the default alpaca as default", () => {
    const { description, selectLayer, setStyle } = useAlpaca();
    expect(description.value).toBe("Alpaca with default style");
    selectLayer("backgrounds");
    setStyle("red60");
    expect(description.value).toBe("Alpaca with background: red 60");
  });

  it("reset goes back to the default styles", () => {
    const { alpaca, randomize, reset } = useAlpaca({ random: () => 0.999 });
    randomize();
    reset();
    expect({ ...alpaca }).toEqual(DEFAULT_STYLES);
  });

  it("urlsFor swaps one layer without changing the state", () => {
    const { alpaca, urlsFor, layerUrls } = useAlpaca();
    const urls = urlsFor({ hair: "curls" });
    const hairIndex = LAYER_ORDER.indexOf("hair");
    expect(urls[hairIndex]).not.toBe(layerUrls.value[hairIndex]);
    expect(alpaca.hair).toBe("default");
  });
});
