import { describe, expect, it } from "bun:test";

import { defineInternationalization } from "./define-internationalization";

describe("defineInternationalization", () => {
  it("keeps the output and the locales, and defaults the strategy", () => {
    const config = defineInternationalization({
      output: "./src/gen/i18n/",
      locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
    });

    expect(config.output).toBe("./src/gen/i18n");
    expect(config.locales).toEqual({
      "pt-BR": { title: "Oi" },
      en: { title: "Hi" },
    });
    expect(config.strategy).toEqual([
      "localStorage",
      "preferredLanguage",
      "baseLocale",
    ]);
  });

  it("uses the strategy of the app when it gives one", () => {
    const config = defineInternationalization({
      output: "./gen",
      strategy: ["cookie", "baseLocale"],
      locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
    });

    expect(config.strategy).toEqual(["cookie", "baseLocale"]);
  });

  it("asks for the same keys in every locale, at the type level", () => {
    const config = defineInternationalization({
      output: "./gen",
      locales: {
        "pt-BR": { title: "Oi" },
        // @ts-expect-error: `en` lacks the key `title`
        en: {},
      },
    });

    expect(config.locales.en).toEqual({});
  });
});
