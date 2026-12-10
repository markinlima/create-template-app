import { deleteExpiredAccounts } from "@/services/accounts/delete-expired-accounts";
import { createCronjob } from "@/utils/create-cronjob";

/** Every day at midnight: anonymizes the accounts whose deletion grace period ended. */
export const deleteExpiredAccountsJob = createCronjob({
	name: "delete-expired-accounts",
	pattern: "0 0 * * *",
	color: "red",
	handler: async ({ log }) => {
		const deleted = await deleteExpiredAccounts();

		log(`${deleted} account(s) deleted.`);
	},
});
