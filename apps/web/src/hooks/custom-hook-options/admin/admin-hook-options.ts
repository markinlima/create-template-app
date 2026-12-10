import { deleteItemFromPages } from "@web/shared/infinite-data";

import { defineHookOptions } from "../types";
import { patchAlertLists } from "./utils/patch-alert-lists";
import { removeListItem } from "./utils/remove-list-item";
import { upsertListItem } from "./utils/upsert-list-item";

const LEGAL = { entity: "Legal", operationId: "list-legal-documents" } as const;

export const adminHookOptions = defineHookOptions({
	useCreateLegalDocument: ({ queryClient }) => ({
		onSuccess: ({ document }) => upsertListItem({ queryClient, ...LEGAL, item: document }),
	}),
	useUpdateLegalDocument: ({ queryClient }) => ({
		onSuccess: ({ document }) => upsertListItem({ queryClient, ...LEGAL, item: document }),
	}),
	usePublishLegalDocument: ({ queryClient }) => ({
		onSuccess: ({ document }) => upsertListItem({ queryClient, ...LEGAL, item: document }),
	}),
	useDeleteLegalDocument: ({ queryClient }) => ({
		onSuccess: (_data, { id }) => removeListItem({ queryClient, ...LEGAL, id }),
	}),
	useCreateAlert: ({ queryClient }) => ({
		onSuccess: ({ alert }) => patchAlertLists({ queryClient, alert, addWhenMissing: true }),
	}),
	useUpdateAlert: ({ queryClient }) => ({
		onSuccess: ({ alert }) => patchAlertLists({ queryClient, alert }),
	}),
	usePublishAlerts: ({ queryClient }) => ({
		onSuccess: ({ items }) => {
			for (const alert of items) {
				patchAlertLists({ queryClient, alert });
			}
		},
	}),
	useDeleteAlert: ({ queryClient }) => ({
		onSuccess: (_data, { id }) =>
			deleteItemFromPages({
				queryClient,
				queryKey: ["Alert", { operationId: "list-managed-alerts" }],
				where: (alert: { id: string }) => alert.id === id,
			}),
	}),
});
