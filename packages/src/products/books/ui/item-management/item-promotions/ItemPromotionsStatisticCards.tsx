import { BadgePercent, CheckCircle2, CirclePause, Tag } from "lucide-react";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import type { ItemPromotionListRecord } from "@gr8books/frontend/products/books/types/item-management/item-promotions/ItemPromotionsTypes";

export function ItemPromotionsStatisticCards({
	activeCount,
	records,
}: {
	activeCount: number;
	records: ItemPromotionListRecord[];
}) {
	return (
		<ModuleStatisticCards
			compact
			className="!gap-3 xl:grid-cols-4"
			items={[
				{
					helper: "Promotion records",
					icon: BadgePercent,
					label: "Total Promotions",
					value: records.length,
				},
				{
					helper: "Available for transactions",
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
					helper: "Promotion methods",
					icon: Tag,
					label: "Types",
					tone: "violet",
					value: new Set(records.map((record) => record.type)).size,
				},
			]}
		/>
	);
}
