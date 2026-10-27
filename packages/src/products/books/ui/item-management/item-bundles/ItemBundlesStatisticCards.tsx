import { CheckCircle2, CirclePause, Layers, Package } from "lucide-react";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import type { ItemBundleListRecord } from "@gr8books/frontend/products/books/types/item-management/item-bundles/ItemBundlesTypes";

export function ItemBundlesStatisticCards({
	activeCount,
	records,
}: {
	activeCount: number;
	records: ItemBundleListRecord[];
}) {
	return (
		<ModuleStatisticCards
			compact
			className="!gap-3 xl:grid-cols-4"
			items={[
				{
					helper: "Bundle records",
					icon: Layers,
					label: "Total Bundles",
					value: records.length,
				},
				{
					helper: "Available for selling",
					icon: CheckCircle2,
					label: "Active",
					tone: "emerald",
					value: activeCount,
				},
				{
					helper: "Kept for history",
					icon: CirclePause,
					label: "Inactive",
					tone: "amber",
					value: records.length - activeCount,
				},
				{
					helper: "Component lines",
					icon: Package,
					label: "Components",
					tone: "violet",
					value: records.reduce(
						(total, row) => total + row.components.length,
						0,
					),
				},
			]}
		/>
	);
}
