import type { LangConfig } from "../types/lang-options";

/**
 * The options of `paraglideVitePlugin` (and of the compiler) for an app, so the plugin reads the project that
 * `generateLang` wrote and writes the compiled code where the app imports it from.
 *
 * @param config - What `defineLang` returned.
 */
export function getParaglideOptions({ output, strategy }: LangConfig) {
  return {
    project: `${output}/project/project.inlang`,
    outdir: `${output}/paraglide`,
    strategy,
    emitTsDeclarations: true,
  };
}
