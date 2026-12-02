export const MasterAddOnQueryKeys = {
	all: ["master-add-ons"] as const,
	lists: () => [...MasterAddOnQueryKeys.all, "list"] as const,
};
