import Elysia from "elysia";

import { savePrivacyConsentRoute } from "./save-privacy-consent";

export const privacyRoutes = new Elysia({ prefix: "/privacy" }).use(savePrivacyConsentRoute);
