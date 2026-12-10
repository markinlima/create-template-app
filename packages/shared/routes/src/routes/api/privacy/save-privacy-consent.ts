import z from "zod";

import {
  privacyChoices,
  privacyConsentModel,
  privacyConsentSource,
} from "../../../models";

export const savePrivacyConsentBody = z.object({
  /** The version of the privacy question the user answered. */
  consentVersion: z.number().int().min(1),
  choices: privacyChoices,
  source: privacyConsentSource,
});

export const savePrivacyConsentResponse = z.object({
  consent: privacyConsentModel,
});

export type SavePrivacyConsentBody = z.input<typeof savePrivacyConsentBody>;
export type SavePrivacyConsentResponse = z.infer<
  typeof savePrivacyConsentResponse
>;
