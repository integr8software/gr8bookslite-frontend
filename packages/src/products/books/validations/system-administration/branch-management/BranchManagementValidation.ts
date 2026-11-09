import type { BranchManagementFormValues } from "@gr8books/frontend/products/books/data/system-administration/branch-management/BranchManagementData";
import type { BranchFormErrors } from "@gr8books/frontend/platform/types/workspace/branch-manager/BranchActionTypes";
import { isValidTin, TinInvalidMessage } from "@gr8books/frontend/shared/validations/TinValidation";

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
	} else if (!isValidTin(values.tin)) {
		errors.tin = TinInvalidMessage;
	}

	return errors;
}
