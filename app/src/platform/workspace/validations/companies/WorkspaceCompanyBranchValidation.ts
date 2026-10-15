import {
	validateBranchForm,
} from "@/app/src/products/accounting/validations/system-administration/branch-management/BranchManagementValidation";
import type {
	WorkspaceCompanyBranchFormErrors,
	WorkspaceCompanyBranchFormValues,
} from "@/app/src/platform/workspace/types/WorkspaceCompanyBranchTypes";

export function validateWorkspaceCompanyBranchForm(
	values: WorkspaceCompanyBranchFormValues,
): WorkspaceCompanyBranchFormErrors {
	return validateBranchForm(values);
}
