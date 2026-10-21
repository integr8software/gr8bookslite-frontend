const MaintenanceQueryRoot = "maintenance";
const FormSignatoryQuerySegment = "form-signatory";

export const FormSignatoryQueryKeys = {
	bootstrap: () => [MaintenanceQueryRoot, FormSignatoryQuerySegment, "bootstrap"] as const,
	options: () => [MaintenanceQueryRoot, FormSignatoryQuerySegment, "options"] as const,
	resolve: (unitId: number | null, moduleCodes: readonly string[]) =>
		[
			MaintenanceQueryRoot,
			FormSignatoryQuerySegment,
			"resolve",
			unitId,
			moduleCodes.join(","),
		] as const,
	setups: () => [MaintenanceQueryRoot, FormSignatoryQuerySegment, "setups"] as const,
	setup: (setupId: string) =>
		[MaintenanceQueryRoot, FormSignatoryQuerySegment, "setup", setupId] as const,
};
