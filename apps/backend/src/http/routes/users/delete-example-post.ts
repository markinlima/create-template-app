import { subject } from "@casl/ability";
import Elysia from "elysia";

import { deleteExamplePostParams } from "@shared/routes/api/users";

import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { assertCan } from "@/utils/assert-can";
import { noResponse } from "@/utils/no-response";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

// EXAMPLE: a route guarded by the shared ability (`abilityPlugin` + `assertCan`). It stores nothing; remove it with the example roles.
export const deleteExamplePostRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.delete(
		"/example-posts/:authorId",
		({ params, ability, status }) => {
			assertCan({ ability, action: "delete", subject: subject("ExamplePost", { authorId: params.authorId }) });

			return status(204, null);
		},
		{
			params: deleteExamplePostParams,
			response: {
				...defaultResponses,
				204: noResponse(),
				401: "ErrorModel",
				403: "ErrorModel",
			},
			detail: {
				"x-data-shape": undefined,
				"x-cache-entity": "User",
				"x-pagination-type": undefined,
				operationId: "delete-example-post",
				summary: "Delete example post",
				description: "Example of a permission check: a user may delete only a post they authored, an admin any post. Nothing is stored.",
				tags: ["User"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
