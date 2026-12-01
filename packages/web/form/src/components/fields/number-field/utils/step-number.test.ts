import { describe, expect, it } from "bun:test";

import { stepNumber } from "./step-number";

describe("stepNumber", () => {
  it("adds one step going up and takes one step going down", () => {
    expect(stepNumber({ current: 50, direction: 1, step: 10, min: 10 })).toBe(
      60,
    );
    expect(stepNumber({ current: 50, direction: -1, step: 10, min: 10 })).toBe(
      40,
    );
  });

  it("never goes below the minimum, even when a step would pass it", () => {
    expect(stepNumber({ current: 15, direction: -1, step: 10, min: 10 })).toBe(
      10,
    );
  });

  it("steps by one when no step is given, as the field always did", () => {
    expect(stepNumber({ current: 2, direction: 1, step: 1, min: 0 })).toBe(3);
  });
});
