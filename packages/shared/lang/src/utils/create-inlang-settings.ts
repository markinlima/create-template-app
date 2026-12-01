import { baseLocale, locales } from "../constants/locales";

/** Options of {@link createInlangSettings}. */
export interface CreateInlangSettingsOptions {
  /** Path of the message plugin, relative to the folder that holds the `project.inlang` folder (inlang resolves it from there). */
  pluginPath: string;
}

/**
 * The `settings.json` of an app's inlang project: the shared base locale and locales, and the app's own `messages/` folder
 * (next to the project folder).
 *
 * @param options - See {@link CreateInlangSettingsOptions}.
 */
export function createInlangSettings({
  pluginPath,
}: CreateInlangSettingsOptions) {
  return {
    $schema: "https://inlang.com/schema/project-settings",
    baseLocale,
    locales: [...locales],
    modules: [pluginPath],
    "plugin.inlang.messageFormat": {
      pathPattern: "./messages/{locale}.json",
    },
  };
}
