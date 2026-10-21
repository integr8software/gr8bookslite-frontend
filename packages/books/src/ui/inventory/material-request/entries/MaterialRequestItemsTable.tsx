"use client";

import type { ComponentProps } from "react";
import type { MaterialRequestItem } from "@gr8books/books/types/inventory/material-request/MaterialRequestTypes";
import { ModuleDataEntry } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleTextareaDialog } from "@gr8books/shared/ui/modules/dialogs/ModuleTextareaDialog";
import { MaterialRequestItemImportDialog } from "@gr8books/books/ui/inventory/material-request/entries/MaterialRequestItemImportDialog";

type MaterialRequestItemsTableViewProps = {
	importDialogProps: ComponentProps<typeof MaterialRequestItemImportDialog>;
	moduleDataEntryProps: ComponentProps<typeof ModuleDataEntry<MaterialRequestItem>>;
	remarksDialogProps: ComponentProps<typeof ModuleTextareaDialog>;
};

export function MaterialRequestItemsTable({
	importDialogProps,
	moduleDataEntryProps,
	remarksDialogProps,
}: MaterialRequestItemsTableViewProps) {
	return (
		<>
			<ModuleDataEntry {...moduleDataEntryProps} />
			<MaterialRequestItemImportDialog {...importDialogProps} />
			<ModuleTextareaDialog {...remarksDialogProps} />
		</>
	);
}
