export const TablePreferencesQueryKeys = {
	configuration: (moduleKey: string, userId?: number | null, companyId?: number | null) =>
		["table-preferences", moduleKey, userId, companyId] as const,
};
