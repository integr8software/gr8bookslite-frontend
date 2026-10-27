import {
	branchUsersControllerFindAllV1,
	branchUsersControllerFindAssignableRolesV1,
	branchUsersControllerUpdateRoleV1,
} from "@gr8books/frontend/shared/generated/api/branch-users/branch-users";
import type {
  BranchUserResponseDto,
  BranchUserRoleResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { UserManagementRecord } from "@gr8books/frontend/products/books/types/user-management/UserManagementTypes";
import type { UserRoleRecord } from "@gr8books/frontend/products/books/data/system-administration/user-management/UserManagementData";

export async function GetBranchUsers(unitId: string) {
	const response = await branchUsersControllerFindAllV1(Number(unitId));

	return response.users.map(MapBranchUserApiRecord);
}

export async function GetBranchUserRoles(unitId: string) {
	const response = await branchUsersControllerFindAssignableRolesV1(Number(unitId));

	return response.roles.map(MapBranchUserRoleApiRecord);
}

export async function UpdateBranchUserRole(
	unitId: string,
	userId: string,
	companyRoleId: string,
) {
	const response = await branchUsersControllerUpdateRoleV1(
		Number(unitId),
		Number(userId),
		{
			companyRoleId: companyRoleId ? Number(companyRoleId) : null,
		},
	);

	return MapBranchUserApiRecord(response);
}

function MapBranchUserApiRecord(
	user: BranchUserResponseDto,
): UserManagementRecord {
	return {
		contactNumber: user.contactNumber ?? "",
		email: user.email,
		id: String(user.id),
		lastLogin: user.lastAccessedAt ? FormatDate(user.lastAccessedAt) : undefined,
		name: user.name,
		profileImageUrl: user.profileImageUrl ?? undefined,
		status: MapUserStatus(user.status),
		userRoleId: user.companyRole ? String(user.companyRole.id) : "",
	};
}

function MapBranchUserRoleApiRecord(
	role: BranchUserRoleResponseDto,
): UserRoleRecord {
	return {
		accessRoles: role.permissions.flatMap((permission) =>
			MapPermissionActions(permission).map(
				(action) => `${permission.permissionCode}.${action}`,
			),
		),
		description: role.description ?? "",
		id: String(role.id),
		name: role.name,
		status: "Active",
	};
}

function MapPermissionActions(
	permission: BranchUserRoleResponseDto["permissions"][number],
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

function MapUserStatus(status: string): UserManagementRecord["status"] {
	if (status === "ACTIVE") {
		return "Active";
	}

	if (status === "PENDING_VERIFICATION") {
		return "Pending";
	}

	return "Inactive";
}

function FormatDate(value: string) {
	return new Intl.DateTimeFormat("en", {
		day: "2-digit",
		hour: "numeric",
		minute: "2-digit",
		month: "short",
		hour12: true,
		year: "numeric",
	}).format(new Date(value));
}
