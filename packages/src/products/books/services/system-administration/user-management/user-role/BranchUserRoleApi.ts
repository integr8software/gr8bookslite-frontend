import {
	type UserAccessRoleOption,
	type UserRoleFormValues,
	type UserRoleRecord,
} from "@gr8books/frontend/products/books/data/system-administration/user-management/user-role/UserRoleData";
import {
	branchRolesControllerCreateV1,
	branchRolesControllerFindAllV1,
	branchRolesControllerFindOneV1,
	branchRolesControllerGetPermissionCatalogV1,
	branchRolesControllerUpdateStatusV1,
	branchRolesControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/branch-roles/branch-roles";
import type {
	BranchRolePermissionDtoActionsItem,
	BranchRoleResponseDto,
	CreateBranchRoleDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { BranchRolePermissionDtoActionsItem as BranchRoleAction } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

const BranchRoleWriteTimeoutMs = 60000;

export async function GetBranchRoles(unitId: string) {
	const response = await branchRolesControllerFindAllV1(Number(unitId));

	return response.roles.map(MapBranchRoleApiRecord);
}

export async function GetBranchPermissionCatalog(unitId: string) {
	const response = await branchRolesControllerGetPermissionCatalogV1(Number(unitId));

	return response.modules.map((module): UserAccessRoleOption => ({
		value: module.code,
		label: module.name,
		children: module.submodules.map((submodule) => ({
			permissionCode: submodule.permissionCode,
			label: submodule.name,
			actions: submodule.actions,
		})),
	}));
}

export async function GetBranchRole(
	unitId: string,
	roleId: string,
) {
	const response = await branchRolesControllerFindOneV1(Number(unitId), Number(roleId));

	return MapBranchRoleApiRecord(response.role);
}

export async function CreateBranchRole(
	unitId: string,
	values: UserRoleFormValues,
	permissionCatalog: UserAccessRoleOption[],
) {
	const response = await branchRolesControllerCreateV1(
		Number(unitId),
		MapUserRoleFormValuesToPayload(values, permissionCatalog),
		{ timeout: BranchRoleWriteTimeoutMs },
	);

	return MapBranchRoleApiRecord(response.role);
}

export async function UpdateBranchRole(
	unitId: string,
	roleId: string,
	values: UserRoleFormValues,
	permissionCatalog: UserAccessRoleOption[],
) {
	const response = await branchRolesControllerUpdateV1(
		Number(unitId),
		Number(roleId),
		MapUserRoleFormValuesToPayload(values, permissionCatalog),
		{ timeout: BranchRoleWriteTimeoutMs },
	);

	return MapBranchRoleApiRecord(response.role);
}

export async function UpdateBranchRoleStatus(
	unitId: string,
	roleId: string,
	isActive: boolean,
) {
	const response = await branchRolesControllerUpdateStatusV1(
		Number(unitId),
		Number(roleId),
		{ isActive },
		{ timeout: BranchRoleWriteTimeoutMs },
	);

	return MapBranchRoleApiRecord(response.role);
}

function MapBranchRoleApiRecord(role: BranchRoleResponseDto): UserRoleRecord {
	return {
		accessRoles: role.permissions.flatMap((permission) =>
			MapPermissionActions(permission).map(
				(action) => `${permission.permissionCode}.${action}`,
			),
		),
		description: role.description ?? "",
		id: String(role.id),
		isDeactivatedBySuperAdmin: role.isDeactivatedBySuperAdmin,
		isDefaultRole: role.isDefaultRole,
		name: role.name,
		status: role.isActive === false ? "Inactive" : "Active",
	};
}

function MapPermissionActions(
	permission: BranchRoleResponseDto["permissions"][number],
) {
	return permission.actions?.length
		? permission.actions
		: [
				permission.canView ? "view" : null,
				permission.canCreate ? "create" : null,
				permission.canUpdate ? "update" : null,
				permission.canCancel ? "cancel" : null,
				permission.canUncancel ? "uncancel" : null,
				permission.canExport ? "export" : null,
			].filter((action): action is string => Boolean(action));
}

function MapUserRoleFormValuesToPayload(
	values: UserRoleFormValues,
	permissionCatalog: UserAccessRoleOption[],
): CreateBranchRoleDto {
	return {
		name: values.name,
		description: values.description.trim() || null,
		permissions: BuildPermissionPayload(values.accessRoles, permissionCatalog),
	};
}

function BuildPermissionPayload(
	accessRoles: string[],
	permissionCatalog: UserAccessRoleOption[],
): CreateBranchRoleDto["permissions"] {
	const selectedAccessRoles = new Set(accessRoles);

	return permissionCatalog.flatMap((accessModule) =>
		accessModule.children.flatMap((submodule) => {
			const actions = (submodule.actions ?? [
				"view",
				"create",
				"update",
				"cancel",
				"uncancel",
				"export",
			])
			.filter((action) =>
				selectedAccessRoles.has(`${submodule.permissionCode}.${action}`),
			)
			.filter((action): action is BranchRolePermissionDtoActionsItem =>
				Object.values(BranchRoleAction).includes(action as BranchRolePermissionDtoActionsItem),
			);

			if (actions.length === 0) {
				return [];
			}

			return [
				{
					permissionCode: submodule.permissionCode,
					actions,
				},
			];
		}),
	);
}
