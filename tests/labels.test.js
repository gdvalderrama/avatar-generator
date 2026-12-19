import { describe, expect, it } from "vitest";
import { formatLayerName, formatStyleName } from "../src/alpaca/labels.js";

describe("formatLayerName", () => {
  it("uses singular names for plural folders", () => {
    expect(formatLayerName("backgrounds")).toBe("Background");
    expect(formatLayerName("accessories")).toBe("Accessory");
  });

  it("falls back to a capitalized name", () => {
    expect(formatLayerName("tail-tip")).toBe("Tail tip");
  });
});

describe("formatStyleName", () => {
  it("splits words and numbers", () => {
    expect(formatStyleName("backgrounds", "blue50")).toBe("Blue 50");
    expect(formatStyleName("backgrounds", "darkblue30")).toBe("Dark blue 30");
    expect(formatStyleName("leg", "tilt-backward")).toBe("Tilt backward");
  });

  it("names the empty accessory None", () => {
    expect(formatStyleName("accessories", "default")).toBe("None");
    expect(formatStyleName("hair", "default")).toBe("Default");
  });
});
