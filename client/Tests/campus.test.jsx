import { describe, it, expect } from "vitest";
import { CAMPUS_CENTER } from "../src/config";
import { campusBounds, isOnCampus, campusMapOptions, outsideMessage } from "../src/utils/campus";

// The map is limited to a square around the centre of the area (Shinas)
describe("campus", () => {
  it("should accept the centre and reject a far away place", () => {
    expect(isOnCampus(CAMPUS_CENTER)).toBe(true);
    expect(isOnCampus([23.588, 58.3829])).toBe(false); // Muscat
  });

  it("should build bounds around the centre for the map", () => {
    const [[south, west], [north, east]] = campusBounds();
    expect(south).toBeLessThan(CAMPUS_CENTER[0]);
    expect(north).toBeGreaterThan(CAMPUS_CENTER[0]);
    expect(west).toBeLessThan(CAMPUS_CENTER[1]);
    expect(east).toBeGreaterThan(CAMPUS_CENTER[1]);
    expect(campusMapOptions().maxBounds).toEqual(campusBounds());
  });

  it("should reject a point just outside the area even when the device accuracy is low", () => {
    const north = campusBounds()[1][0];
    const justOutside = [north + 500 / 111320, CAMPUS_CENTER[1]]; // about 500 m outside
    expect(isOnCampus(justOutside)).toBe(false);
    // the 5 km accuracy slack was removed (concern 3, D-iii): a point outside is refused
    // even if the device reports a low accuracy, so "Use my current location" cannot drift away
    expect(isOnCampus(justOutside, 1000)).toBe(false);
  });

  it("should show the device coordinates in the outside message", () => {
    const text = outsideMessage([24.800229468674324, 56.42918271173916], 350);
    // the message rounds the coordinates to 4 decimals (toFixed(4))
    expect(text).toContain("24.8002, 56.4292");
    expect(text).toContain("350");
  });
});
