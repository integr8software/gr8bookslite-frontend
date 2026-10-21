import {
	validateBranchForm,
} from "@gr8books/books/validations/system-administration/branch-management/BranchManagementValidation";
import type {
	WorkspaceCompanyBranchFormErrors,
	WorkspaceCompanyBranchFormValues,
} from "@gr8books/platform/types/workspace/WorkspaceCompanyBranchTypes";

export function validateWorkspaceCompanyBranchForm(
	values: WorkspaceCompanyBranchFormValues,
): WorkspaceCompanyBranchFormErrors {
	return validateBranchForm(values);
}
