import { describe, expect, it } from "vitest";
import { DEFAULT_STYLES } from "../src/alpaca/layers.js";
import { decodeStyles, encodeStyles } from "../src/alpaca/urlState.js";

describe("encodeStyles", () => {
  it("gives an empty query for the default alpaca", () => {
    expect(encodeStyles(DEFAULT_STYLES)).toBe("");
  });

  it("keeps only the styles that differ from the default", () => {
    expect(encodeStyles({ ...DEFAULT_STYLES, hair: "curls", eyes: "star" })).toBe(
      "hair=curls&eyes=star"
    );
  });
});

describe("decodeStyles", () => {
  it("reads known layers and styles", () => {
    expect(decodeStyles("?hair=curls&backgrounds=red60")).toEqual({
      hair: "curls",
      backgrounds: "red60",
    });
  });

  it("drops unknown layers and styles", () => {
    expect(decodeStyles("?hair=mohawk&tail=long&eyes=star")).toEqual({ eyes: "star" });
  });

  it("maps the removed quiff hair to fancy, which had the same image", () => {
    expect(decodeStyles("?hair=quiff")).toEqual({ hair: "fancy" });
  });

  it("round-trips with encodeStyles", () => {
    const styles = { ...DEFAULT_STYLES, leg: "cookie", accessories: "glasses" };
    expect({ ...DEFAULT_STYLES, ...decodeStyles(encodeStyles(styles)) }).toEqual(styles);
  });
});
