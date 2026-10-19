"use client";

import type { ComponentProps } from "react";
import type { MaterialRequestItem } from "@/app/src/products/books/types/inventory/material-request/MaterialRequestTypes";
import { ModuleDataEntry } from "@/app/src/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleTextareaDialog } from "@/app/src/shared/ui/modules/dialogs/ModuleTextareaDialog";
import { MaterialRequestItemImportDialog } from "@/app/src/products/books/ui/inventory/material-request/entries/MaterialRequestItemImportDialog";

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
