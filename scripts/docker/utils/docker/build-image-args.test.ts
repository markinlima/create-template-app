import { describe, expect, it } from "bun:test";

import { buildImageArgs } from "./build-image-args";

describe("buildImageArgs", () => {
  it("builds the production stage from the root and loads it into the local Docker", () => {
    expect(
      buildImageArgs({ path: "apps/web", tags: ["web:local"], push: false }),
    ).toEqual([
      "buildx",
      "build",
      "--file",
      "apps/web/Dockerfile",
      "--target",
      "production",
      "--pull",
      "--tag",
      "web:local",
      "--load",
      ".",
    ]);
  });

  it("tags every name, pushes and passes the envs as a secret", () => {
    const args = buildImageArgs({
      path: "apps/web",
      tags: ["me/apps:web-1.0.0", "me/apps:web-latest"],
      push: true,
      buildEnv: "/tmp/build.env",
    });

    expect(args).toContain("--push");
    expect(args).not.toContain("--load");
    expect(args.join(" ")).toContain(
      "--tag me/apps:web-1.0.0 --tag me/apps:web-latest",
    );
    expect(args.join(" ")).toContain(
      "--secret id=build-env,src=/tmp/build.env",
    );
  });
});
