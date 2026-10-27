"use client";

import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { MultiCurrencySetupTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/system-administration/multi-currency-setup/MultiCurrencySetupConstants";
import { useMultiCurrencySetupTable } from "@gr8books/frontend/products/books/hooks/system-administration/multi-currency-setup/useMultiCurrencySetupTable";
import type { MultiCurrencySetupTableRecord } from "@gr8books/frontend/products/books/types/system-administration/multi-currency-setup/MultiCurrencySetupTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { MultiCurrencySetupTableRow } from "@gr8books/frontend/products/books/ui/system-administration/multi-currency-setup/MultiCurrencySetupTableRow";

type MultiCurrencySetupTableProps = {
	isLoading: boolean;
	lastSyncedAt?: number | string | Date | null;
	records: MultiCurrencySetupTableRecord[];
	toolbar?: ReactNode;
};

export function MultiCurrencySetupTable({
	isLoading,
	lastSyncedAt,
	records,
	toolbar,
}: MultiCurrencySetupTableProps) {
	const table = useMultiCurrencySetupTable(records);

	return (
		<ModuleTable
			emptyDescription="Add a wanted currency for the selected base currency."
			emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
			emptyTitle="No currency setups found"
			isLoading={isLoading}
			lastSyncedAt={lastSyncedAt}
			minWidthClassName="min-w-[52rem]"
			paginationStorageKey={MultiCurrencySetupTablePaginationStorageKey}
			table={table}
			tableTitle="Currencies and daily exchange rates"
			toolbar={toolbar}
			renderRow={({ id, original }) => (
				<MultiCurrencySetupTableRow
					key={id}
					record={original}
				/>
			)}
		/>
	);
}
