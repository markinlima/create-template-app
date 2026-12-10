import { and, desc, eq, lte, or } from "drizzle-orm";
import Elysia from "elysia";

import { legalDocumentParams } from "@shared/routes/api/legal";
import { db } from "@backend/db";
import { legalAcceptances, legalDocuments } from "@backend/db/schema";

import { ConflictError } from "@/errors/http/conflict-error";
import { NotFoundError } from "@/errors/http/not-found-error";
import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { clearPublishedLegalDocuments } from "@/services/legal/get-published-legal-documents";
import { assertCan } from "@/utils/assert-can";
import { noResponse } from "@/utils/no-response";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const deleteLegalDocumentRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.delete(
		"/:id",
		async ({ params, ability, status }) => {
			assertCan({ ability, action: "delete", subject: "LegalDocument" });

			const [document] = await db.select().from(legalDocuments).where(eq(legalDocuments.id, params.id));

			if (!document) {
				throw new NotFoundError("Documento não encontrado.");
			}

			if (document.status === "published") {
				const [accepted] = await db
					.select({ id: legalAcceptances.id })
					.from(legalAcceptances)
					.where(or(eq(legalAcceptances.termsDocumentId, document.id), eq(legalAcceptances.privacyDocumentId, document.id)))
					.limit(1);

				if (accepted) {
					throw new ConflictError("Esta versão já foi aceita por usuários e não pode ser apagada. Publique uma nova versão.", {
						code: "legal.document_accepted",
					});
				}

				const [current] = await db
					.select({ id: legalDocuments.id })
					.from(legalDocuments)
					.where(
						and(
							eq(legalDocuments.kind, document.kind),
							eq(legalDocuments.status, "published"),
							lte(legalDocuments.effectiveAt, new Date()),
						),
					)
					.orderBy(desc(legalDocuments.version))
					.limit(1);

				if (current?.id === document.id) {
					throw new ConflictError("Esta é a versão em vigor e não pode ser apagada. Publique uma nova versão.", {
						code: "legal.document_current",
					});
				}
			}

			await db.delete(legalDocuments).where(eq(legalDocuments.id, document.id));

			await clearPublishedLegalDocuments();

			return status(204, null);
		},
		{
			params: legalDocumentParams,
			response: {
				...defaultResponses,
				204: noResponse(),
				401: "ErrorModel",
				403: "ErrorModel",
				404: "ErrorModel",
				409: "ErrorModel",
			},
			detail: {
				"x-data-shape": undefined,
				"x-cache-entity": "Legal",
				"x-pagination-type": undefined,
				operationId: "delete-legal-document",
				summary: "Delete legal document",
				description:
					"Deletes a draft, or a published version that no user accepted and that is not the one in effect (answers 409 otherwise). Admins only.",
				tags: ["Legal"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
