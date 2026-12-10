import { describe, expect, it } from "bun:test";

import { defineLang } from "./define-lang";
import { getParaglideOptions } from "./get-paraglide-options";

describe("getParaglideOptions", () => {
  it("points the project and the output inside the output folder of the app", () => {
    const config = defineLang({
      output: "./src/gen/i18n",
      locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
    });

    expect(getParaglideOptions(config)).toEqual({
      project: "./src/gen/i18n/project/project.inlang",
      outdir: "./src/gen/i18n/paraglide",
      strategy: ["cookie", "preferredLanguage", "baseLocale"],
      cookieName: "PARAGLIDE_LOCALE",
      emitTsDeclarations: true,
    });
  });

  it("passes the cookie domain when the app gives one", () => {
    const config = defineLang({
      output: "./gen",
      cookieDomain: ".example.com",
      locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
    });

    expect(getParaglideOptions(config).cookieDomain).toBe(".example.com");
  });
});
