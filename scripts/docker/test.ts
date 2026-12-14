import { ROOT_DIR } from "./constants/root-dir";
import { findTestProjects } from "./utils/find-test-projects";
import { parseTestArgs } from "./utils/parse-test-args";
import { runAppTests } from "./utils/run-app-tests";

const ALL = "all";

/**
 * Runs the tests of the projects in Docker, each in a stack of its own. Run with
 * `bun run script:test-project [project|all] [script] [--keep] [--build-only | --no-build]`: the project (asked when missing), the script
 * of the project to run (`test:all` by default), `--keep` to leave the stack up, `--build-only` to build the test image and stop and
 * `--no-build` to run on an image that is already built. The CI uses the same entry, so a project is tested the same way everywhere.
 */
async function test() {
  const {
    project: requested,
    target,
    keep,
    build,
  } = parseTestArgs(Bun.argv.slice(2));
  const projects = await findTestProjects();

  let choice = requested;

  if (!choice) {
    // NOTE: loaded here because the CI runs this script without installing the dependencies, and it always passes the project.
    const { chooseProject } = await import("./utils/terminal/choose-project");
    choice = await chooseProject(projects, ALL);
  }

  const ids = projects.map((project) => project.id);
  const selected =
    choice === ALL
      ? projects
      : projects.filter((project) => project.id === choice);

  if (selected.length === 0) {
    console.error(
      `"${choice}" não tem testes em Docker. Projetos: ${ids.join(", ")}.`,
    );
    process.exit(1);
  }

  const failed: string[] = [];

  for (const project of selected) {
    console.log(`\n▶ ${project.id}: ${build === "only" ? "build" : target}`);

    const exitCode = await runAppTests({
      project,
      target,
      root: ROOT_DIR,
      keep,
      build,
    });

    if (exitCode !== 0) {
      failed.push(project.id);
    }
  }

  if (failed.length > 0) {
    console.error(`\n❌ Falharam: ${failed.join(", ")}`);
    process.exit(1);
  }

  console.log(
    `\n✅ Passaram: ${selected.map((project) => project.id).join(", ")}`,
  );
}

await test();
