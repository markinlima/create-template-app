import { and, eq, isNull, ne, or } from "drizzle-orm";
import Elysia from "elysia";

import { signInBody, signInResponse } from "@shared/routes/api/auth";
import { db } from "@backend/db";
import { accountDeletions, sessions, users } from "@backend/db/schema";

import { UnauthorizedError } from "@/errors/http/unauthorized-error";
import { localePlugin } from "@/http/plugins/locale-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { translate } from "@/lang/translate";
import { auth, spendPasswordCheckTime } from "@/lib/auth";
import { sendEmail } from "@/lib/email/send-email";
import { toSessionModel, toUserModel } from "@/mappers/user";
import { getLegalStatus } from "@/services/legal/get-legal-status";
import { getLastPrivacyConsent } from "@/services/privacy/get-last-privacy-consent";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const signInRoute = new Elysia()
	.use(modelPlugin())
	.use(localePlugin())
	.post(
		"/sign-in",
		async ({ body, status, set, locale }) => {
			const [user] = await db
				.select({ id: users.id, email: users.email, status: users.status })
				.from(users)
				.where(and(or(eq(users.email, body.emailOrUsername), eq(users.username, body.emailOrUsername)), ne(users.status, "deleted")));

			if (!user) {
				// Same status and message, and the same time, as a wrong password for a real account: the answer doesn't reveal who exists.
				await spendPasswordCheckTime(body.password);

				throw new UnauthorizedError(translate("INVALID_EMAIL_OR_PASSWORD", { locale }));
			}

			const { headers, response } = await auth.api.signInEmail({
				body: { email: user.email, password: body.password },
				returnHeaders: true,
			});

			// NOTE: the password was right, so coming back during the grace period cancels the deletion
			if (user.status === "marked_for_deletion") {
				await db.transaction(async (tx) => {
					await tx.update(users).set({ status: "active" }).where(eq(users.id, user.id));
					await tx
						.update(accountDeletions)
						.set({ cancelledAt: new Date() })
						.where(and(eq(accountDeletions.userId, user.id), isNull(accountDeletions.deletedAt), isNull(accountDeletions.cancelledAt)));
				});

				// NOTE: the notice never stops the sign-in: the account is already back, and a mail that fails is only logged
				await sendEmail({
					to: user.email,
					subject: translate("email_deletion_cancelled_subject", { locale }),
					text: translate("email_deletion_cancelled_body", { locale }),
				}).catch((error) => console.error("Failed to send the e-mail that the account deletion was cancelled:", error));
			}

			set.headers["set-cookie"] = headers.getSetCookie();

			const [session] = await db
				.select()
				.from(sessions)
				.where(and(eq(sessions.token, response.token)));

			if (!session) {
				throw new UnauthorizedError(translate("error_session_not_created", { locale }));
			}

			return status(200, {
				user: toUserModel(response.user),
				session: toSessionModel(session),
				legal: await getLegalStatus(response.user.id),
				privacy: await getLastPrivacyConsent(response.user.id),
			});
		},
		{
			parse: "json",
			body: signInBody,
			response: {
				...defaultResponses,
				200: signInResponse,
				401: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "User",
				"x-pagination-type": "none",
				operationId: "sign-in",
				summary: "Sign in",
				description:
					"Signs in with an e-mail or a username and a password, and sets the session cookie. The e-mail doesn't have to be verified to sign in. An account marked for deletion is reactivated.",
				tags: ["Auth"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
