"use client";

import Link from "next/link";
import { Layers, Plus } from "lucide-react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ItemBundlesHref } from "@gr8books/frontend/products/books/constants/item-management/item-bundles/ItemBundlesConstants";
import { useItemBundlesListPage } from "@gr8books/frontend/products/books/hooks/item-management/item-bundles/useItemBundlesListPage";
import { ItemBundlesStatisticCards } from "@gr8books/frontend/products/books/ui/item-management/item-bundles/ItemBundlesStatisticCards";
import { ItemBundlesTable } from "@gr8books/frontend/products/books/ui/item-management/item-bundles/ItemBundlesTable";

export function ItemBundlesListPage() {
	const page = useItemBundlesListPage();

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Item Bundles"
				description="Maintain grouped sales items with component items, quantities, bundle price, and status."
				eyebrow={
					<>
						<Layers className="h-3.5 w-3.5" aria-hidden="true" />
						Item management
					</>
				}
				actions={
					<Link
						href={`${ItemBundlesHref}/add`}
						className={moduleHeaderActionClassNames.primary}
					>
						<Plus className="h-4 w-4" aria-hidden="true" />
						New Item Bundle
					</Link>
				}
			/>
			<ItemBundlesStatisticCards
				activeCount={page.activeCount}
				records={page.records}
			/>
			<ItemBundlesTable page={page} />
			<AppDialog
				isOpen={Boolean(page.pendingStatusRow)}
				isPending={page.isMutating}
				title={page.nextPendingStatus === "Inactive" ? "Deactivate item bundle?" : "Activate item bundle?"}
				description={
					page.pendingStatusRow
						? `${page.pendingStatusRow.bundleItem} will be marked as ${page.nextPendingStatus}.`
						: ""
				}
				confirmLabel={page.nextPendingStatus === "Inactive" ? "Deactivate" : "Activate"}
				tone={
					page.nextPendingStatus === "Inactive" ? "deactivate" : "activate"
				}
				onCancel={() => page.setPendingStatusRow(null)}
				onConfirm={page.confirmStatusChange}
			/>
		</section>
	);
}
