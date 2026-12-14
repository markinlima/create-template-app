import * as p from "@clack/prompts";

import type { ProjectConfig } from "../../types/project-config";
import { handleCancel } from "./handle-cancel";

/**
 * Asks which project to build.
 *
 * @param projects - The projects with a Dockerfile, from `projects.json`.
 * @returns The id of the chosen project.
 */
export async function chooseImageProject(projects: ProjectConfig[]) {
  const answer = await p.select<string>({
    message: "Qual projeto buildar?",
    options: projects.map((project) => ({
      value: project.id,
      label: project.name,
      hint: project.path,
    })),
  });

  handleCancel(answer);
  return answer;
}
