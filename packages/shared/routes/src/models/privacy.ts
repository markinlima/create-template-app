import z from "zod";

import { ref } from "../utils/ref";

/** What a user can choose about their data. A new option is a new key here, in the switches of the web app and in `mappers/privacy.ts`. */
export const privacyChoices = z.object({
  /** Page views and product events, with no id. */
  anonymousMetrics: z.boolean(),
  /** The tracking by id, with the recording of the session. */
  improveWithMyData: z.boolean(),
});

/** Where the answer was given: the question shown to who had not answered, or the switches of the settings page. */
export const privacyConsentSource = z.enum(["banner", "settings"]);

/** The latest answer of a user about their data. */
export const privacyConsentModel = z
  .object({
    /** The version of the privacy question that was asked. */
    consentVersion: z.number().int(),
    choices: privacyChoices,
    source: privacyConsentSource,
    answeredAt: z.iso.datetime(),
  })
  .meta(ref("PrivacyConsentModel"));

export type PrivacyChoicesModel = z.infer<typeof privacyChoices>;
export type PrivacyConsentSource = z.infer<typeof privacyConsentSource>;
export type PrivacyConsentModel = z.infer<typeof privacyConsentModel>;
