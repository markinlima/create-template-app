import { describe, expect, it } from "bun:test";

import { defineLang } from "./define-lang";

describe("defineLang", () => {
  it("keeps the output and the locales, and defaults the strategy", () => {
    const config = defineLang({
      output: "./src/gen/i18n/",
      locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
    });

    expect(config.output).toBe("./src/gen/i18n");
    expect(config.locales).toEqual({
      "pt-BR": { title: "Oi" },
      en: { title: "Hi" },
    });
    expect(config.strategy).toEqual([
      "cookie",
      "preferredLanguage",
      "baseLocale",
    ]);
  });

  it("uses the strategy of the app when it gives one", () => {
    const config = defineLang({
      output: "./gen",
      strategy: ["cookie", "baseLocale"],
      locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
    });

    expect(config.strategy).toEqual(["cookie", "baseLocale"]);
  });

  it("asks for the same keys in every locale, at the type level", () => {
    const config = defineLang({
      output: "./gen",
      locales: {
        en: { title: "Hi" },
        // @ts-expect-error: `pt-BR` lacks the key `title`
        "pt-BR": {},
      },
    });

    expect(config.locales["pt-BR"]).toEqual({});
  });
});
