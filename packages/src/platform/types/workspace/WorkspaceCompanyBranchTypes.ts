import type {
	BranchManagementFormValues,
} from "@gr8books/frontend/products/books/data/system-administration/branch-management/BranchManagementData";
import type { BranchFormErrors } from "@gr8books/frontend/platform/types/workspace/branch-manager/BranchActionTypes";
import type {
	WorkspaceCompanyBranchRecord,
	WorkspaceCompanyRecord,
} from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";

export type WorkspaceCompanyBranchFormValues = BranchManagementFormValues;

export type WorkspaceCompanyBranchFormErrors = BranchFormErrors;

export type WorkspaceCompanyBranchDrawerMode = "edit" | "view";

export type WorkspaceCompanyBranchManagementPanelProps = {
	cachedBranches: WorkspaceCompanyBranchRecord[];
	company: WorkspaceCompanyRecord;
	userCount: number;
};
