import type {
	WorkspaceCompanyPlan,
	WorkspaceCompanyStatus,
	WorkspaceCompanyTableColumnKey,
	WorkspaceCompanyType,
	WorkspaceCompanyUserFormValues,
	WorkspaceUserAccountType,
	WorkspaceUserStatus,
} from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { OnboardingNonIndividualTypeOptions } from "@gr8books/frontend/platform/data/onboarding/OnboardingData";

export const WorkspaceCompaniesHref = "/workspace/company-management";

export const WorkspaceUsersManagementHref = "/workspace/users-management";

export const WorkspaceCompanyNotFoundDescription =
	"The record may have been moved, set inactive, or removed from the workspace data.";

export const WorkspaceCompanyEditFromParam = "from";

export const WorkspaceCompanyEditFromViewValue = "view";

export const WorkspaceCompanyEditFromViewQuery = `${WorkspaceCompanyEditFromParam}=${WorkspaceCompanyEditFromViewValue}`;

export const WorkspaceCompanyActiveStatus =
	"Active" as const satisfies WorkspaceCompanyStatus;

export const WorkspaceCompanyStatusOptions = [
	WorkspaceCompanyActiveStatus,
	"Trialing",
	"Past Due",
	"Incomplete",
	"Unpaid",
	"Incomplete Canceled",
	"Expired",
	"Canceled",
] as const satisfies readonly WorkspaceCompanyStatus[];



export const WorkspaceUserStatusOptions = [
	"Active",
	"Pending",
	"Inactive",
	"Suspended",
] as const satisfies readonly WorkspaceUserStatus[];

export const WorkspaceCompanyTypeOptions = [
	"Individual",
	...OnboardingNonIndividualTypeOptions,
] as const satisfies readonly WorkspaceCompanyType[];

export const WorkspaceCompanyPlanOptions = [
	"Accounting",
	"Inventory",
	"Accounting + Inventory",
] as const satisfies readonly WorkspaceCompanyPlan[];

export const WorkspaceCompanyAllFilterValue = "All";

export const WorkspaceCompaniesTablePaginationStorageKey =
	"workspace-companies";

export const WorkspaceCompanyTableColumns = [
	{ key: "name", label: "Company", className: "w-[20rem]" },
	{
		key: "totalBranches",
		label: "Additional Branches",
		className: "w-[10rem]",
	},
	{ key: "totalUsers", label: "Users", className: "w-[6rem]" },
	{ key: "companyType", label: "Type", className: "w-[12rem]" },
	{ key: "plan", label: "Plan", className: "w-[13rem]" },
	{ key: "status", label: "Status", className: "w-[9rem]" },
	{ label: "Actions", className: "w-[7rem] text-center" },
] as const satisfies readonly (
	| {
			key: WorkspaceCompanyTableColumnKey;
			label: string;
			className: string;
	  }
	| { label: string; className: string }
)[];

export function getWorkspaceCompanyHref(companyId: string) {
	return `${WorkspaceCompaniesHref}/view/${companyId}`;
}

export function getWorkspaceCompanyEditHref(companyId: string) {
	return `${WorkspaceCompaniesHref}/edit/${companyId}`;
}

export function getWorkspaceCompanyBranchesHref(companyId: string) {
	return `${getWorkspaceCompanyHref(companyId)}/branches`;
}

export const WorkspaceUserAccountTypeOptions: { value: WorkspaceUserAccountType; label: string }[] = [
  { value: "new", label: "New user account" },
  { value: "existing", label: "Add existing account" },
];

export function getWorkspaceUserSavedMessage({ accountType, requireAcceptance }: Pick<WorkspaceCompanyUserFormValues, "accountType" | "requireAcceptance">) {
  if (accountType !== "existing") return "Workspace user created.";

  return requireAcceptance ? "Invitation sent." : "Existing account added.";
}
