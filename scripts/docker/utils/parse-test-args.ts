import { DEFAULT_TEST_TARGET } from "../constants/test-stack";
import type { BuildMode } from "../types/build-mode";

/** What the user asked the test script for. */
export interface TestArgs {
  /** The project id, or `all`. Undefined when the user has to pick it. */
  project: string | undefined;
  /** The script of the project to run. */
  target: string;
  /** Leave the stack up after the run. */
  keep: boolean;
  /** Whether to build the test image, run the tests, or both. See {@link BuildMode}. */
  build: BuildMode;
}

/**
 * Reads the arguments of the test script: `[project|all] [script] [--keep] [--build-only | --no-build]`. Flags can be anywhere; any
 * other flag is ignored.
 *
 * @param argv - The arguments after the script name (`Bun.argv.slice(2)`).
 * @returns See {@link TestArgs}.
 */
export function parseTestArgs(argv: string[]): TestArgs {
  const args = argv.filter((arg) => !arg.startsWith("--"));
  const build: BuildMode = argv.includes("--build-only")
    ? "only"
    : argv.includes("--no-build")
      ? "skip"
      : "auto";

  return {
    project: args[0],
    target: args[1] ?? DEFAULT_TEST_TARGET,
    keep: argv.includes("--keep"),
    build,
  };
}
