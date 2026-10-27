"use client";

import type { useMaterialRequestFormPage } from "@gr8books/frontend/products/books/hooks/inventory/material-request/useMaterialRequestFormPage";
import { MaterialRequestItemsTableContainer } from "@gr8books/frontend/products/books/ui/inventory/material-request/entries/MaterialRequestItemsTableContainer";

type MaterialRequestActionPageState = ReturnType<typeof useMaterialRequestFormPage>;

export function MaterialRequestEntrySection({
	page,
}: {
	page: MaterialRequestActionPageState;
}) {
	return (
		<MaterialRequestItemsTableContainer
			error={page.errors.items}
			isReadonly={page.isReadonly}
			items={page.values.items}
			onAddItems={page.addItems}
			onClearItem={page.clearItem}
			onClearItems={page.clearItems}
			onDuplicateItem={page.duplicateItem}
			onImportItems={page.importItems}
			onInsertItem={page.insertItem}
			onMoveItem={page.moveItem}
			onPasteItemCells={page.pasteItemCells}
			onRemoveItem={page.removeItem}
			onUpdateItem={page.updateItem}
		/>
	);
}
