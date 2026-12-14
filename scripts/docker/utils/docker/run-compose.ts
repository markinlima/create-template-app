import type { ComposeResult } from "../../types/compose-result";
import type { ComposeRunOptions } from "../../types/compose-run-options";
import { buildComposeArgs } from "./build-compose-args";
import { runDocker } from "./run-docker";

/**
 * Runs `docker compose` and waits for it. It never throws: a failure comes back as the exit code (see `runDocker`).
 *
 * @param options - See {@link ComposeRunOptions}.
 * @returns See {@link ComposeResult}.
 * @example
 * await runCompose({ cwd: ROOT_DIR, profiles: ["backend"], args: ["up", "-d"], quiet: true });
 */
export async function runCompose(
  options: ComposeRunOptions,
): Promise<ComposeResult> {
  const { cwd, env, quiet } = options;

  return runDocker({ args: buildComposeArgs(options), cwd, env, quiet });
}
