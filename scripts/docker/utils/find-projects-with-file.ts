import path from "node:path";

import { PROJECT_CONFIG } from "../constants/projects";
import { ROOT_DIR } from "../constants/root-dir";
import type { ProjectConfig } from "../types/project-config";

/** Options of {@link findProjectsWithFile}. */
export interface FindProjectsWithFileOptions {
  /** The file, relative to the folder of the project, that the project must have, e.g. `docker-compose.yml`. */
  file: string;
  /**
   * The projects to look at, from `projects.json`.
   * @defaultValue every project of `projects.json`
   */
  projects?: ProjectConfig[];
  /**
   * The root of the repo, where the folders of the projects are.
   * @defaultValue the root of this repo
   */
  root?: string;
}

/**
 * Lists the projects whose folder has the given file.
 *
 * @param options - See {@link FindProjectsWithFileOptions}.
 * @returns The projects with the file, in the order of `projects`.
 */
export async function findProjectsWithFile({
  file,
  projects = PROJECT_CONFIG,
  root = ROOT_DIR,
}: FindProjectsWithFileOptions): Promise<ProjectConfig[]> {
  const found: ProjectConfig[] = [];

  for (const project of projects) {
    if (await Bun.file(path.join(root, project.path, file)).exists()) {
      found.push(project);
    }
  }

  return found;
}
