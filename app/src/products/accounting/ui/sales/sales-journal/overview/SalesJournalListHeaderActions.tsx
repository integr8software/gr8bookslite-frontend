import Link from "next/link";
import { Download, Plus, Upload } from "lucide-react";
import { SalesJournalHref } from "@/app/src/products/accounting/constants/sales/sales-journal/SalesJournalConstants";
import {
	ModuleActionMenu,
	type ModuleActionMenuItem,
} from "@/app/src/shared/ui/modules/action-controls/ModuleActionMenu";
import { moduleHeaderActionClassNames } from "@/app/src/shared/ui/modules/screen-elements/ModuleHeader";

export function SalesJournalListHeaderActions() {
	return (
		<>
			<div className="flex lg:hidden">
				<ModuleActionMenu
					className="[&>button]:h-10 [&>button]:w-10"
					items={SalesJournalListOverflowItems}
					label="Sales journal list actions"
				/>
			</div>
			<div className="hidden items-center gap-2 lg:flex">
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
			</div>
			<Link
				href={`${SalesJournalHref}/add`}
				className={moduleHeaderActionClassNames.primary}
			>
				<Plus className="h-4 w-4" aria-hidden="true" />
				Start New Sales Journal
			</Link>
		</>
	);
}

const SalesJournalListOverflowItems = [
	{
		icon: Upload,
		label: "Upload",
		onSelect: () => undefined,
		type: "button",
	},
	{
		icon: Download,
		label: "Export",
		onSelect: () => undefined,
		type: "button",
	},
] satisfies ModuleActionMenuItem[];
