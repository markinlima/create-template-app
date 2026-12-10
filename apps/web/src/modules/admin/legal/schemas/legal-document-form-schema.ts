import z from "zod";

import { createLegalDocumentBody } from "@shared/routes/api/legal";

/** The form of a legal document: the body of the API, with the checkbox always holding a value (the API's default is for who omits it). */
export const legalDocumentFormSchema = createLegalDocumentBody.extend({ requiresAcceptance: z.boolean() });
