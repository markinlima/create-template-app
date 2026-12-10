import z from "zod";

/** The form that publishes a version: the date it takes effect, from a `datetime-local` input, or empty for the default. */
export const publishLegalDocumentFormSchema = z.object({
	effectiveAt: z.string(),
});
