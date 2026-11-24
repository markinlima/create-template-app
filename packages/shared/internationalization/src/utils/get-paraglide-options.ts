import type { InternationalizationConfig } from "../types/internationalization-options";

/**
 * The options of `paraglideVitePlugin` (and of the compiler) for an app, so the plugin reads the project that
 * `generateInternationalization` wrote and writes the compiled code where the app imports it from.
 *
 * @param config - What `defineInternationalization` returned.
 */
export function getParaglideOptions({
  output,
  strategy,
}: InternationalizationConfig) {
  return {
    project: `${output}/project/project.inlang`,
    outdir: `${output}/paraglide`,
    strategy,
    emitTsDeclarations: true,
  };
}
