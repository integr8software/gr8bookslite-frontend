"use client";

import { FormSignatoryPaginationStorageKey } from "@gr8books/frontend/products/books/constants/system-administration/form-signatory/FormSignatoryConstants";
import type { useFormSignatoryMaintenancePage } from "@gr8books/frontend/products/books/hooks/system-administration/form-signatory/useFormSignatoryMaintenancePage";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { FormSignatoryTableRow } from "@gr8books/frontend/products/books/ui/system-administration/form-signatory/FormSignatoryTableRow";
import { FormSignatoryToolbar } from "@gr8books/frontend/products/books/ui/system-administration/form-signatory/FormSignatoryToolbar";

type FormSignatoryTableProps = Pick<
	ReturnType<typeof useFormSignatoryMaintenancePage>,
	| "branch"
	| "branchOptions"
	| "currentSetupId"
	| "deletingRowId"
	| "handleAddRow"
	| "handleDeleteRow"
	| "handleSignatureFile"
	| "handleReset"
	| "isEditing"
	| "isLoading"
	| "isScopedRowEdit"
	| "lastSyncedAt"
	| "maxRows"
	| "module"
	| "moduleOptions"
	| "rows"
	| "setBranch"
	| "setModule"
	| "setSignatoryFilterLabel"
	| "setPendingClearSignatureRow"
	| "setSignatureMakerRow"
	| "showSignatureValidityColumn"
	| "signatoryFilterLabel"
	| "table"
	| "updateRow"
>;

export function FormSignatoryTable({
	branch,
	branchOptions,
	currentSetupId,
	deletingRowId,
	handleAddRow,
	handleDeleteRow,
	handleSignatureFile,
	handleReset,
	isEditing,
	isLoading,
	isScopedRowEdit,
	lastSyncedAt,
	maxRows,
	module,
	moduleOptions,
	rows,
	setBranch,
	setModule,
	setSignatoryFilterLabel,
	setPendingClearSignatureRow,
	setSignatureMakerRow,
	showSignatureValidityColumn,
	signatoryFilterLabel,
	table,
	updateRow,
}: FormSignatoryTableProps) {
	return (
		<ModuleTable
			variant="standalone"
			emptyDescription={getEmptyDescription(signatoryFilterLabel)}
			emptyTitle={getEmptyTitle(signatoryFilterLabel)}
			isLoading={isLoading}
			lastSyncedAt={isEditing ? null : lastSyncedAt}
			minWidthClassName="min-w-[96rem]"
			paginationLabel="signatories"
			paginationStorageKey={FormSignatoryPaginationStorageKey}
			pageSizeOptions={[5]}
			table={table}
			tableTitle="Signatory setup"
			toolbar={
				<FormSignatoryToolbar
					branch={branch}
					branchOptions={branchOptions}
					isEditing={isEditing}
					isLoading={isLoading}
					isScopedRowEdit={isScopedRowEdit}
					maxRows={maxRows}
					module={module}
					moduleOptions={moduleOptions}
					signatoryFilterLabel={signatoryFilterLabel}
					signatoryCount={rows.length}
					onAddRow={handleAddRow}
					onBranchChange={setBranch}
					onModuleChange={setModule}
					onReset={handleReset}
					onSignatoryFilterChange={setSignatoryFilterLabel}
				/>
			}
			renderRow={(row) => (
				<FormSignatoryTableRow
					key={row.id}
					isDeleting={deletingRowId === row.original.id}
					isEditing={isEditing}
					row={row.original}
					rowNumber={
						table.getState().pagination.pageIndex *
						table.getState().pagination.pageSize +
						row.index +
						1
					}
					showSignatureValidity={showSignatureValidityColumn}
					onClearSignature={setPendingClearSignatureRow}
					editHref={
						row.original.setupId
							? `/books/system-administration/form-signatory/edit/${row.original.setupId}?rowId=${encodeURIComponent(row.original.id)}`
							: currentSetupId
								? `/books/system-administration/form-signatory/edit/${currentSetupId}?rowId=${encodeURIComponent(row.original.id)}`
								: "/books/system-administration/form-signatory/add"
					}
					onMakeSignature={setSignatureMakerRow}
					onDeleteRow={handleDeleteRow}
					onSignatureFileChange={handleSignatureFile}
					onUpdateRow={updateRow}
				/>
			)}
		/>
	);
}

function getEmptyTitle(signatoryFilterLabel: string) {
	return signatoryFilterLabel
		? `No ${signatoryFilterLabel} signatory`
		: "No signatories configured";
}

function getEmptyDescription(signatoryFilterLabel: string) {
	return signatoryFilterLabel
		? "Add or edit a signatory row with this label, then save the setup."
		: "Add a signatory to prepare this form setup.";
}
