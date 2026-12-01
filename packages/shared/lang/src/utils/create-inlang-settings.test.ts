import { describe, expect, it } from "bun:test";

import { baseLocale, locales } from "../constants/locales";
import { createInlangSettings } from "./create-inlang-settings";

describe("createInlangSettings", () => {
  it("uses the shared base locale and locales", () => {
    const settings = createInlangSettings({ pluginPath: "../plugin.js" });

    expect(settings.baseLocale).toBe(baseLocale);
    expect(settings.locales).toEqual([...locales]);
  });

  it("loads the message plugin from the given path and reads the app's messages folder", () => {
    const settings = createInlangSettings({ pluginPath: "../plugin.js" });

    expect(settings.modules).toEqual(["../plugin.js"]);
    expect(settings["plugin.inlang.messageFormat"].pathPattern).toBe(
      "./messages/{locale}.json",
    );
  });
});
