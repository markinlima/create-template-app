import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { compile } from "@inlang/paraglide-js";

import type { InternationalizationConfig } from "../types/internationalization-options";
import { createInlangSettings } from "../utils/create-inlang-settings";
import { getParaglideOptions } from "../utils/get-paraglide-options";
import { findMessageProblems } from "./find-message-problems";

/** Options of {@link generateInternationalization}. */
export interface GenerateInternationalizationOptions {
  /**
   * Folder `output` is relative to: the root of the app.
   * @defaultValue process.cwd()
   */
  cwd?: string;
}

/**
 * Generates the internationalization of an app inside its `output` folder: the messages (one JSON per locale), the inlang
 * project built from the shared locales, and the compiled Paraglide code. Everything there is rewritten each time.
 *
 * The message plugin is the one pinned by this package, so the build never loads code from the network.
 *
 * @param config - What `defineInternationalization` returned.
 * @param options - See {@link GenerateInternationalizationOptions}.
 * @throws When the app does not implement every supported locale, before anything is written.
 */
export async function generateInternationalization(
  config: InternationalizationConfig,
  { cwd = process.cwd() }: GenerateInternationalizationOptions = {},
) {
  const problems = findMessageProblems({ locales: config.locales });

  if (problems.length > 0) {
    throw new Error(
      `The messages of this app are incomplete:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`,
    );
  }

  const options = getParaglideOptions(config);
  const projectDir = path.resolve(cwd, options.project);
  const projectParent = path.dirname(projectDir);
  const pluginFile = fileURLToPath(
    import.meta.resolve("@inlang/plugin-message-format"),
  );
  const pluginPath = path
    .relative(projectParent, pluginFile)
    .split(path.sep)
    .join("/");

  await rm(projectParent, { recursive: true, force: true });
  await mkdir(path.join(projectParent, "messages"), { recursive: true });
  await mkdir(projectDir, { recursive: true });

  for (const [locale, messages] of Object.entries(config.locales)) {
    const file = {
      $schema: "https://inlang.com/schema/inlang-message-format",
      ...messages,
    };

    await writeFile(
      path.join(projectParent, "messages", `${locale}.json`),
      `${JSON.stringify(file, null, 2)}\n`,
    );
  }

  await writeFile(
    path.join(projectDir, "settings.json"),
    `${JSON.stringify(createInlangSettings({ pluginPath }), null, 2)}\n`,
  );

  await compile({
    ...options,
    project: projectDir,
    outdir: path.resolve(cwd, options.outdir),
  });
}
