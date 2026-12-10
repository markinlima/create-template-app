import z from "zod";

import { formatEnvVariables } from "../utils";

// NOTE: all optional on purpose: without them the backend prints the e-mails in the console (outside production) instead of sending them
const schema = z.object({
  NODEMAILER_FROM: z.email().optional(),
  NODEMAILER_HOST: z.string().optional(),
  NODEMAILER_PORT: z.coerce.number().int().optional(),
  NODEMAILER_USER: z.string().optional(),
  NODEMAILER_PASS: z.string().optional(),
});

const formattedSchema = z.preprocess(formatEnvVariables, schema);
export const emailEnvSchema = formattedSchema;
