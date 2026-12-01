import { describe, expect, it } from "bun:test";

import { subject } from "@casl/ability";
import { renderToStaticMarkup } from "react-dom/server";

import { AbilityProvider } from "./ability-provider";
import { Can } from "./can";

const user = {
  id: "user-1",
  name: "User",
  email: "user@example.com",
  username: null,
  image: null,
  emailVerified: true,
  role: "user",
};

function render(userOnSession: typeof user | null, post = "other") {
  return renderToStaticMarkup(
    <AbilityProvider user={userOnSession}>
      <Can I="update" this={subject("ExamplePost", { authorId: post })}>
        <p>edit</p>
      </Can>
    </AbilityProvider>,
  );
}

describe("Can", () => {
  it("renders the children when the user may do the action", () => {
    expect(render(user, "user-1")).toBe("<p>edit</p>");
  });

  it("renders nothing when the rule does not match", () => {
    expect(render(user, "other")).toBe("");
  });

  it("renders nothing without a user", () => {
    expect(render(null)).toBe("");
  });
});
