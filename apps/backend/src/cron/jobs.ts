import { deleteExpiredAccountsJob } from "./delete-expired-accounts";

/** Every scheduled job of the backend. A new job is a file in this folder and one line here; `server.ts` registers them. */
export const cronJobs = [deleteExpiredAccountsJob];
