import { describe, expect, it } from "bun:test";

import { digitsToCents } from "./digits-to-cents";

describe("digitsToCents", () => {
  it("reads plain digits and formatted text the same way", () => {
    expect(digitsToCents("1999")).toBe(1999);
    expect(digitsToCents("R$ 19,99")).toBe(1999);
    expect(digitsToCents("R$ 1.234,50")).toBe(123450);
  });

  it("drops the last digit when the last character is deleted", () => {
    expect(digitsToCents("R$ 19,9")).toBe(199);
  });

  it("gives 0 for a text without digits", () => {
    expect(digitsToCents("")).toBe(0);
    expect(digitsToCents("R$ ")).toBe(0);
  });

  it("keeps only the first 12 digits", () => {
    expect(digitsToCents("1234567890123456")).toBe(123456789012);
  });
});
