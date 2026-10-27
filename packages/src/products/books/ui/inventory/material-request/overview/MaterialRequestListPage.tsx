"use client";

import Link from "next/link";
import { ClipboardList, Download, Plus, Search, Upload } from "lucide-react";
import {
	MaterialRequestHref,
	MaterialRequestStatusFilterOptions,
	MaterialRequestTablePaginationStorageKey,
	MaterialRequestWarehouseFilterOptions,
} from "@gr8books/frontend/products/books/constants/inventory/material-request/MaterialRequestConstants";
import { useMaterialRequestListPage } from "@gr8books/frontend/products/books/hooks/inventory/material-request/useMaterialRequestListPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { MaterialRequestMetrics } from "@gr8books/frontend/products/books/ui/inventory/material-request/overview/MaterialRequestMetrics";
import { MaterialRequestTableRow } from "@gr8books/frontend/products/books/ui/inventory/material-request/overview/MaterialRequestTableRow";

export function MaterialRequestListPage() {
	const page = useMaterialRequestListPage();

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Material Request"
				description="Create, track and manage material requests for warehouse fulfillment."
				eyebrow={
					<>
						<ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
						Inventory request
					</>
				}
				actions={
					<>
						<button
							type="button"
							className={moduleHeaderActionClassNames.secondary}
						>
							<Upload className="h-4 w-4" aria-hidden="true" />
							Upload
						</button>
						<button
							type="button"
							className={moduleHeaderActionClassNames.secondary}
						>
							<Download className="h-4 w-4" aria-hidden="true" />
							Export
						</button>
						<Link
							href={`${MaterialRequestHref}/add`}
							className={moduleHeaderActionClassNames.primary}
						>
							<Plus className="h-4 w-4" aria-hidden="true" />
							New Material Request
						</Link>
					</>
				}
			/>

			<MaterialRequestMetrics metrics={page.metrics} />

			<ModuleTable
				emptyDescription="Try another Material Request No., material, warehouse, requester, or status."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No material requests found"
				isLoading={page.isLoading}
				lastSyncedAt={page.lastSyncedAt}
				minWidthClassName="min-w-[82rem]"
				paginationLabel="entries"
				paginationStorageKey={MaterialRequestTablePaginationStorageKey}
				pageSizeOptions={[5, 10, 15, 20, 25, 50]}
				tableTitle="Material requests"
				table={page.table}
				toolbar={
					<ModuleTableToolbar className="lg:grid-cols-[minmax(18rem,2fr)_repeat(3,minmax(10rem,1fr))]">
						<ModuleTableSearch
							label="Search material requests"
							value={page.query}
							onChange={page.handleQueryChange}
							placeholder="Search by Material Request No., Material, or Reference"
						/>
						<ModuleTableFilterSelect
							label="To Warehouse"
							value={page.toWarehouseFilter}
							onChange={page.setToWarehouseFilter}
							options={MaterialRequestWarehouseFilterOptions}
						/>
						<ModuleTableFilterSelect
							label="Status"
							value={page.statusFilter}
							onChange={page.setStatusFilter}
							options={MaterialRequestStatusFilterOptions}
						/>
						<ModuleTableResetButton onClick={page.resetFilters} />
					</ModuleTableToolbar>
				}
				renderRow={({ id, original }) => (
					<MaterialRequestTableRow
						key={id}
						request={original}
						onDeleteRequest={page.setPendingDeleteRequest}
						onUpdateRequestStatus={page.updateRequestStatus}
					/>
				)}
			/>

			<AppDialog
				isOpen={Boolean(page.pendingDeleteRequest)}
				isPending={page.isMutating}
				title="Delete material request?"
				description={`This will remove ${page.pendingDeleteRequest?.requestNo ?? "the selected request"}.`}
				confirmLabel="Delete Request"
				tone="danger"
				onCancel={() => page.setPendingDeleteRequest(null)}
				onConfirm={page.handleConfirmDelete}
			/>
		</section>
	);
}
