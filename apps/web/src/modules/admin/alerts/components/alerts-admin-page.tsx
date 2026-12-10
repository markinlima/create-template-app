import { BellRingIcon } from "lucide-react";
import { useState } from "react";

import { Can } from "@web/authorization";
import { SimpleInfiniteList } from "@web/infinite-list";

import { useListManagedAlertsInfinite } from "@/gen/api/hooks/useListManagedAlertsInfinite";
import { m } from "@/gen/i18n/paraglide/messages";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { AlertFilters } from "@/modules/admin/alerts/components/alert-filters";
import { AlertRow } from "@/modules/admin/alerts/components/alert-row";
import { CreateAlertDialog } from "@/modules/admin/alerts/components/create-alert-dialog";
import { PublishSelectedAlertsButton } from "@/modules/admin/alerts/components/publish-selected-alerts-button";
import { emptyAlertFilters } from "@/modules/admin/alerts/constants/empty-alert-filters";
import { toAlertListParams } from "@/modules/admin/alerts/utils/to-alert-list-params";
import { AdminPage } from "@/modules/admin/layout/components/admin-page";

/** The page of the alerts: filter the list, create drafts, select several and publish them together, end the ones running. The list loads page by page. */
export function AlertsAdminPage() {
	const [filters, setFilters] = useState(emptyAlertFilters);
	const [selectedIds, setSelectedIds] = useState<string[]>([]);
	const search = useDebouncedValue(filters.search);
	const { data, isPending, isFetchingNextPage, isFetchNextPageError, hasNextPage, fetchNextPage } = useListManagedAlertsInfinite({
		params: toAlertListParams({ ...filters, search }),
	});

	const alerts = data?.pages.flatMap((page) => page.items);

	function handleSelectedChange(id: string, isSelected: boolean) {
		setSelectedIds((current) => (isSelected ? [...current, id] : current.filter((selectedId) => selectedId !== id)));
	}

	return (
		<AdminPage
			title={m.admin_section_alerts_label()}
			description={m.admin_alerts_description()}
			icon={BellRingIcon}
			actions={
				<Can I="create" a="Alert">
					<CreateAlertDialog />
				</Can>
			}
		>
			<AlertFilters values={filters} onChange={setFilters} />
			<Can I="update" a="Alert">
				<div className="flex justify-end">
					<PublishSelectedAlertsButton ids={selectedIds} onPublished={() => setSelectedIds([])} />
				</div>
			</Can>
			<SimpleInfiniteList
				data={alerts}
				isLoadingInitialData={isPending}
				isFetchingNextPage={isFetchingNextPage}
				isNextPageAvailable={hasNextPage}
				isNextPageError={isFetchNextPageError}
				onScrollNearEnd={() => fetchNextPage()}
				getItemKey={(alert) => alert.id}
				className="gap-3"
				renderItem={({ item }) => (
					<AlertRow alert={item} isSelected={selectedIds.includes(item.id)} onSelectedChange={handleSelectedChange} />
				)}
				renderEmpty={() => <p className="text-muted-foreground text-sm">{m.admin_alerts_empty()}</p>}
				renderFooter={() => <p className="text-muted-foreground text-center text-xs">{m.admin_alerts_end_of_list()}</p>}
			/>
		</AdminPage>
	);
}
