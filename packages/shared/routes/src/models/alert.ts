import z from "zod";

import { locales } from "@shared/lang";

import { ref } from "../utils/ref";

export const alertLocale = z.enum(locales);

/** How much an alert needs to be read: it decides how the user can close it. See `@web/alert`. */
export const alertImportance = z.enum(["low", "medium", "high"]);

/** What an alert is about: it decides the icon and the color of its heading. */
export const alertVariant = z.enum(["update", "info", "warning"]);

export const alertStatus = z.enum(["draft", "published"]);

/** Where an alert is in its life: a draft, scheduled for later, being shown, or over. It is worked out from the status and the period. */
export const alertPhase = z.enum(["draft", "scheduled", "active", "ended"]);

export const MAX_ALERT_TITLE_LENGTH = 120;
export const MAX_ALERT_BODY_LENGTH = 10_000;

const alertContentBase = {
  importance: alertImportance,
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(MAX_ALERT_TITLE_LENGTH, "Título muito longo."),
  variant: alertVariant.optional(),
};

/** The built-in kind: a text in markdown and a button. */
export const markdownAlertContent = z.object({
  type: z.literal("markdown"),
  ...alertContentBase,
  body: z
    .string()
    .min(1, "Informe o texto.")
    .max(MAX_ALERT_BODY_LENGTH, "Texto muito longo."),
  buttonLabel: z.string().trim().min(1).max(40).optional(),
  cooldownSeconds: z.number().int().min(0).max(60).optional(),
});

/**
 * What an alert shows, one schema per `type`. The web app draws each type with the component registered for it, and the API validates
 * `content` against the schema of its `type` before saving it.
 * To add a type: write its schema like `markdownAlertContent` and add it to this union; the inferred type reaches the API and the web app.
 */
export const alertContent = z.discriminatedUnion("type", [
  markdownAlertContent,
]);

/** What a user receives: the alert to show and when it stops being shown. */
export const alertModel = z
  .object({
    id: z.string(),
    content: alertContent,
    endsAt: z.iso.datetime(),
  })
  .meta(ref("AlertModel"));

/** An alert as the people who keep them see it, with its state and period. */
export const managedAlertModel = z
  .object({
    id: z.string(),
    locale: alertLocale,
    status: alertStatus,
    content: alertContent,
    startsAt: z.iso.datetime().nullable(),
    endsAt: z.iso.datetime(),
    publishedAt: z.iso.datetime().nullable(),
    createdAt: z.iso.datetime(),
  })
  .meta(ref("ManagedAlertModel"));

export type AlertPhase = z.infer<typeof alertPhase>;
export type AlertImportance = z.infer<typeof alertImportance>;
export type AlertVariant = z.infer<typeof alertVariant>;
export type AlertLocale = z.infer<typeof alertLocale>;
export type AlertContent = z.infer<typeof alertContent>;
export type MarkdownAlertContent = z.infer<typeof markdownAlertContent>;
export type AlertModel = z.infer<typeof alertModel>;
export type ManagedAlertModel = z.infer<typeof managedAlertModel>;
