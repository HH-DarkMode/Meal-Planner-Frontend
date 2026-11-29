import { afterEach, describe, expect, it, vi } from "vitest";
import { recordAppUsage } from "./appUsageApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("recordAppUsage", () => {
  it("records today's use and returns the streak summary", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ current: 3, longest: 7 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(recordAppUsage("2026-11-29")).resolves.toEqual({ current: 3, longest: 7 });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/activity/use?today=2026-11-29"),
      expect.objectContaining({ method: "POST", credentials: "include" }),
    );
  });

  it("throws when activity tracking fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));

    await expect(recordAppUsage("2026-11-29")).rejects.toThrow("App usage streak loading failed");
  });
});
