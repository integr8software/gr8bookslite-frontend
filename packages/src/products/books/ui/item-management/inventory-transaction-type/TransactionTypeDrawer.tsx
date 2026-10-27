"use client";

import {
	TransactionTypeActionCopy,
	TransactionTypeDrawerFormId,
	TransactionTypeParentLabel,
} from "@gr8books/frontend/products/books/constants/item-management/inventory-transaction-type/TransactionTypeConstants";
import { useTransactionTypeActionPage } from "@gr8books/frontend/products/books/hooks/item-management/inventory-transaction-type/useTransactionTypeActionPage";
import type { TransactionTypeDrawerProps } from "@gr8books/frontend/products/books/types/item-management/inventory-transaction-type/TransactionTypeTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { TransactionTypeForm } from "@gr8books/frontend/products/books/ui/item-management/inventory-transaction-type/TransactionTypeForm";

export function TransactionTypeDrawer(props: TransactionTypeDrawerProps) {
	return (
		<TransactionTypeDrawerPanel
			key={`${props.mode}-${props.transactionType?.id ?? "new"}`}
			{...props}
		/>
	);
}

function TransactionTypeDrawerPanel({
	isOpen,
	mode,
	onClose,
	transactionType,
}: TransactionTypeDrawerProps) {
	const page = useTransactionTypeActionPage({
		existingTransactionType: transactionType,
		mode,
		onSaved: onClose,
	});
	const copy = TransactionTypeActionCopy[mode];

	return (
		<ModuleDrawer
			className="books-compact-drawer item-management-form"
			description={copy.description}
			eyebrow={TransactionTypeParentLabel}
			formId={TransactionTypeDrawerFormId}
			isOpen={isOpen}
			isReadonly={page.isReadonly}
			isSaving={page.isMutating}
			onBeforeSaveConfirm={page.validateBeforeSubmit}
			onClose={onClose}
			savingLabel={getModuleSavePendingLabel(mode)}
			title={copy.title}
		>
			<form
				id={TransactionTypeDrawerFormId}
				onSubmit={page.handleSubmit}
				className="px-6 py-5"
			>
				<TransactionTypeForm
					accountOptions={page.accountOptions}
					errors={page.errors}
					isReadonly={page.isReadonly}
					moduleOptions={page.moduleOptions}
					values={page.values}
					onAccountChange={page.handleAccountChange}
					onInputChange={page.handleInputChange}
					onModuleChange={page.handleModuleChange}
					onStatusChange={page.handleStatusChange}
				/>
			</form>
		</ModuleDrawer>
	);
}


