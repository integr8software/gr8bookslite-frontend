"use client";

import { useState } from "react";
import { ItemCategoryDrawerDescription } from "@gr8books/frontend/products/books/ui/item-management/item-category/ItemCategoryText";
import {
	type ItemCategoryDrawerState,
	useItemCategoryFormPage,
} from "@gr8books/frontend/products/books/hooks/item-management/item-category/useItemCategoryPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { ItemCategoryFields } from "@gr8books/frontend/products/books/ui/item-management/item-category/ItemCategoryFields";

const FormId = "item-category-drawer-form";

export function ItemCategoryDrawer({
	drawerState,
	onClose,
}: {
	drawerState: ItemCategoryDrawerState;
	onClose: () => void;
}) {
	return (
		<ItemCategoryDrawerPanel
			key={`${drawerState?.mode ?? "closed"}-${drawerState?.row?.id ?? "new"}`}
			drawerState={drawerState}
			onClose={onClose}
		/>
	);
}

function ItemCategoryDrawerPanel({
	drawerState,
	onClose,
}: {
	drawerState: ItemCategoryDrawerState;
	onClose: () => void;
}) {
	const page = useItemCategoryFormPage({
		mode: drawerState?.mode ?? "add",
		onSaved: onClose,
		row: drawerState?.row,
	});
	const [isInheritanceWarningOpen, setIsInheritanceWarningOpen] =
		useState(false);
	const title =
		page.mode === "view"
			? page.existingRecord?.name ?? "Item Category"
			: page.mode === "edit"
				? `Edit ${page.existingRecord?.name ?? "Item Category"}`
				: "Add Item Category";
	function handleBeforeSaveConfirm() {
		if (!page.validateBeforeSubmit()) {
			return false;
		}

		if (page.needsInheritanceChangeConfirmation) {
			setIsInheritanceWarningOpen(true);
			return false;
		}

		return true;
	}

	function handleConfirmInheritanceChange() {
		setIsInheritanceWarningOpen(false);
		const form = document.getElementById(FormId);

		if (form instanceof HTMLFormElement) {
			form.requestSubmit();
		}
	}

	return (
		<>
			<ModuleDrawer
				className="books-compact-drawer item-management-form"
				description={ItemCategoryDrawerDescription}
				eyebrow="Item setup"
				formId={FormId}
				isOpen={Boolean(drawerState)}
				isReadonly={page.isReadonly}
				isSaving={page.isMutating}
				onBeforeSaveConfirm={handleBeforeSaveConfirm}
				onClose={onClose}
				savingLabel={getModuleSavePendingLabel(page.mode)}
				title={title}
			>
				<form
					id={FormId}
					onSubmit={page.handleSubmit}
					className="flex h-full min-h-0 flex-1 flex-col overflow-hidden"
				>
					<ItemCategoryFields
						errors={page.errors}
						isReadonly={page.isReadonly}
						parentOptions={page.parentOptions}
						values={page.values}
						onAccountRequirementChange={page.handleAccountRequirementChange}
						onAccountingModeChange={page.handleAccountingModeChange}
						onAllowSubCategoryChange={page.handleAllowSubCategoryChange}
						onBehaviorChange={page.handleBehaviorChange}
						onInputChange={page.handleInputChange}
						onParentChange={page.handleParentChange}
						onStatusChange={page.handleStatusChange}
					/>
				</form>
			</ModuleDrawer>
			<AppDialog
				confirmLabel="Use Parent Accounts"
				description="This category and its inheriting subcategories will use the parent accounting setup for future postings. Existing transactions and account titles will remain unchanged."
				iconTone="warning"
				isOpen={isInheritanceWarningOpen}
				isPending={page.isMutating}
				pendingLabel={getModuleSavePendingLabel(page.mode)}
				title="Use inherited accounting setup?"
				tone="warning"
				onCancel={() => setIsInheritanceWarningOpen(false)}
				onConfirm={handleConfirmInheritanceChange}
			/>
		</>
	);
}


