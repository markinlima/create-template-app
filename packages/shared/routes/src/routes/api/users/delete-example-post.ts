import z from "zod";

// EXAMPLE: demo contract that shows a route guarded by `@shared/authorization`; remove it with the example roles
export const deleteExamplePostParams = z.object({
  authorId: z.string().min(1),
});

export type DeleteExamplePostParams = z.infer<typeof deleteExamplePostParams>;
