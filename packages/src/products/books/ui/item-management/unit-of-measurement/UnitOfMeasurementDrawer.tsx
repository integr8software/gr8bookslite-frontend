"use client";

import {
	UnitOfMeasurementActionCopy,
	UnitOfMeasurementDrawerFormId,
	UnitOfMeasurementTitle,
} from "@gr8books/frontend/products/books/constants/item-management/unit-of-measurement/UnitOfMeasurementConstants";
import { useUnitOfMeasurementFormPage } from "@gr8books/frontend/products/books/hooks/item-management/unit-of-measurement/useUnitOfMeasurementFormPage";
import type { UnitOfMeasurementDrawerProps } from "@gr8books/frontend/products/books/types/item-management/unit-of-measurement/UnitOfMeasurementTypes";
import {
	getModuleSavePendingLabel,
	ModuleDrawer,
} from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { UnitOfMeasurementFields } from "@gr8books/frontend/products/books/ui/item-management/unit-of-measurement/UnitOfMeasurementFields";

export function UnitOfMeasurementDrawer({
	initialValues,
	isOpen,
	isSaving,
	mode,
	onClose,
	onSave,
	record,
}: UnitOfMeasurementDrawerProps) {
	const formKey = initialValues
		? `${initialValues.name}-${initialValues.symbol}-${initialValues.quantityMode}-${initialValues.status}`
		: "new";

	return (
		<UnitOfMeasurementDrawerPanel
			key={`${mode}-${record?.id ?? formKey}`}
			initialValues={initialValues}
			isOpen={isOpen}
			isSaving={isSaving}
			mode={mode}
			onClose={onClose}
			onSave={onSave}
			record={record}
		/>
	);
}

function UnitOfMeasurementDrawerPanel({
	initialValues,
	isOpen,
	isSaving,
	mode,
	onClose,
	onSave,
	record,
}: UnitOfMeasurementDrawerProps) {
	const page = useUnitOfMeasurementFormPage({
		existingRecord: record,
		initialValues,
		mode,
		onSave,
		onSaved: onClose,
	});
	const copy = UnitOfMeasurementActionCopy[mode];
	const isSubmitting = isSaving || page.isSubmitting;

	return (
		<ModuleDrawer
			className="books-compact-drawer item-management-form"
			description={copy.description}
			eyebrow={UnitOfMeasurementTitle}
			formId={UnitOfMeasurementDrawerFormId}
			isOpen={isOpen}
			isReadonly={page.isReadonly}
			isSaving={isSubmitting}
			maxWidthClassName="max-w-xl"
			onBeforeSaveConfirm={page.validateBeforeSubmit}
			onClose={onClose}
			savingLabel={getModuleSavePendingLabel(mode)}
			submitLabel={mode === "edit" ? "Update Unit" : "Save Unit"}
			title={copy.title}
		>
			<form
				id={UnitOfMeasurementDrawerFormId}
				onSubmit={page.handleSubmit}
				className="px-6 py-5"
			>
				<UnitOfMeasurementFields
					errors={page.errors}
					isReadonly={page.isReadonly}
					values={page.values}
					onInputChange={page.handleInputChange}
					onStatusChange={page.handleStatusChange}
				/>
			</form>
		</ModuleDrawer>
	);
}
