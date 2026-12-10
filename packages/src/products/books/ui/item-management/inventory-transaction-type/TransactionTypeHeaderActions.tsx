import { Plus } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function TransactionTypeHeaderActions({ onAdd }: { onAdd: () => void }) {
	return (
		<button
			type="button"
			onClick={onAdd}
			data-spotlight-id="maintenance-create-record"
			className={moduleHeaderActionClassNames.primary}
		>
			<Plus className="h-4 w-4" aria-hidden="true" />
			New Inventory Transaction Type
		</button>
	);
}
