import { eq } from "drizzle-orm";
import Elysia from "elysia";

import { signUpBody, signUpResponse } from "@shared/routes/api/auth";
import { db } from "@backend/db";
import { users } from "@backend/db/schema";

import { BadRequestError } from "@/errors/http/bad-request-error";
import { ConflictError } from "@/errors/http/conflict-error";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { auth } from "@/lib/auth";
import { toUserModel } from "@/mappers/user";
import { getCurrentLegalDocuments } from "@/services/legal/get-current-legal-documents";
import { recordLegalAcceptance } from "@/services/legal/record-legal-acceptance";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const signUpRoute = new Elysia().use(modelPlugin()).post(
	"/sign-up",
	async ({ body, status }) => {
		// Checked first so a missing acceptance doesn't leave an account behind. Nothing is required while there is nothing published.
		const currentLegal = await getCurrentLegalDocuments();

		if (currentLegal && !body.legal) {
			throw new BadRequestError("Aceite os Termos de Uso e a Política de Privacidade para criar a conta.", {
				code: "legal.acceptance_required",
			});
		}

		if (
			currentLegal &&
			body.legal &&
			(currentLegal.terms.id !== body.legal.termsDocumentId || currentLegal.privacy.id !== body.legal.privacyDocumentId)
		) {
			throw new ConflictError("Os termos foram atualizados. Leia a versão atual para continuar.", { code: "legal.document_outdated" });
		}

		const { user } = await auth.api.signUpEmail({
			body: {
				name: body.name,
				email: body.email,
				password: body.password,
				username: body.username,
				displayUsername: body.username,
			},
		});

		// NOTE: for an e-mail already taken Better Auth answers with a made-up user that isn't stored; there is no one to record the acceptance for
		if (currentLegal && body.legal) {
			const [stored] = await db.select({ id: users.id }).from(users).where(eq(users.id, user.id));

			if (stored) {
				await recordLegalAcceptance({ userId: user.id, ...body.legal, source: "sign-up" });
			}
		}

		// The account is created unverified and signed out: the client asks for the e-mail code next (`request-email-verification`).
		return status(201, { user: toUserModel(user) });
	},
	{
		parse: "json",
		body: signUpBody,
		response: {
			...defaultResponses,
			201: signUpResponse,
			400: "ErrorModel",
			409: "ErrorModel",
			422: "ErrorModel",
		},
		detail: {
			"x-data-shape": "dto",
			"x-cache-entity": "User",
			"x-pagination-type": "none",
			operationId: "sign-up",
			summary: "Sign up",
			description:
				"Creates an account with an unverified e-mail and records the acceptance of the current terms of use and privacy policy. It doesn't sign in: verify the e-mail, then sign in.",
			tags: ["Auth"],
			responses: {
				...defaultResponseDetails,
			},
		},
	},
);
