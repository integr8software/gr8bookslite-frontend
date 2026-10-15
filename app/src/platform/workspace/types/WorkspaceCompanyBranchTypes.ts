import type {
	BranchManagementFormValues,
} from "@/app/src/products/accounting/data/system-administration/branch-management/BranchManagementData";
import type { BranchFormErrors } from "@/app/src/platform/workspace/types/branch-manager/BranchActionTypes";
import type {
	WorkspaceCompanyBranchRecord,
	WorkspaceCompanyRecord,
} from "@/app/src/platform/workspace/types/WorkspaceCompanyTypes";

export type WorkspaceCompanyBranchFormValues = BranchManagementFormValues;

export type WorkspaceCompanyBranchFormErrors = BranchFormErrors;

export type WorkspaceCompanyBranchDrawerMode = "edit" | "view";

export type WorkspaceCompanyBranchManagementPanelProps = {
	cachedBranches: WorkspaceCompanyBranchRecord[];
	company: WorkspaceCompanyRecord;
	userCount: number;
};
