import Elysia from "elysia";

import { createAlertRoute } from "./create-alert";
import { deleteAlertRoute } from "./delete-alert";
import { listAlertsRoute } from "./list-alerts";
import { listManagedAlertsRoute } from "./list-managed-alerts";
import { publishAlertsRoute } from "./publish-alerts";
import { updateAlertRoute } from "./update-alert";

/** What a signed-in user receives: the alerts being shown now. */
const alertReadRoutes = new Elysia({ prefix: "/alerts" }).use(listAlertsRoute);

/** What the people who keep the alerts do: drafts, publishing several at once, ending and deleting. The permissions decide who. */
const alertManageRoutes = new Elysia({ prefix: "/alerts-manage" })
	.use(listManagedAlertsRoute)
	.use(createAlertRoute)
	// ? Before the `/:id` routes, so `publish` is never read as an id.
	.use(publishAlertsRoute)
	.use(updateAlertRoute)
	.use(deleteAlertRoute);

export const alertRoutes = new Elysia().use(alertReadRoutes).use(alertManageRoutes);
