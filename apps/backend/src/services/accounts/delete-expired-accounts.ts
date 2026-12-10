import { and, eq, isNull, lte } from "drizzle-orm";

import { db } from "@backend/db";
import { accountDeletions, accounts, sessions, users } from "@backend/db/schema";

export interface DeleteExpiredAccountsOptions {
	/** @defaultValue the current time */
	now?: Date;
}

/**
 * Deletes for good the accounts whose grace period ended: the row stays (what points at it keeps working) but nothing that identifies the person
 * does. The name, e-mail and username go, and so do the image, the credentials and the sessions. The legal acceptances stay,
 * as the proof of what was accepted.
 *
 * @returns How many accounts were deleted.
 */
export async function deleteExpiredAccounts({ now = new Date() }: DeleteExpiredAccountsOptions = {}) {
	return db.transaction(async (tx) => {
		const due = await tx
			.select({ deletionId: accountDeletions.id, userId: users.id })
			.from(accountDeletions)
			.innerJoin(users, eq(accountDeletions.userId, users.id))
			.where(
				and(
					lte(accountDeletions.deletesAt, now),
					isNull(accountDeletions.deletedAt),
					isNull(accountDeletions.cancelledAt),
					eq(users.status, "marked_for_deletion"),
				),
			);

		for (const { userId, deletionId } of due) {
			await tx
				.update(users)
				.set({
					status: "deleted",
					name: "Usuário excluído",
					email: `${Bun.randomUUIDv7()}@deleted.invalid`,
					emailVerified: false,
					username: null,
					displayUsername: null,
					image: null,
				})
				.where(eq(users.id, userId));

			// TODO: when the project has content or files of the user (an avatar in the storage, posts), decide here what goes with the account
			await tx.delete(sessions).where(eq(sessions.userId, userId));
			await tx.delete(accounts).where(eq(accounts.userId, userId));
			await tx.update(accountDeletions).set({ deletedAt: now }).where(eq(accountDeletions.id, deletionId));
		}

		return due.length;
	});
}
