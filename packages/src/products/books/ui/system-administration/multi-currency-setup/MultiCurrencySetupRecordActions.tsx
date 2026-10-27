import { Pencil, RefreshCcw, Trash2 } from "lucide-react";
import type { MultiCurrencySetupTableRecord } from "@gr8books/frontend/products/books/types/system-administration/multi-currency-setup/MultiCurrencySetupTypes";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import {
	ModuleTableActionButton,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

type MultiCurrencySetupRecordActionsProps = {
	record: MultiCurrencySetupTableRecord;
	onConfigureRecord: (record: MultiCurrencySetupTableRecord) => void;
	onDeleteRecord: (record: MultiCurrencySetupTableRecord) => void;
	onUpdateRecordRate: (record: MultiCurrencySetupTableRecord) => void;
};

export function MultiCurrencySetupRecordActions({
	onConfigureRecord,
	record,
	onDeleteRecord,
	onUpdateRecordRate,
}: MultiCurrencySetupRecordActionsProps) {
	const label = `${record.baseCurrencyCode} to ${record.targetCurrencyCode}`;

	if (record.isBaseCurrency) {
		return (
			<span className="text-xs font-semibold text-darknavy/50">
				Base currency
			</span>
		);
	}

	return (
		<ModuleTableActions>
			<ModuleTooltip align="end" position="top" title="Configure">
				<ModuleTableActionButton
					icon={Pencil}
					label={`Configure ${label}`}
					variant="edit"
					onClick={() => onConfigureRecord(record)}
				/>
			</ModuleTooltip>
			<ModuleTooltip align="end" position="top" title="Refresh rate">
				<ModuleTableActionButton
					icon={RefreshCcw}
					label={`Refresh ${label} from BSP`}
					onClick={() => onUpdateRecordRate(record)}
				/>
			</ModuleTooltip>
			<ModuleTooltip align="end" position="top" title="Delete">
				<ModuleTableActionButton
					icon={Trash2}
					label={`Delete ${label}`}
					variant="delete"
					onClick={() => onDeleteRecord(record)}
				/>
			</ModuleTooltip>
		</ModuleTableActions>
	);
}
