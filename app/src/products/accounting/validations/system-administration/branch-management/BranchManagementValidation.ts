import type { BranchManagementFormValues } from "@/app/src/products/accounting/data/system-administration/branch-management/BranchManagementData";
import type { BranchFormErrors } from "@/app/src/platform/workspace/types/branch-manager/BranchActionTypes";

export function validateBranchForm(values: BranchManagementFormValues) {
	const errors: BranchFormErrors = {};

	if (!values.name.trim()) {
		errors.name = "Name is required.";
	}

	if (values.classification === "satellite") {
		if (!values.linkedMainBranchId) {
			errors.linkedMainBranchId = "Select the linked main branch.";
		}
	} else if (!values.tin.trim()) {
		errors.tin = "TIN is required for a branch.";
	}

	return errors;
}
