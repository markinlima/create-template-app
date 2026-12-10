import type { LegalKind, LegalStatusModel } from "@shared/routes/models";

import { LEGAL_ENFORCEMENT_GRACE_DAYS } from "@/constants/legal";

/** A published version, with what the status needs and nothing of its text. */
export interface PublishedLegalDocument {
	id: string;
	kind: LegalKind;
	version: number;
	requiresAcceptance: boolean;
	effectiveAt: Date;
	contentHash: string;
}

/** The last acceptance of a user: the two versions they accepted. */
export interface AcceptedLegalDocuments {
	termsDocumentId: string;
	privacyDocumentId: string;
}

export interface ComputeLegalStatusOptions {
	/** Every published version, of both kinds. */
	documents: PublishedLegalDocument[];
	accepted: AcceptedLegalDocuments | null;
	now: Date;
	/** @defaultValue LEGAL_ENFORCEMENT_GRACE_DAYS */
	graceDays?: number;
}

const KINDS: LegalKind[] = ["terms", "privacy"];
const DAY_IN_MS = 24 * 60 * 60 * 1000;

function highestVersion(documents: PublishedLegalDocument[]) {
	return documents.reduce<PublishedLegalDocument | undefined>(
		(highest, document) => (!highest || document.version > highest.version ? document : highest),
		undefined,
	);
}

/**
 * Where a user stands against the current legal documents.
 *
 * A kind is pending when its highest version that is in effect and requires acceptance is newer than the one the user accepted. The
 * pending item points at the current version of the kind (a later correction included), the one to show and to accept.
 * Nothing is pending until both kinds have a version in effect, because an acceptance covers the two.
 */
export function computeLegalStatus({
	documents,
	accepted,
	now,
	graceDays = LEGAL_ENFORCEMENT_GRACE_DAYS,
}: ComputeLegalStatusOptions): LegalStatusModel {
	const versionsById = new Map(documents.map((document) => [document.id, document.version]));
	const acceptedIds = { terms: accepted?.termsDocumentId, privacy: accepted?.privacyDocumentId } satisfies Record<
		LegalKind,
		string | undefined
	>;

	const pending: LegalStatusModel["pending"] = [];
	const upcoming: LegalStatusModel["upcoming"] = [];
	let enforced = false;
	let everyKindInEffect = true;

	for (const kind of KINDS) {
		const ofKind = documents.filter((document) => document.kind === kind);
		const inEffect = ofKind.filter((document) => document.effectiveAt.getTime() <= now.getTime());
		const current = highestVersion(inEffect);

		if (!current) {
			everyKindInEffect = false;
		}

		const later = highestVersion(
			ofKind.filter(
				(document) =>
					document.effectiveAt.getTime() > now.getTime() && document.requiresAcceptance && document.version > (current?.version ?? 0),
			),
		);

		if (later) {
			upcoming.push({
				kind,
				documentId: later.id,
				version: later.version,
				effectiveAt: later.effectiveAt.toISOString(),
			});
		}

		const required = highestVersion(inEffect.filter((document) => document.requiresAcceptance));
		const acceptedId = acceptedIds[kind];
		const acceptedVersion = (acceptedId ? versionsById.get(acceptedId) : undefined) ?? 0;

		if (current && required && acceptedVersion < required.version) {
			pending.push({
				kind,
				documentId: current.id,
				version: current.version,
				effectiveAt: required.effectiveAt.toISOString(),
			});

			if (required.effectiveAt.getTime() + graceDays * DAY_IN_MS <= now.getTime()) {
				enforced = true;
			}
		}
	}

	if (!everyKindInEffect) {
		return { accepted: true, enforced: false, pending: [], upcoming };
	}

	return { accepted: pending.length === 0, enforced, pending, upcoming };
}
