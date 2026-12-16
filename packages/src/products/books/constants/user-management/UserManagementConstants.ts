export const UserManagementHref = "/books/system-administration/user-management";

export const UserListHref = `${UserManagementHref}/users`;

export const UserRoleHref = `${UserManagementHref}/user-role`;

export const UserRoleTablePaginationStorageKey = "system-administration-user-roles";

export const UserRoleTableColumns = [
  { key: "name", label: "Role Name", className: "w-[20%]" },
  { key: "description", label: "Description", className: "w-[47%]" },
  { key: "accessRoles", label: "Access Roles", className: "w-[10%] text-center" },
  { key: "status", label: "Status", className: "w-[10%] text-center" },
  { key: "actions", label: "Actions", className: "w-[13%] text-center" },
] as const;

export const ApproverSetupHref = "/books/system-administration/approval-management";

export const UserManagementEditFromParam = "from";

export const UserManagementEditFromViewValue = "view";

export const UserManagementEditFromViewQuery = `${UserManagementEditFromParam}=${UserManagementEditFromViewValue}`;

export const SuperAdminDeactivatedMessage = "Deactivated by the Super Admin. Only the Super Admin can activate this role.";
