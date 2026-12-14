import * as p from "@clack/prompts";

import type { ProjectConfig } from "../../types/project-config";
import { handleCancel } from "./handle-cancel";

/**
 * Asks which project to test.
 *
 * @param projects - The projects with tests, from `projects.json`.
 * @param all - The answer that stands for every project.
 * @returns The id of the chosen project, or `all`.
 */
export async function chooseProject(projects: ProjectConfig[], all: string) {
  const answer = await p.select<string>({
    message: "Os testes de qual projeto?",
    options: [
      ...projects.map((project) => ({
        value: project.id,
        label: project.name,
        hint: project.path,
      })),
      { value: all, label: "Todos" },
    ],
  });

  handleCancel(answer);
  return answer;
}
