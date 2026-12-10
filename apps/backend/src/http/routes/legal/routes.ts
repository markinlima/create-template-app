import Elysia from "elysia";

import { acceptLegalDocumentsRoute } from "./accept-legal-documents";
import { createLegalDocumentRoute } from "./create-legal-document";
import { deleteLegalDocumentRoute } from "./delete-legal-document";
import { getLegalDocumentRoute } from "./get-legal-document";
import { getLegalDocumentVersionRoute } from "./get-legal-document-version";
import { getManagedLegalDocumentRoute } from "./get-managed-legal-document";
import { listLegalDocumentVersionsRoute } from "./list-legal-document-versions";
import { listLegalDocumentsRoute } from "./list-legal-documents";
import { publishLegalDocumentRoute } from "./publish-legal-document";
import { updateLegalDocumentRoute } from "./update-legal-document";

/** What users read and accept: the documents in effect, their history, and the acceptance. */
const legalReadRoutes = new Elysia({ prefix: "/legal" })
	// ? Before the `/:kind` routes, so `acceptances` is never read as a kind.
	.use(acceptLegalDocumentsRoute)
	.use(getLegalDocumentRoute)
	.use(listLegalDocumentVersionsRoute)
	.use(getLegalDocumentVersionRoute);

/** What the people who keep the documents do: drafts, publishing and deleting. The permissions decide who. */
const legalManageRoutes = new Elysia({ prefix: "/legal-documents" })
	.use(listLegalDocumentsRoute)
	.use(getManagedLegalDocumentRoute)
	.use(createLegalDocumentRoute)
	.use(updateLegalDocumentRoute)
	.use(publishLegalDocumentRoute)
	.use(deleteLegalDocumentRoute);

export const legalRoutes = new Elysia().use(legalReadRoutes).use(legalManageRoutes);
