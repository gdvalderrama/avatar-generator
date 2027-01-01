import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { effectScope } from "vue";
import { useShareLink } from "../src/composables/useShareLink.js";

const LINK = "https://example.test/avatar-generator/?hair=curls";

let scope;

function setup(nav) {
  scope = effectScope();
  return scope.run(() => useShareLink({ nav, getUrl: () => LINK }));
}

describe("useShareLink", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    scope.stop();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("opens the share sheet when the browser has one", async () => {
    const nav = { share: vi.fn(async () => {}), clipboard: { writeText: vi.fn() } };
    const link = setup(nav);
    expect(link.canShare).toBe(true);

    await link.share();
    expect(nav.share).toHaveBeenCalledWith({ title: "My alpaca", url: LINK });
    expect(nav.clipboard.writeText).not.toHaveBeenCalled();
    expect(link.error.value).toBe("");
  });

  it("copies the link when there is no share sheet, and says so for a while", async () => {
    const nav = { clipboard: { writeText: vi.fn(async () => {}) } };
    const link = setup(nav);
    expect(link.canShare).toBe(false);

    await link.share();
    expect(nav.clipboard.writeText).toHaveBeenCalledWith(LINK);
    expect(link.message.value).toBe("Link copied.");

    vi.advanceTimersByTime(4000);
    expect(link.message.value).toBe("");
  });

  it("shows no error when the user closes the share sheet", async () => {
    const abort = Object.assign(new Error("closed"), { name: "AbortError" });
    const link = setup({ share: vi.fn(async () => Promise.reject(abort)) });
    await link.share();
    expect(link.error.value).toBe("");
  });

  it("shows an error when copying fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const link = setup({ clipboard: { writeText: vi.fn(async () => Promise.reject(new Error("denied"))) } });
    await link.share();
    expect(link.error.value).toMatch(/Copy it from the address bar/);
    expect(link.message.value).toBe("");
  });
});
