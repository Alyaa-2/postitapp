import { describe, it, expect } from "vitest";
import { distanceKm, formatDistance } from "../src/utils/distance";

// Location-based service: distance between two [lat, lng] points
describe("distance", () => {
  it("should be 0 for the same point", () => {
    expect(distanceKm([24.800229468674324, 56.42918271173916], [24.800229468674324, 56.42918271173916])).toBeCloseTo(0, 5);
  });

  it("should be about 111 km for 1 degree of latitude", () => {
    expect(distanceKm([0, 0], [1, 0])).toBeCloseTo(111.19, 0);
  });

  it("should format short distances in metres and long ones in km", () => {
    expect(formatDistance(0.4)).toBe("400 m");
    expect(formatDistance(2.345)).toBe("2.3 km");
  });
});
