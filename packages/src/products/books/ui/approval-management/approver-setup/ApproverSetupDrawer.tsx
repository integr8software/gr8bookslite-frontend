import { useMemo } from "react";
import {
	ApproverAssignmentTypeOptions,
	ApproverConditionLabels,
	ApproverConditionOptions,
	ApproverCoverageStatusOptions,
	ApproverLevelOptions,
} from "@gr8books/frontend/products/books/constants/system-administration/user-management/approver-setup/ApproverSetupConstants";
import type {
	ApproverAssignmentType,
	ApproverCondition,
	ApproverCoverageStatus,
	ApproverSetupDrawerMode,
	ApproverSetupFormValues,
	ApproverSetupModuleOption,
	ApproverSetupRecord,
	ApproverSetupUser,
} from "@gr8books/frontend/products/books/types/system-administration/user-management/approver-setup/ApproverSetupTypes";
import {
	AppAdvancedDropdown,
	type AppAdvancedDropdownOption,
} from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { sortOptionsByName } from "@gr8books/frontend/shared/data/advanced-dropdown/AppAdvancedDropdownOptionData";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { normalizeSelectedApproverIds } from "@gr8books/frontend/products/books/validations/system-administration/user-management/approver-setup/ApproverSetupValidation";
import {
	ApproverSetupSelectField,
	ApproverSetupTextField,
} from "./ApproverSetupFields";
import { ApproverSetupUserSelectList } from "./ApproverSetupUserSelectList";

const SelectAllModulesValue = "__all_modules__";

type ApproverSetupDrawerProps = {
	editingRecordId?: string | null;
	formValues: ApproverSetupFormValues;
	isOpen: boolean;
	moduleOptions: ApproverSetupModuleOption[];
	mode: ApproverSetupDrawerMode;
	onChange: (values: ApproverSetupFormValues) => void;
	onClose: () => void;
	onSave: () => void;
	records?: ApproverSetupRecord[];
	selectedModuleScopes: string[];
	onSelectedModuleScopesChange: (moduleScopes: string[]) => void;
	users: ApproverSetupUser[];
	validationMessage: string;
};

export function ApproverSetupDrawer({
	editingRecordId,
	formValues,
	isOpen,
	moduleOptions,
	mode,
	onChange,
	onClose,
	onSave,
	onSelectedModuleScopesChange,
	records = [],
	selectedModuleScopes,
	users,
	validationMessage,
}: ApproverSetupDrawerProps) {
	const title =
		mode === "edit" ? "Edit Approver Assignment" : "Assign Approver";

	const configuredModuleCodesForType = useMemo(() => {
		const targetType = formValues.assignmentType.trim().toLowerCase();
		return new Set(
			records
				.filter(
					(r) =>
						(mode === "edit" ? r.id !== editingRecordId : true) &&
						r.assignmentType.trim().toLowerCase() === targetType,
				)
				.map((r) => r.moduleScope.trim().toLowerCase()),
		);
	}, [records, mode, editingRecordId, formValues.assignmentType]);

	const availableModuleCodes = useMemo(
		() =>
			moduleOptions
				.filter(
					(module) =>
						!configuredModuleCodesForType.has(module.code.trim().toLowerCase()),
				)
				.map((module) => module.code),
		[configuredModuleCodesForType, moduleOptions],
	);
	const isAllModulesSelected =
		availableModuleCodes.length > 0 &&
		availableModuleCodes.every((code) => selectedModuleScopes.includes(code));

	const moduleSelectOptions = useMemo(() => {
		return [
			...(mode === "add" && availableModuleCodes.length > 0
				? [{ name: isAllModulesSelected ? "Unselect all modules" : "Select all modules", pinned: true, value: SelectAllModulesValue }]
				: []),
			...sortOptionsByName(moduleOptions.map<AppAdvancedDropdownOption>((module) => {
				const isConfigured = configuredModuleCodesForType.has(
					module.code.trim().toLowerCase(),
				);

				return {
					description: isConfigured
						? `${module.code} (Already configured for ${formValues.assignmentType})`
						: module.code,
					disabled: isConfigured,
					name: module.name,
					value: module.code,
				};
			})),
		];
	}, [
		availableModuleCodes.length,
		configuredModuleCodesForType,
		isAllModulesSelected,
		formValues.assignmentType,
		mode,
		moduleOptions,
	]);

	function updateField<TKey extends keyof ApproverSetupFormValues>(
		key: TKey,
		value: ApproverSetupFormValues[TKey],
	) {
		if (key === "condition") {
			onChange({
				...formValues,
				condition: value as ApproverCondition,
				userIds: normalizeSelectedApproverIds(
					value as ApproverCondition,
					formValues.userIds,
					users,
				),
			});
			return;
		}

		if (key === "assignmentType") {
			const newType = (value as ApproverAssignmentType).trim().toLowerCase();
			const duplicateCodes = new Set(
				records
					.filter(
						(r) =>
							(mode === "edit" ? r.id !== editingRecordId : true) &&
							r.assignmentType.trim().toLowerCase() === newType,
					)
					.map((r) => r.moduleScope.trim().toLowerCase()),
			);
			const filteredScopes = selectedModuleScopes.filter(
				(code) => !duplicateCodes.has(code.trim().toLowerCase()),
			);
			onSelectedModuleScopesChange(filteredScopes);
			onChange({
				...formValues,
				assignmentType: value as ApproverAssignmentType,
				moduleScope: filteredScopes[0] ?? "",
			});
			return;
		}

		onChange({ ...formValues, [key]: value });
	}

	return (
		<ModuleDrawer
			isOpen={isOpen}
			title={title}
			description="Configure who can approve, when the coverage applies, and how this user participates in the workflow."
			maxWidthClassName="max-w-xl"
			onClose={onClose}
			footer={
				<div className="flex justify-end gap-2">
					<button
						type="button"
						onClick={onClose}
						className="inline-flex h-10 items-center justify-center rounded-md border border-darknavy/10 bg-white px-4 text-sm font-semibold text-darknavy transition hover:bg-darknavy/5"
					>
						Cancel
					</button>
					<button
						type="button"
						onClick={onSave}
						className="inline-flex h-10 items-center justify-center rounded-md bg-skyblue px-4 text-sm font-semibold text-white transition hover:bg-skyblue/90"
					>
						{mode === "edit" ? "Save Changes" : "Assign Approver"}
					</button>
				</div>
			}
		>
			<div className="grid gap-4 p-6">
				<ApproverSetupSelectField
					label="Approver condition"
					value={formValues.condition}
					onChange={(value) =>
						updateField("condition", value as ApproverCondition)
					}
					options={ApproverConditionOptions.map((condition) => ({
						label: ApproverConditionLabels[condition],
						value: condition,
					}))}
				/>
				<ApproverSetupUserSelectList
					condition={formValues.condition}
					selectedUserIds={formValues.userIds}
					users={users}
					onChange={(userIds) => updateField("userIds", userIds)}
				/>
				<div className="grid gap-4 sm:grid-cols-2">
					<ApproverSetupSelectField
						label="Type"
						value={formValues.assignmentType}
						onChange={(value) =>
							updateField(
								"assignmentType",
								value as ApproverAssignmentType,
							)
						}
						options={ApproverAssignmentTypeOptions.map((type) => ({
							label: type,
							value: type,
						}))}
					/>
					<ApproverSetupSelectField
						label="Status"
						value={formValues.status}
						onChange={(value) =>
							updateField(
								"status",
								value as ApproverCoverageStatus,
							)
						}
						options={ApproverCoverageStatusOptions.map(
							(status) => ({
								label: status,
								value: status,
							}),
						)}
					/>
				</div>
				<div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem]">
					<ApproverSetupTextField
						label="Level name"
						value={formValues.levelName}
						onChange={(value) => updateField("levelName", value)}
					/>
					<ApproverSetupSelectField
						label="Level"
						value={formValues.sequence}
						onChange={(value) => updateField("sequence", value)}
						options={ApproverLevelOptions.map((level) => ({
							label: level,
							value: level,
						}))}
					/>
				</div>
				<label>
					<span className="text-sm font-semibold text-darknavy">
						Module scope
					</span>
					<AppAdvancedDropdown
						className="mt-2"
						disabled={moduleOptions.length === 0}
						emptyMessage="No approver setup modules found."
						options={moduleSelectOptions}
						preserveOptionOrder
						placeholder={mode === "add" ? "Select modules" : "Select module"}
						searchPlaceholder="Search module"
						selectionMode={mode === "add" ? "multiple" : "single"}
						value={
							mode === "add" ? selectedModuleScopes : formValues.moduleScope
						}
						onChange={(value) => {
							if (Array.isArray(value)) {
								const selectedValues = value.map(String);
								const hasSelectAll = selectedValues.includes(
									SelectAllModulesValue,
								);
								const selectedModules = selectedValues.filter(
									(selectedValue) => selectedValue !== SelectAllModulesValue,
								);
								const moduleScopes = hasSelectAll
									? isAllModulesSelected
										? []
										: availableModuleCodes
									: selectedModules;
								onSelectedModuleScopesChange(moduleScopes);
								updateField("moduleScope", moduleScopes[0] ?? "");
								return;
							}
							if (typeof value === "string") {
								onSelectedModuleScopesChange(value ? [value] : []);
								updateField("moduleScope", value);
							}
						}}
					/>
				</label>
				{validationMessage ? (
					<div className="rounded-md border border-coralpink/30 bg-coralpink/10 px-3 py-2 text-sm font-semibold text-coralpink">
						{validationMessage}
					</div>
				) : null}
				{formValues.assignmentType === "Temporary" ? (
					<div className="grid gap-4 sm:grid-cols-2">
						<ApproverSetupTextField
							label="Effective from"
							type="date"
							value={formValues.effectiveFrom}
							onChange={(value) =>
								updateField("effectiveFrom", value)
							}
						/>
						<ApproverSetupTextField
							label="Valid until"
							type="date"
							value={formValues.effectiveTo}
							onChange={(value) =>
								updateField("effectiveTo", value)
							}
						/>
					</div>
				) : null}
			</div>
		</ModuleDrawer>
	);
}
