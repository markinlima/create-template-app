import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "bun:test";

import { defineInternationalization } from "../utils/define-internationalization";
import { generateInternationalization } from "./generate-internationalization";

let dir = "";

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("generateInternationalization", () => {
  it("writes the project and compiles the messages inside the output folder", async () => {
    dir = await mkdtemp(path.join(tmpdir(), "i18n-"));
    const config = defineInternationalization({
      output: "gen/i18n",
      locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
    });

    await generateInternationalization(config, { cwd: dir });

    const settings = JSON.parse(
      await readFile(
        path.join(dir, "gen/i18n/project/project.inlang/settings.json"),
        "utf8",
      ),
    );
    const en = JSON.parse(
      await readFile(
        path.join(dir, "gen/i18n/project/messages/en.json"),
        "utf8",
      ),
    );
    const messages = await readFile(
      path.join(dir, "gen/i18n/paraglide/messages.js"),
      "utf8",
    );

    expect(settings.locales).toEqual(["pt-BR", "en"]);
    expect(settings.modules[0]).toMatch(/plugin-message-format/);
    expect(en.title).toBe("Hi");
    expect(messages).toContain("messages/_index.js");
    expect(
      await readFile(
        path.join(dir, "gen/i18n/paraglide/messages/title.js"),
        "utf8",
      ),
    ).toContain("Oi");
  });

  it("refuses an incomplete app and writes nothing", async () => {
    dir = await mkdtemp(path.join(tmpdir(), "i18n-"));
    const config = defineInternationalization({
      output: "gen/i18n",
      // @ts-expect-error: the keys differ, to prove the check also runs without the types
      locales: { "pt-BR": { title: "Oi" }, en: {} },
    });

    await expect(
      generateInternationalization(config, { cwd: dir }),
    ).rejects.toThrow("en: missing the key title");
    expect(
      await Bun.file(
        path.join(dir, "gen/i18n/project/messages/en.json"),
      ).exists(),
    ).toBe(false);
  });
});
