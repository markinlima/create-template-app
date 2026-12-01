import { describe, expect, it } from "bun:test";

import { findMessageProblems } from "./find-message-problems";

describe("findMessageProblems", () => {
  it("finds nothing when every locale has the same keys", () => {
    expect(
      findMessageProblems({ locales: { "pt-BR": { a: "A" }, en: { a: "A" } } }),
    ).toEqual([]);
  });

  it("reports a supported locale that is missing", () => {
    expect(findMessageProblems({ locales: { "pt-BR": { a: "A" } } })).toEqual([
      "en: the locale is missing",
    ]);
  });

  it("reports a key that the base locale has and another locale lacks, and the reverse", () => {
    expect(
      findMessageProblems({
        locales: { "pt-BR": { a: "A", b: "B" }, en: { a: "A", c: "C" } },
      }),
    ).toEqual([
      "en: missing the key b",
      "en: has the key c, which pt-BR does not",
    ]);
  });

  it("reports an empty message", () => {
    expect(
      findMessageProblems({ locales: { "pt-BR": { a: "A" }, en: { a: " " } } }),
    ).toEqual(["en: the message a is empty"]);
  });

  it("reports a locale that is not supported", () => {
    expect(
      findMessageProblems({
        locales: { "pt-BR": { a: "A" }, en: { a: "A" }, fr: { a: "A" } },
      }),
    ).toEqual(["fr: not a supported locale"]);
  });
});
