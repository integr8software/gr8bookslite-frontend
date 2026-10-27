import type {
	MasterDefaultRoleApplicability,
	MasterDefaultRolePermissionAction,
	MasterDefaultRoleStatus,
} from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";

export const MasterDefaultRolesHref = "/master/default-roles";
export const MasterDefaultRoleAddHref = "/master/default-roles/add";

export function getMasterDefaultRoleEditHref(recordId: string): string {
	return `/master/default-roles/edit/${recordId}`;
}

export function getMasterDefaultRoleViewHref(recordId: string): string {
	return `/master/default-roles/view/${recordId}`;
}

export const MasterDefaultRolePermissionActions: readonly {
	value: MasterDefaultRolePermissionAction;
	label: string;
	description: string;
}[] = [
	{ value: "view", label: "Read Only", description: "View records and listings" },
	{ value: "create", label: "Create", description: "Create new records" },
	{ value: "update", label: "Update", description: "Modify existing records" },
	{ value: "cancel", label: "Cancel", description: "Cancel or void entries" },
	{ value: "uncancel", label: "Uncancel", description: "Reopen cancelled entries" },
	{ value: "export", label: "Print/Export", description: "Export to Excel or PDF" },
] as const;

export const MasterDefaultRoleApplicabilityOptions: readonly {
	value: MasterDefaultRoleApplicability;
	label: string;
	description: string;
}[] = [
	{
		value: "ALL",
		label: "All Companies",
		description:
			"Apply this default role to all companies, whether existing or newly created.",
	},
	{
		value: "NEW_ONLY",
		label: "New Companies Only",
		description:
			"Use this default role for companies created after the role becomes available.",
	},
	{
		value: "SELECTED",
		label: "Selected Companies",
		description:
			"Apply this default role only to specific selected companies.",
	},
] as const;

export const MasterDefaultRoleStatusFilterOptions = [
	{ label: "All statuses", value: "ALL" },
	{ label: "Active", value: "ACTIVE" },
	{ label: "Inactive", value: "INACTIVE" },
] as const;

export const MasterDefaultRoleApplicabilityFilterOptions = [
	{ label: "All applicability", value: "ALL" },
	{ label: "All Companies", value: "APPLIES_ALL" },
	{ label: "New Companies Only", value: "APPLIES_NEW" },
	{ label: "Selected Companies", value: "APPLIES_SELECTED" },
] as const;

export const MasterDefaultRolesStorageKey =
	"gr8booksneo:master:default-roles:v1";

export const MasterDefaultRolePaginationStorageKey =
	"gr8booksneo:master:default-roles:pagination:v1";
