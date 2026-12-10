import {
  type CreateAbility,
  createMongoAbility,
  type ForcedSubject,
  type MongoAbility,
} from "@casl/ability";
import z from "zod";

import type { UserModel } from "@shared/routes/models";

/** Actions a rule can grant. `manage` stands for every action. */
export const appActions = z.enum([
  "manage",
  "create",
  "read",
  "update",
  "delete",
]);

export type AppAction = z.infer<typeof appActions>;

// EXAMPLE: demo subject with a field the rules condition on, replace with the project's own subjects
export const examplePost = z.object({ authorId: z.string() });

export type ExamplePost = z.infer<typeof examplePost>;

/**
 * Subjects a rule can target: `all`, a string type, or an object carrying the
 * fields the rules condition on. Build an object subject with
 * `subject("ExamplePost", post)` from `@casl/ability`.
 */
export type AppSubject =
  | "all"
  | "Alert"
  | "LegalDocument"
  | "ExamplePost"
  | (ExamplePost & ForcedSubject<"ExamplePost">);

export type AppAbilities = [AppAction, AppSubject];
export type AppAbility = MongoAbility<AppAbilities>;

export const createAppAbility = createMongoAbility as CreateAbility<AppAbility>;

export interface DefineAbilityForProps {
  user: UserModel;
}
