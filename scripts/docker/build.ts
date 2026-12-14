import { ROOT_DIR } from "./constants/root-dir";
import { buildImageArgs } from "./utils/docker/build-image-args";
import { runDocker } from "./utils/docker/run-docker";
import { findImageProjects } from "./utils/find-image-projects";
import { parseBuildArgs } from "./utils/parse-build-args";

/**
 * Builds the production image of a project, to look at it or to push it. Run with
 * `bun run script:build-project [project] [--tag name]... [--push] [--build-env file]`: the project (asked when missing), the names to
 * tag it with (`<project>:local` by default), `--push` to send it to the registry instead of loading it into the local Docker, and
 * `--build-env` for a dotenv file passed as the BuildKit secret of the build-time envs. The release pipeline uses the same entry.
 */
function fail(message: string): never {
  console.error(`\n❌ ${message}`);
  process.exit(1);
}

async function build() {
  const {
    project: requested,
    tags,
    push,
    buildEnv,
  } = parseBuildArgs(Bun.argv.slice(2));
  const projects = await findImageProjects();

  let choice = requested;

  if (!choice) {
    // NOTE: loaded here because the CI runs this script without installing the dependencies, and it always passes the project.
    const { chooseImageProject } = await import(
      "./utils/terminal/choose-image-project"
    );
    choice = await chooseImageProject(projects);
  }

  const project = projects.find((candidate) => candidate.id === choice);

  if (!project) {
    fail(
      `"${choice}" não tem Dockerfile. Projetos: ${projects.map((candidate) => candidate.id).join(", ")}.`,
    );
  }

  if (buildEnv && !(await Bun.file(buildEnv).exists())) {
    fail(`O arquivo de envs "${buildEnv}" (--build-env) não existe.`);
  }

  const image = tags.length > 0 ? tags : [`${project.id}:local`];
  console.log(`\n▶ ${project.id}: ${image.join(", ")}${push ? " (push)" : ""}`);

  const { exitCode } = await runDocker({
    args: buildImageArgs({ path: project.path, tags: image, push, buildEnv }),
    cwd: ROOT_DIR,
  });

  if (exitCode !== 0) {
    console.error(`\n❌ O build de ${project.id} falhou.`);
    process.exit(exitCode);
  }

  console.log(`\n✅ ${project.id} buildado.`);
}

try {
  await build();
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
