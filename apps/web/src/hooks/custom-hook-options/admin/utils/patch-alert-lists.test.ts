import { describe, expect, it } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import type { ManagedAlertModel } from "@shared/routes/models";

import { patchAlertLists } from "./patch-alert-lists";

function makeAlert(id: string, status: "draft" | "published" = "draft"): ManagedAlertModel {
	return {
		id,
		locale: "en",
		status,
		startsAt: status === "published" ? "2020-01-01T00:00:00.000Z" : null,
		endsAt: "2999-01-01T00:00:00.000Z",
		content: { type: "markdown", importance: "low", title: id, body: "x" },
	} as ManagedAlertModel;
}

const allKey = ["Alert", { operationId: "list-managed-alerts", isInfinite: true }] as const;
const draftKey = ["Alert", { operationId: "list-managed-alerts", isInfinite: true, phase: "draft" }] as const;

function pagesOf(...items: ManagedAlertModel[]) {
	return { pages: [{ items, meta: { nextCursor: null } }], pageParams: [undefined] };
}

function idsIn(queryClient: QueryClient, key: readonly unknown[]) {
	return queryClient.getQueryData<ReturnType<typeof pagesOf>>(key)?.pages[0]?.items.map(({ id }) => id);
}

describe("patchAlertLists", () => {
	it("replaces a published alert where it is and takes it out of the list of drafts", () => {
		const queryClient = new QueryClient();
		queryClient.setQueryData(allKey, pagesOf(makeAlert("a"), makeAlert("b")));
		queryClient.setQueryData(draftKey, pagesOf(makeAlert("a"), makeAlert("b")));

		patchAlertLists({ queryClient, alert: makeAlert("a", "published") });

		expect(idsIn(queryClient, allKey)).toEqual(["a", "b"]);
		expect(queryClient.getQueryData<ReturnType<typeof pagesOf>>(allKey)?.pages[0]?.items[0]?.status).toBe("published");
		expect(idsIn(queryClient, draftKey)).toEqual(["b"]);
	});

	it("puts a new draft first only in the lists it belongs in", () => {
		const queryClient = new QueryClient();
		queryClient.setQueryData(allKey, pagesOf(makeAlert("a")));
		queryClient.setQueryData(draftKey, pagesOf(makeAlert("a")));
		queryClient.setQueryData(["Alert", { operationId: "list-managed-alerts", isInfinite: true, phase: "active" }], pagesOf());

		patchAlertLists({ queryClient, alert: makeAlert("n"), addWhenMissing: true });

		expect(idsIn(queryClient, allKey)).toEqual(["n", "a"]);
		expect(idsIn(queryClient, draftKey)).toEqual(["n", "a"]);
		expect(idsIn(queryClient, ["Alert", { operationId: "list-managed-alerts", isInfinite: true, phase: "active" }])).toEqual([]);
	});

	it("does not add an alert that an update touched but the list never had", () => {
		const queryClient = new QueryClient();
		queryClient.setQueryData(allKey, pagesOf(makeAlert("a")));

		patchAlertLists({ queryClient, alert: makeAlert("z") });

		expect(idsIn(queryClient, allKey)).toEqual(["a"]);
	});
});
