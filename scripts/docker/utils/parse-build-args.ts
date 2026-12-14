/** What the user asked the build script for. */
export interface BuildArgs {
  /** The project id. Undefined when the user has to pick it. */
  project: string | undefined;
  /** The names to tag the image with. Empty means the script gives it a local name. */
  tags: string[];
  /** Push the image to the registry (needs a login) instead of loading it into the local Docker. */
  push: boolean;
  /** A dotenv file passed to the build as the BuildKit secret of the build-time envs. */
  buildEnv: string | undefined;
}

/**
 * Reads the arguments of the build script: `[project] [--tag name]... [--push] [--build-env file]`. Any other flag is ignored.
 *
 * @param argv - The arguments after the script name (`Bun.argv.slice(2)`).
 * @returns See {@link BuildArgs}.
 * @throws {Error} When `--tag` or `--build-env` has no value, or `--push` has no tag to push.
 */
export function parseBuildArgs(argv: string[]): BuildArgs {
  const tags: string[] = [];
  const rest = [...argv];
  let project: string | undefined;
  let buildEnv: string | undefined;

  const readValue = (flag: string) => {
    const value = rest.shift();

    if (!value || value.startsWith("--")) {
      throw new Error(`${flag} precisa de um valor.`);
    }

    return value;
  };

  for (let arg = rest.shift(); arg !== undefined; arg = rest.shift()) {
    if (arg === "--tag") {
      tags.push(readValue(arg));
    } else if (arg === "--build-env") {
      buildEnv = readValue(arg);
    } else if (!arg.startsWith("--")) {
      project ??= arg;
    }
  }

  const push = argv.includes("--push");

  if (push && tags.length === 0) {
    throw new Error(
      "--push precisa de ao menos uma --tag com o destino da imagem.",
    );
  }

  return { project, tags, push, buildEnv };
}
