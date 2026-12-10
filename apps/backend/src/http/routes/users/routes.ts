import { Elysia } from "elysia";

import { deleteExamplePostRoute } from "./delete-example-post";
import { getMeRoute } from "./get-me";

export const usersRoutes = new Elysia({ prefix: "/users" })
	.use(getMeRoute)

	.use(deleteExamplePostRoute);
