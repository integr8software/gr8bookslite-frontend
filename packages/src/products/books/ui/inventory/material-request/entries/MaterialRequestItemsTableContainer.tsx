"use client";

import { useMaterialRequestItemsTable } from "@gr8books/frontend/products/books/hooks/inventory/material-request/useMaterialRequestItemsTable";
import type { MaterialRequestItemsTableProps } from "@gr8books/frontend/products/books/types/inventory/material-request/MaterialRequestItemEntryTypes";
import { MaterialRequestItemsTable } from "@gr8books/frontend/products/books/ui/inventory/material-request/entries/MaterialRequestItemsTable";

export function MaterialRequestItemsTableContainer(
	props: MaterialRequestItemsTableProps,
) {
	const tableProps = useMaterialRequestItemsTable(props);

	return <MaterialRequestItemsTable {...tableProps} />;
}
