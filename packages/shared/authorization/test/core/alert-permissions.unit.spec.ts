import { describe, expect, it } from "bun:test";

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

// EXAMPLE: the `manager` role is a demo of a role that keeps the alerts; keep or replace it with the project's own
describe("alert permissions", () => {
  it("should let a manager read, create and update alerts, but not delete them", () => {
    const { can } = defineAbilityFor({
      user: { ...baseUser, role: "manager" },
    });

    expect(can("read", "Alert")).toBe(true);
    expect(can("create", "Alert")).toBe(true);
    expect(can("update", "Alert")).toBe(true);
    expect(can("delete", "Alert")).toBe(false);
  });

  it("should let an admin delete alerts", () => {
    const { can } = defineAbilityFor({ user: { ...baseUser, role: "admin" } });

    expect(can("delete", "Alert")).toBe(true);
  });

  it("should give a plain user no access to the management of alerts", () => {
    const { can } = defineAbilityFor({ user: { ...baseUser, role: "user" } });

    expect(can("read", "Alert")).toBe(false);
    expect(can("create", "Alert")).toBe(false);
  });
});
