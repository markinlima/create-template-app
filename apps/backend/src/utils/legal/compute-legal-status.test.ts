import { describe, expect, it } from "bun:test";

import { computeLegalStatus, type PublishedLegalDocument } from "./compute-legal-status";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-06-15T12:00:00.000Z");

let counter = 0;

function doc(overrides: Partial<PublishedLegalDocument> & Pick<PublishedLegalDocument, "kind" | "version">): PublishedLegalDocument {
	counter += 1;

	return {
		id: `doc-${counter}`,
		requiresAcceptance: true,
		effectiveAt: new Date(now.getTime() - 60 * DAY),
		contentHash: `hash-${counter}`,
		...overrides,
	};
}

function accepted(terms: PublishedLegalDocument, privacy: PublishedLegalDocument) {
	return { termsDocumentId: terms.id, privacyDocumentId: privacy.id };
}

describe("computeLegalStatus", () => {
	it("is accepted when there is nothing published", () => {
		const status = computeLegalStatus({ documents: [], accepted: null, now });

		expect(status).toEqual({ accepted: true, enforced: false, pending: [], upcoming: [] });
	});

	it("is accepted while only one of the two kinds is published", () => {
		const terms = doc({ kind: "terms", version: 1 });

		const status = computeLegalStatus({ documents: [terms], accepted: null, now });

		expect(status.accepted).toBe(true);
		expect(status.pending).toEqual([]);
	});

	it("asks for both documents from a user who never accepted", () => {
		const terms = doc({ kind: "terms", version: 1 });
		const privacy = doc({ kind: "privacy", version: 1 });

		const status = computeLegalStatus({ documents: [terms, privacy], accepted: null, now });

		expect(status.accepted).toBe(false);
		expect(status.pending.map((item) => [item.kind, item.documentId, item.version])).toEqual([
			["terms", terms.id, 1],
			["privacy", privacy.id, 1],
		]);
	});

	it("is accepted when the user accepted the current versions", () => {
		const terms = doc({ kind: "terms", version: 2 });
		const privacy = doc({ kind: "privacy", version: 1 });

		const status = computeLegalStatus({ documents: [terms, privacy], accepted: accepted(terms, privacy), now });

		expect(status).toEqual({ accepted: true, enforced: false, pending: [], upcoming: [] });
	});

	it("asks again only for the kind that has a newer version", () => {
		const termsV1 = doc({ kind: "terms", version: 1 });
		const termsV2 = doc({ kind: "terms", version: 2, effectiveAt: new Date(now.getTime() - 2 * DAY) });
		const privacy = doc({ kind: "privacy", version: 1 });

		const status = computeLegalStatus({
			documents: [termsV1, termsV2, privacy],
			accepted: accepted(termsV1, privacy),
			now,
		});

		expect(status.accepted).toBe(false);
		expect(status.pending).toHaveLength(1);
		expect(status.pending[0]).toMatchObject({ kind: "terms", documentId: termsV2.id, version: 2 });
		expect(status.pending[0]?.effectiveAt).toBe(termsV2.effectiveAt.toISOString());
	});

	it("doesn't ask again for a correction that doesn't require acceptance", () => {
		const termsV1 = doc({ kind: "terms", version: 1 });
		const termsV2 = doc({ kind: "terms", version: 2, requiresAcceptance: false });
		const privacy = doc({ kind: "privacy", version: 1 });

		const status = computeLegalStatus({
			documents: [termsV1, termsV2, privacy],
			accepted: accepted(termsV1, privacy),
			now,
		});

		expect(status.accepted).toBe(true);
	});

	it("points the pending item at the latest version, even a correction, once acceptance is required", () => {
		const termsV1 = doc({ kind: "terms", version: 1 });
		const termsV2 = doc({ kind: "terms", version: 2, effectiveAt: new Date(now.getTime() - 10 * DAY) });
		const termsV3 = doc({ kind: "terms", version: 3, requiresAcceptance: false, effectiveAt: new Date(now.getTime() - DAY) });
		const privacy = doc({ kind: "privacy", version: 1 });

		const status = computeLegalStatus({
			documents: [termsV1, termsV2, termsV3, privacy],
			accepted: accepted(termsV1, privacy),
			now,
		});

		expect(status.pending[0]).toMatchObject({ kind: "terms", documentId: termsV3.id, version: 3 });
		expect(status.pending[0]?.effectiveAt).toBe(termsV2.effectiveAt.toISOString());
	});

	it("warns about a version that takes effect later, without asking yet", () => {
		const termsV1 = doc({ kind: "terms", version: 1 });
		const termsV2 = doc({ kind: "terms", version: 2, effectiveAt: new Date(now.getTime() + 15 * DAY) });
		const privacy = doc({ kind: "privacy", version: 1 });

		const status = computeLegalStatus({
			documents: [termsV1, termsV2, privacy],
			accepted: accepted(termsV1, privacy),
			now,
		});

		expect(status.accepted).toBe(true);
		expect(status.pending).toEqual([]);
		expect(status.upcoming).toEqual([
			{ kind: "terms", documentId: termsV2.id, version: 2, effectiveAt: termsV2.effectiveAt.toISOString() },
		]);
	});

	it("doesn't warn about a later version that doesn't require acceptance", () => {
		const termsV1 = doc({ kind: "terms", version: 1 });
		const termsV2 = doc({ kind: "terms", version: 2, requiresAcceptance: false, effectiveAt: new Date(now.getTime() + DAY) });
		const privacy = doc({ kind: "privacy", version: 1 });

		const status = computeLegalStatus({
			documents: [termsV1, termsV2, privacy],
			accepted: accepted(termsV1, privacy),
			now,
		});

		expect(status.upcoming).toEqual([]);
	});

	it("is not enforced inside the grace period", () => {
		const terms = doc({ kind: "terms", version: 1, effectiveAt: new Date(now.getTime() - 10 * DAY) });
		const privacy = doc({ kind: "privacy", version: 1, effectiveAt: new Date(now.getTime() - 10 * DAY) });

		const status = computeLegalStatus({ documents: [terms, privacy], accepted: null, now, graceDays: 30 });

		expect(status.accepted).toBe(false);
		expect(status.enforced).toBe(false);
	});

	it("is enforced once a pending acceptance is past the grace period", () => {
		const terms = doc({ kind: "terms", version: 1, effectiveAt: new Date(now.getTime() - 31 * DAY) });
		const privacy = doc({ kind: "privacy", version: 1, effectiveAt: new Date(now.getTime() - 5 * DAY) });

		const status = computeLegalStatus({ documents: [terms, privacy], accepted: null, now, graceDays: 30 });

		expect(status.enforced).toBe(true);
	});

	it("never enforces what the user already accepted", () => {
		const terms = doc({ kind: "terms", version: 1, effectiveAt: new Date(now.getTime() - 90 * DAY) });
		const privacy = doc({ kind: "privacy", version: 1, effectiveAt: new Date(now.getTime() - 90 * DAY) });

		const status = computeLegalStatus({ documents: [terms, privacy], accepted: accepted(terms, privacy), now, graceDays: 30 });

		expect(status.enforced).toBe(false);
	});

	it("treats an unknown accepted id as never accepted", () => {
		const terms = doc({ kind: "terms", version: 1 });
		const privacy = doc({ kind: "privacy", version: 1 });

		const status = computeLegalStatus({
			documents: [terms, privacy],
			accepted: { termsDocumentId: "gone", privacyDocumentId: "gone" },
			now,
		});

		expect(status.pending).toHaveLength(2);
	});
});
