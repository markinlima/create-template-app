import { describe, expect, it } from "bun:test";

import { parseTestArgs } from "./parse-test-args";

describe("parseTestArgs", () => {
  it("defaults to asking for the project, running test:all and removing the stack", () => {
    expect(parseTestArgs([])).toEqual({
      project: undefined,
      target: "test:all",
      keep: false,
      build: "auto",
    });
  });

  it("takes the project, then the script", () => {
    expect(parseTestArgs(["web", "test:unit"])).toEqual({
      project: "web",
      target: "test:unit",
      keep: false,
      build: "auto",
    });
  });

  it("reads --keep wherever it is and ignores the other flags", () => {
    expect(parseTestArgs(["--keep", "all", "test:e2e"])).toEqual({
      project: "all",
      target: "test:e2e",
      keep: true,
      build: "auto",
    });
    expect(parseTestArgs(["backend", "--keep"]).keep).toBe(true);
    expect(parseTestArgs(["backend", "--verbose"])).toEqual({
      project: "backend",
      target: "test:all",
      keep: false,
      build: "auto",
    });
  });

  it("builds only with --build-only and skips the build with --no-build", () => {
    expect(parseTestArgs(["web", "--build-only"]).build).toBe("only");
    expect(parseTestArgs(["web", "test:unit", "--no-build"]).build).toBe(
      "skip",
    );
  });
});
