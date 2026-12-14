import { DOCKERFILE } from "../constants/production-image";
import type { ProjectConfig } from "../types/project-config";
import { findProjectsWithFile } from "./find-projects-with-file";

/**
 * Lists the projects that are built into an image: the ones whose folder has a Dockerfile.
 *
 * @returns The projects with a Dockerfile, in the order of `projects.json`.
 */
export function findImageProjects(): Promise<ProjectConfig[]> {
  return findProjectsWithFile({ file: DOCKERFILE });
}
