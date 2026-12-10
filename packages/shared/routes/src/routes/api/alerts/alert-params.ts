import z from "zod";

export const alertParams = z.object({ id: z.string().min(1) });
