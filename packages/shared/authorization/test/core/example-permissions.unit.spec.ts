import { describe, expect, it } from "bun:test";

import { subject } from "@casl/ability";

import { configureAbility } from "../../src";

const { defineAbilityFor } = configureAbility();

const baseUser = {
  id: "user-1",
  name: "User",
  email: "user@example.com",
  username: null,
  image: null,
  emailVerified: true,
};

// EXAMPLE: the roles and subjects tested here are a demo, replace them with the project's own
describe("example permissions", () => {
  it("should let a user read any example post", () => {
    const { can } = defineAbilityFor({ user: { ...baseUser, role: "user" } });

    expect(can("read", "ExamplePost")).toBe(true);
  });

  it("should let a user update only their own example post", () => {
    const { can } = defineAbilityFor({ user: { ...baseUser, role: "user" } });

    expect(can("update", subject("ExamplePost", { authorId: "user-1" }))).toBe(
      true,
    );
    expect(can("update", subject("ExamplePost", { authorId: "other" }))).toBe(
      false,
    );
  });

  it("should let an admin manage everything", () => {
    const { can } = defineAbilityFor({ user: { ...baseUser, role: "admin" } });

    expect(can("manage", "all")).toBe(true);
    expect(can("delete", subject("ExamplePost", { authorId: "other" }))).toBe(
      true,
    );
  });

  it("should grant nothing to an unknown role", () => {
    const { can } = defineAbilityFor({ user: { ...baseUser, role: "ghost" } });

    expect(can("read", "ExamplePost")).toBe(false);
  });
});
