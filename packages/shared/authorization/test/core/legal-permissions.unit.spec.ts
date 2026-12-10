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

// EXAMPLE: the `manager` role is a demo of a role that manages the legal documents; keep or replace it with the project's own
describe("legal document permissions", () => {
  it("should let a manager create, read and update legal documents", () => {
    const { can } = defineAbilityFor({
      user: { ...baseUser, role: "manager" },
    });

    expect(can("read", "LegalDocument")).toBe(true);
    expect(can("create", "LegalDocument")).toBe(true);
    expect(can("update", "LegalDocument")).toBe(true);
  });

  it("should not let a manager delete legal documents", () => {
    const { can } = defineAbilityFor({
      user: { ...baseUser, role: "manager" },
    });

    expect(can("delete", "LegalDocument")).toBe(false);
  });

  it("should let an admin do everything with legal documents", () => {
    const { can } = defineAbilityFor({ user: { ...baseUser, role: "admin" } });

    expect(can("delete", "LegalDocument")).toBe(true);
  });

  it("should not let a regular user manage legal documents", () => {
    const { can } = defineAbilityFor({ user: { ...baseUser, role: "user" } });

    expect(can("create", "LegalDocument")).toBe(false);
  });

  it("should not let a manager with an unverified e-mail do anything", () => {
    const { can } = defineAbilityFor({
      user: { ...baseUser, role: "manager", emailVerified: false },
    });

    expect(can("create", "LegalDocument")).toBe(false);
  });
});
