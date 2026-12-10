import { describe, expect, it } from "bun:test";

import { findMessageProblems } from "./find-message-problems";

describe("findMessageProblems", () => {
  it("finds nothing when every locale has the same keys", () => {
    expect(
      findMessageProblems({ locales: { en: { a: "A" }, "pt-BR": { a: "A" } } }),
    ).toEqual([]);
  });

  it("reports a supported locale that is missing", () => {
    expect(findMessageProblems({ locales: { en: { a: "A" } } })).toEqual([
      "pt-BR: the locale is missing",
    ]);
  });

  it("reports a key that the base locale has and another locale lacks, and the reverse", () => {
    expect(
      findMessageProblems({
        locales: { en: { a: "A", b: "B" }, "pt-BR": { a: "A", c: "C" } },
      }),
    ).toEqual([
      "pt-BR: missing the key b",
      "pt-BR: has the key c, which en does not",
    ]);
  });

  it("reports an empty message", () => {
    expect(
      findMessageProblems({ locales: { en: { a: "A" }, "pt-BR": { a: " " } } }),
    ).toEqual(["pt-BR: the message a is empty"]);
  });

  it("reports a locale that is not supported", () => {
    expect(
      findMessageProblems({
        locales: { en: { a: "A" }, "pt-BR": { a: "A" }, fr: { a: "A" } },
      }),
    ).toEqual(["fr: not a supported locale"]);
  });
});
