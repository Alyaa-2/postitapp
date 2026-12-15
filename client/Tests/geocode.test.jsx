import { describe, it, expect, vi, afterEach } from "vitest";
import { reverseGeocode } from "../src/utils/geocode";

// OpenCage reverse geocoding (Activity 11). The internet call is replaced by a fake one.
describe("geocode", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("should return the city, region and country from the OpenCage answer", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: async () => ({
          status: { code: 200, message: "OK" },
          results: [
            {
              formatted: "Shinas, Oman",
              components: { town: "Shinas", state: "Al Batinah North Governorate", country: "Oman" },
            },
          ],
        }),
      }),
    );
    const info = await reverseGeocode([24.7456, 56.4651], "test-key");
    expect(info.text).toBe("Shinas, Al Batinah North Governorate, Oman");
    expect(fetch).toHaveBeenCalledOnce();
    expect(fetch.mock.calls[0][0]).toContain("key=test-key");
  });

  it("should fail when there is no OpenCage key", async () => {
    await expect(reverseGeocode([24.7456, 56.4651], "")).rejects.toThrow(/key/i);
  });
});
