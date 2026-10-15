"use client";

import { useMaterialRequestItemsTable } from "@/app/src/products/accounting/hooks/inventory/material-request/useMaterialRequestItemsTable";
import type { MaterialRequestItemsTableProps } from "@/app/src/products/accounting/types/inventory/material-request/MaterialRequestItemEntryTypes";
import { MaterialRequestItemsTable } from "@/app/src/products/accounting/ui/inventory/material-request/entries/MaterialRequestItemsTable";

export function MaterialRequestItemsTableContainer(
	props: MaterialRequestItemsTableProps,
) {
	const tableProps = useMaterialRequestItemsTable(props);

	return <MaterialRequestItemsTable {...tableProps} />;
}
