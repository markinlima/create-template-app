import { eq } from "drizzle-orm";
import Elysia from "elysia";

import { deleteAccountBody } from "@shared/routes/api/auth";
import { db } from "@backend/db";
import { accountDeletions, sessions, users } from "@backend/db/schema";

import { ACCOUNT_DELETION_GRACE_DAYS } from "@/constants/accounts";
import { BadRequestError } from "@/errors/http/bad-request-error";
import { authPlugin } from "@/http/plugins/auth-plugin";
import { localePlugin } from "@/http/plugins/locale-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { translate } from "@/lang/translate";
import { auth } from "@/lib/auth";
import { sendEmail } from "@/lib/email/send-email";
import { noResponse } from "@/utils/no-response";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const deleteAccountRoute = new Elysia()
	.use(modelPlugin())
	.use(authPlugin())
	.use(localePlugin())
	.post(
		"/delete-account",
		async ({ body, session, request, status, set, locale }) => {
			const { user } = session;

			const validation = await auth.api.checkVerificationOTP({
				body: { email: user.email, otp: body.otp, type: "email-verification" },
			});

			if (!validation.success) {
				throw new BadRequestError("Código inválido ou expirado.");
			}

			const deletesAt = new Date(Date.now() + ACCOUNT_DELETION_GRACE_DAYS * DAY_IN_MS);

			await db.transaction(async (tx) => {
				await tx.update(users).set({ status: "marked_for_deletion" }).where(eq(users.id, user.id));
				await tx.insert(accountDeletions).values({ userId: user.id, reason: body.reason, deletesAt });
			});

			await sendEmail({
				to: user.email,
				subject: translate("email_deletion_requested_subject", { locale }),
				text: translate("email_deletion_requested_body", { locale, params: { days: ACCOUNT_DELETION_GRACE_DAYS } }),
			});

			// Ends the current session and expires its cookie, then every other session of the account.
			const { headers } = await auth.api.signOut({ headers: request.headers, returnHeaders: true });

			await db.delete(sessions).where(eq(sessions.userId, user.id));

			set.headers["set-cookie"] = headers.getSetCookie();

			return status(204, null);
		},
		{
			parse: "json",
			body: deleteAccountBody,
			response: {
				...defaultResponses,
				204: noResponse(),
				400: "ErrorModel",
				401: "ErrorModel",
				422: "ErrorModel",
			},
			detail: {
				"x-data-shape": undefined,
				"x-cache-entity": "User",
				"x-pagination-type": undefined,
				operationId: "delete-account",
				summary: "Delete account",
				description:
					"Marks the signed-in account for deletion after confirming the code sent by `request-account-deletion`: every session ends and the account is deleted for good after the grace period. Signing in again before that cancels it.",
				tags: ["Auth"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
