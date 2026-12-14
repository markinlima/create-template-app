import type { ComposeResult } from "../../types/compose-result";
import type { DockerRunOptions } from "../../types/docker-run-options";

/** The exit code of a shell when the command is not found. */
const COMMAND_NOT_FOUND = 127;

/**
 * Runs `docker` with the given arguments and waits for it. It never throws: a failure comes back as the exit code, and a `docker` that
 * cannot be started (not installed, not in the PATH) comes back as `127` with the reason in `stderr`.
 *
 * @param options - See {@link DockerRunOptions}.
 * @returns See {@link ComposeResult}.
 */
export async function runDocker(
  options: DockerRunOptions,
): Promise<ComposeResult> {
  const { args, cwd, env = {}, quiet = false } = options;

  try {
    const process = Bun.spawn(["docker", ...args], {
      cwd,
      env: { ...Bun.env, ...env },
      stdin: "ignore",
      stdout: quiet ? "ignore" : "inherit",
      stderr: quiet ? "pipe" : "inherit",
    });

    const [exitCode, stderr] = await Promise.all([
      process.exited,
      quiet ? new Response(process.stderr).text() : Promise.resolve(""),
    ]);

    return { exitCode, stderr };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const stderr = `Não foi possível executar o docker (ele está instalado e no PATH?): ${reason}`;

    if (!quiet) {
      console.error(stderr);
    }

    return { exitCode: COMMAND_NOT_FOUND, stderr };
  }
}
