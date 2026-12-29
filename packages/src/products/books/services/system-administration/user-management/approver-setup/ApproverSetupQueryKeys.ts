export const ApproverSetupQueryKeys = {
	all: ["approver-setup"] as const,
	modules: () => [...ApproverSetupQueryKeys.all, "modules"] as const,
	records: () => [...ApproverSetupQueryKeys.all, "records"] as const,
	users: (moduleCode?: string) =>
		moduleCode
			? ([...ApproverSetupQueryKeys.all, "users", moduleCode] as const)
			: ([...ApproverSetupQueryKeys.all, "users"] as const),
};
