"use client";

import Link from "next/link";
import { BadgePercent, Plus } from "lucide-react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ItemPromotionsHref } from "@gr8books/frontend/products/books/constants/item-management/item-promotions/ItemPromotionsConstants";
import { useItemPromotionsListPage } from "@gr8books/frontend/products/books/hooks/item-management/item-promotions/useItemPromotionsListPage";
import { ItemPromotionsStatisticCards } from "@gr8books/frontend/products/books/ui/item-management/item-promotions/ItemPromotionsStatisticCards";
import { ItemPromotionsTable } from "@gr8books/frontend/products/books/ui/item-management/item-promotions/ItemPromotionsTable";

export function ItemPromotionsListPage() {
	const page = useItemPromotionsListPage();

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Item Promotions"
				description="Maintain item-level promotions such as buy-one-take-one, bundle discounts, percentage discounts, and fixed discounts."
				eyebrow={
					<>
						<BadgePercent className="h-3.5 w-3.5" aria-hidden="true" />
						Item management
					</>
				}
				actions={
					<Link
						href={`${ItemPromotionsHref}/add`}
						className={moduleHeaderActionClassNames.primary}
					>
						<Plus className="h-4 w-4" aria-hidden="true" />
						New Item Promotion
					</Link>
				}
			/>
			<ItemPromotionsStatisticCards
				activeCount={page.activeCount}
				records={page.records}
			/>
			<ItemPromotionsTable page={page} />
			<AppDialog
				isOpen={Boolean(page.pendingStatusRow)}
				isPending={page.isMutating}
				title={page.nextPendingStatus === "Inactive" ? "Deactivate item promotion?" : "Activate item promotion?"}
				description={
					page.pendingStatusRow
						? `${page.pendingStatusRow.name} will be marked as ${page.nextPendingStatus}.`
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
