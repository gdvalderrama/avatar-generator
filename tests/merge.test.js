import { describe, expect, it } from "vitest";
import { containRect } from "../src/alpaca/merge.js";

describe("containRect", () => {
  it("keeps a square image the full size", () => {
    expect(containRect(720, 720, 720)).toEqual([0, 0, 720, 720]);
  });

  it("scales a smaller square image up", () => {
    expect(containRect(360, 360, 720)).toEqual([0, 0, 720, 720]);
  });

  it("centers a wide image vertically", () => {
    expect(containRect(200, 100, 720)).toEqual([0, 180, 720, 360]);
  });

  it("centers a tall image horizontally", () => {
    expect(containRect(100, 200, 720)).toEqual([180, 0, 360, 720]);
  });
});
