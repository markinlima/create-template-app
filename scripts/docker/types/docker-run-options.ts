/** Options of `runDocker`. */
export interface DockerRunOptions {
  /** The arguments after `docker`, e.g. `["compose", "up"]`. */
  args: string[];
  /** The directory the command runs in. */
  cwd: string;
  /**
   * Envs added to the ones of this process.
   * @defaultValue {}
   */
  env?: Record<string, string>;
  /**
   * Hide the output of the command, which comes back in the result instead of going to the terminal.
   * @defaultValue false
   */
  quiet?: boolean;
}
