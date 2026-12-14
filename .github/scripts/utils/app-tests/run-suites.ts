import { group } from "../github/group";
import { runDockerTest } from "./run-docker-test";

export interface RunSuitesOptions {
  /** Id of the project, as in `projects.json`. */
  app: string;
  suites: string[];
}

/**
 * Runs every suite, even after one fails, so a single run reports all of them.
 *
 * @param options - See {@link RunSuitesOptions}.
 * @returns The suites that failed, empty when all passed.
 */
export async function runSuites(options: RunSuitesOptions) {
  const failed: string[] = [];
  for (const suite of options.suites) {
    await group(`Run ${suite} tests`, async () => {
      try {
        await runDockerTest({
          app: options.app,
          target: `test:${suite}`,
          build: "skip",
        });
      } catch {
        failed.push(suite);
        console.log(`::error::The ${suite} tests of ${options.app} failed.`);
      }
    });
  }
  return failed;
}
