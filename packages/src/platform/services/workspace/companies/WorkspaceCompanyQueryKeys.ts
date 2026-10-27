const WorkspaceCompanyQueryRoot = "workspace-companies";

export const WorkspaceCompanyQueryKeys = {
	branches: () => [WorkspaceCompanyQueryRoot, "branches"] as const,
	companyBranches: (companyId: string) =>
		[WorkspaceCompanyQueryRoot, "company", companyId, "branches"] as const,
	companies: () => [WorkspaceCompanyQueryRoot, "companies"] as const,
	company: (companyId: string) =>
		[WorkspaceCompanyQueryRoot, "company", companyId] as const,
	managementSummaries: () =>
		[WorkspaceCompanyQueryRoot, "management-summary"] as const,
	managementSummary: (includeUsers: boolean) =>
		[
			...WorkspaceCompanyQueryKeys.managementSummaries(),
			includeUsers ? "with-users" : "companies-only",
		] as const,
	users: () => [WorkspaceCompanyQueryRoot, "users"] as const,
};
