import { describe, expect, it } from "bun:test";

import { defineInternationalization } from "./define-internationalization";
import { getParaglideOptions } from "./get-paraglide-options";

describe("getParaglideOptions", () => {
  it("points the project and the output inside the output folder of the app", () => {
    const config = defineInternationalization({
      output: "./src/gen/i18n",
      locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
    });

    expect(getParaglideOptions(config)).toEqual({
      project: "./src/gen/i18n/project/project.inlang",
      outdir: "./src/gen/i18n/paraglide",
      strategy: ["localStorage", "preferredLanguage", "baseLocale"],
      emitTsDeclarations: true,
    });
  });
});
