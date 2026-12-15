import { describe, it, expect } from "vitest";
import {
  MAP_DAYS,
  LOST_DAYS,
  FOUND_DAYS,
  limitFor,
  isExpired,
  isOnMap,
  isInList,
  daysLeft,
} from "../src/utils/expiry";

// Concern 1 - "ping" lifetime: a pin on the map lasts 3 days, a Lost item stays in the
// list for 30 days, a Found item for 7 days. After that the item is hidden from the list
// and the map, but kept in the database (shown on "My Items" with an Expired badge).
const day = 24 * 60 * 60 * 1000;
const make = (ageDays, status = "Lost") => ({
  _id: "1",
  status,
  createdAt: new Date(Date.now() - ageDays * day).toISOString(),
});

describe("expiry", () => {
  it("should use 3 days for the map, 30 for the Lost list, 7 for the Found list", () => {
    expect(MAP_DAYS).toBe(3);
    expect(LOST_DAYS).toBe(30);
    expect(FOUND_DAYS).toBe(7);
    expect(limitFor("map", "Lost")).toBe(3);
    expect(limitFor("map", "Found")).toBe(3);
    expect(limitFor("list", "Lost")).toBe(30);
    expect(limitFor("list", "Found")).toBe(7);
  });

  it("should keep a young item on the map and in the list", () => {
    const item = make(1, "Lost");
    expect(isOnMap(item)).toBe(true);
    expect(isInList(item)).toBe(true);
    expect(isExpired(item, "map")).toBe(false);
    expect(isExpired(item, "list")).toBe(false);
  });

  it("should remove a Lost item from the map after 3 days but keep it in the list until 30", () => {
    const item = make(5, "Lost"); // 5 days old
    expect(isOnMap(item)).toBe(false); // pin gone after 3 days
    expect(isInList(item)).toBe(true); // still in the Lost list (30 days)
  });

  it("should remove a Found item from the list after 7 days but never delete it", () => {
    const item = make(10, "Found");
    expect(isInList(item)).toBe(false); // gone from the Found list after 7 days
    expect(isOnMap(item)).toBe(false); // and gone from the map after 3 days
    // isExpired only reports visibility, it never deletes the item
    expect(isExpired(item, "list")).toBe(true);
  });

  it("should report the days left (0 once expired)", () => {
    expect(daysLeft(make(1, "Lost"), "map")).toBeGreaterThan(0);
    expect(daysLeft(make(40, "Lost"), "list")).toBe(0);
  });
});
