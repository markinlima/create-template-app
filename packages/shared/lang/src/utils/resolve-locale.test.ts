import { describe, expect, it } from "bun:test";

import { resolveLocale } from "./resolve-locale";

describe("resolveLocale", () => {
  it("returns a supported locale as it is", () => {
    expect(resolveLocale("pt-BR")).toBe("pt-BR");
    expect(resolveLocale("en")).toBe("en");
  });

  it("matches the case of the locale loosely", () => {
    expect(resolveLocale("pt-br")).toBe("pt-BR");
    expect(resolveLocale(" EN ")).toBe("en");
  });

  it("falls back to the base locale for a value that is not a supported locale", () => {
    expect(resolveLocale("fr")).toBe("en");
    expect(resolveLocale("pt")).toBe("en");
    expect(resolveLocale("")).toBe("en");
    expect(resolveLocale("<script>")).toBe("en");
  });

  it("falls back to the base locale when there is no value or it is not a string", () => {
    expect(resolveLocale(undefined)).toBe("en");
    expect(resolveLocale(null)).toBe("en");
    expect(resolveLocale(42)).toBe("en");
  });
});
