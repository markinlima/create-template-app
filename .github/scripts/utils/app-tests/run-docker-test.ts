import { $ } from "bun";

import { DOCKER_TEST_ENTRY } from "../../constants/docker-test-entry";
import { CiError } from "../github/ci-error";

export interface RunDockerTestOptions {
  /** Id of the project, as in `projects.json`. */
  app: string;
  /** Script of the project to run (e.g. `test:unit`). Not used when only building. */
  target?: string;
  /** `only` builds the test image and stops; `skip` runs on an image that is already built. */
  build: "only" | "skip";
}

/**
 * Runs the Docker test script of the repo root (`bun run script:test-project`) for one project, so the CI and a developer test a project
 * the same way. It builds the image in one call and runs each suite in another, which lets every suite share the image.
 *
 * @param options - See {@link RunDockerTestOptions}.
 * @throws {CiError} When the script exits with an error (the build or the suite failed), with the exit code in the message.
 */
export async function runDockerTest(options: RunDockerTestOptions) {
  const { app, target, build } = options;
  const flag = build === "only" ? "--build-only" : "--no-build";
  const args = [app, ...(target ? [target] : []), flag];
  const what =
    build === "only"
      ? `The build of the test image of ${app}`
      : `The ${target} run of ${app}`;

  try {
    await $`bun ${DOCKER_TEST_ENTRY} ${args}`;
  } catch (error) {
    const detail =
      error instanceof $.ShellError
        ? `exit ${error.exitCode}`
        : error instanceof Error
          ? error.message
          : String(error);
    throw new CiError(`${what} failed (${detail}).`);
  }
}
