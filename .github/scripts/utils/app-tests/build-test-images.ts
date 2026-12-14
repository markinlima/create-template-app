import { group } from "../github/group";
import { runDockerTest } from "./run-docker-test";

/**
 * Builds the test image of an app once, so every suite runs on it.
 *
 * @param app - Id of the project, as in `projects.json`.
 */
export async function buildTestImages(app: string) {
  await group(`Build ${app}`, () => runDockerTest({ app, build: "only" }));
}
