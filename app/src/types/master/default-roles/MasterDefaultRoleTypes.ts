export type MasterDefaultRoleApplicability =
	| "ALL"
	| "NEW_ONLY"
	| "SELECTED";

export type MasterDefaultRoleStatus = "ACTIVE" | "INACTIVE";

export type MasterDefaultRolePermissionAction =
	| "view"
	| "create"
	| "update"
	| "cancel"
	| "uncancel"
	| "export";

export type MasterDefaultRoleModulePermission = {
	moduleId: number | string;
	moduleCode: string;
	moduleName: string;
	systemCode?: string;
	actions: MasterDefaultRolePermissionAction[];
};

export type MasterDefaultRoleRecord = {
	id: string;
	name: string;
	description: string;
	systemCodes: string[];
	systemNames: string[];
	moduleCount: number;
	modules: MasterDefaultRoleModulePermission[];
	applicability: MasterDefaultRoleApplicability;
	selectedCompanyIds: string[];
	selectedCompanyNames: string[];
	status: MasterDefaultRoleStatus;
	createdAt: string;
	updatedAt: string;
};

export type MasterDefaultRoleFormValues = {
	name: string;
	description: string;
	systemCodes: string[];
	modules: MasterDefaultRoleModulePermission[];
	applicability: MasterDefaultRoleApplicability;
	selectedCompanyIds: string[];
	status: MasterDefaultRoleStatus;
	syncToCompanies?: boolean;
};

export type MasterDefaultRoleValidationErrors = {
	name?: string;
	systemCodes?: string;
	modules?: string;
	applicability?: string;
	selectedCompanyIds?: string;
};

export type MasterSystemModuleOption = {
	id: number;
	code: string;
	name: string;
	systemCode?: string;
	description?: string;
	supportedActions: MasterDefaultRolePermissionAction[];
};

export type MasterSystemOption = {
	code: string;
	name: string;
	description: string;
	modules: MasterSystemModuleOption[];
};

export type MasterCompanyOption = {
	id: string;
	name: string;
	code: string;
	industry?: string;
};

export type MasterDefaultRoleListPageProps = Record<string, never>;

export type MasterDefaultRoleFormPageProps = {
	mode: "add" | "edit" | "view";
	recordId?: string;
};
