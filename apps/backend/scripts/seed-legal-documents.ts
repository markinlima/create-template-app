import { eq } from "drizzle-orm";

import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { exampleLegalDocuments } from "../src/constants/example-legal-documents";
import { hashLegalContent } from "../src/utils/legal/hash-legal-content";

/**
 * Publishes the example terms of use and privacy policy as version 1, in effect now, for a kind that has no document yet. It never touches a
 * kind that already has one, so it is safe to run again. The real texts are published through the legal document routes.
 */
async function seedLegalDocuments() {
	const now = new Date();

	for (const { kind, title, content } of exampleLegalDocuments) {
		const [existing] = await db.select({ id: legalDocuments.id }).from(legalDocuments).where(eq(legalDocuments.kind, kind)).limit(1);

		if (existing) {
			console.log(`Skipped ${kind}: it already has a document.`);
			continue;
		}

		await db.insert(legalDocuments).values({
			kind,
			title,
			content,
			status: "published",
			version: 1,
			contentHash: hashLegalContent(content),
			requiresAcceptance: true,
			publishedAt: now,
			effectiveAt: now,
		});

		console.log(`Published ${kind} as version 1.`);
	}

	process.exit(0);
}

await seedLegalDocuments();
