import { describe, expect, it } from "bun:test";

import { parseBuildArgs } from "./parse-build-args";

describe("parseBuildArgs", () => {
  it("defaults to asking for the project, with no tag, no push and no envs", () => {
    expect(parseBuildArgs([])).toEqual({
      project: undefined,
      tags: [],
      push: false,
      buildEnv: undefined,
    });
  });

  it("takes the project, every tag, the push and the env file, in any order", () => {
    expect(
      parseBuildArgs([
        "--tag",
        "me/apps:web-1.0.0",
        "web",
        "--push",
        "--tag",
        "me/apps:web-latest",
        "--build-env",
        "/tmp/build.env",
      ]),
    ).toEqual({
      project: "web",
      tags: ["me/apps:web-1.0.0", "me/apps:web-latest"],
      push: true,
      buildEnv: "/tmp/build.env",
    });
  });

  it("fails when --tag or --build-env has no value", () => {
    expect(() => parseBuildArgs(["web", "--tag"])).toThrow("--tag");
    expect(() => parseBuildArgs(["web", "--build-env"])).toThrow("--build-env");
    expect(() => parseBuildArgs(["web", "--tag", "--push"])).toThrow("--tag");
  });

  it("fails when --push has no tag to push", () => {
    expect(() => parseBuildArgs(["web", "--push"])).toThrow("--push");
  });

  it("ignores the other flags", () => {
    expect(parseBuildArgs(["backend", "--verbose"]).project).toBe("backend");
  });
});
