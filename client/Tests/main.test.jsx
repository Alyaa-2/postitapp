import { it, expect, describe } from "vitest";

//  check that Vitest is configured properly
describe("main", () => {
  it("should result to pass", () => {
    expect(1).toBeTruthy(); //assertion that 1 is truthy using the toBeTruthy matcher
  });
});
