import {
	UserListHref,
	UserRoleHref,
} from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import {
	getBranchDisplayLabel,
} from "@gr8books/frontend/shared/data/branch/BranchDisplayData";
import type {
	WorkspaceCompanyBranchRecord,
	WorkspaceCompanyRecord,
} from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";

const BranchUsersContextParam = "workspaceBranchId";
const CompanyUsersContextParam = "workspaceCompanyId";
const BranchUsersNameParam = "branchName";
const CompanyUsersNameParam = "companyName";

export function getBranchScopedUsersHref({
	branch,
	company,
	companyId,
}: {
	branch: WorkspaceCompanyBranchRecord;
	company?: WorkspaceCompanyRecord;
	companyId: string;
}) {
	const params = new URLSearchParams({
		[BranchUsersContextParam]: branch.id,
		[BranchUsersNameParam]: getBranchDisplayName(branch),
		[CompanyUsersContextParam]: company?.id ?? companyId,
		[CompanyUsersNameParam]: company?.name ?? "Company",
	});

	return `${UserListHref}?${params.toString()}`;
}

export function getBranchScopedRolesHref({
	branch,
	company,
	companyId,
}: {
	branch?: WorkspaceCompanyBranchRecord;
	company?: WorkspaceCompanyRecord;
	companyId: string;
}) {
	const params = new URLSearchParams({
		...(branch
			? {
					[BranchUsersContextParam]: branch.id,
					[BranchUsersNameParam]: getBranchDisplayName(branch),
				}
			: {}),
		[CompanyUsersContextParam]: company?.id ?? companyId,
		[CompanyUsersNameParam]: company?.name ?? "Company",
	});

	return `${UserRoleHref}?${params.toString()}`;
}

export function getBranchDisplayName(branch: WorkspaceCompanyBranchRecord) {
	return getBranchDisplayLabel(branch);
}

