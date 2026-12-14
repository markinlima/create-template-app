import { join } from "node:path";

import {
  BUILD_ENV_SECRET_ID,
  DOCKERFILE,
  PRODUCTION_TARGET,
} from "../../constants/production-image";

/** Options of {@link buildImageArgs}. */
export interface BuildImageArgsOptions {
  /** The folder of the project, relative to the root of the repo, e.g. `apps/web`. It holds the Dockerfile. */
  path: string;
  /** The names to tag the image with. */
  tags: string[];
  /** Push the image to the registry; otherwise it is loaded into the local Docker. */
  push: boolean;
  /** A dotenv file passed as the BuildKit secret of the build-time envs. */
  buildEnv?: string;
}

/**
 * The arguments of `docker buildx build` for the production image of a project. The context is the root of the repo, because the build
 * needs the workspaces, and the base image is always pulled so the image holds the current one.
 *
 * @param options - See {@link BuildImageArgsOptions}.
 * @returns The arguments after `docker`, to run from the root of the repo.
 */
export function buildImageArgs({
  path,
  tags,
  push,
  buildEnv,
}: BuildImageArgsOptions): string[] {
  return [
    "buildx",
    "build",
    "--file",
    join(path, DOCKERFILE),
    "--target",
    PRODUCTION_TARGET,
    "--pull",
    ...tags.flatMap((tag) => ["--tag", tag]),
    ...(buildEnv
      ? ["--secret", `id=${BUILD_ENV_SECRET_ID},src=${buildEnv}`]
      : []),
    push ? "--push" : "--load",
    ".",
  ];
}
